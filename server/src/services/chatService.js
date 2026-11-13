import { Repository } from '../models/Repository.js';
import { ChatSession } from '../models/ChatSession.js';
import { vectorService } from './vectorService.js';
import { geminiService } from './geminiService.js';

export const chatService = {
  /**
   * Execute full RAG pipeline for codebase Q&A
   */
  async askQuestion(userId, repositoryId, { question, sessionId = null }) {
    if (!question || typeof question !== 'string' || !question.trim()) {
      const error = new Error('Question text is required.');
      error.statusCode = 400;
      throw error;
    }

    // 1. Verify repository ownership
    const repository = await Repository.findOne({ _id: repositoryId, owner: userId });
    if (!repository) {
      const error = new Error('Repository not found or access denied.');
      error.statusCode = 404;
      throw error;
    }

    // 2. Check if repository is indexed
    if (repository.status !== 'indexed' && repository.totalChunks === 0) {
      const error = new Error(
        'This repository has not been indexed yet. Please index the repository first to enable AI Q&A.'
      );
      error.statusCode = 400;
      throw error;
    }

    // 3. Find or create ChatSession
    let session = null;
    if (sessionId) {
      session = await ChatSession.findOne({ _id: sessionId, userId, repositoryId });
    }

    if (!session) {
      session = await ChatSession.create({
        userId,
        repositoryId,
        title: question.trim().slice(0, 40) + (question.length > 40 ? '...' : ''),
        messages: [],
      });
    }

    // 4. Retrieve semantically relevant code chunks filtered by repository ID
    const relevantChunks = await vectorService.searchSimilarChunks(
      repositoryId,
      question.trim(),
      { topK: 5, minScore: 0.15 }
    );

    // 5. Generate grounded response using Gemini
    const aiResult = await geminiService.generateChatResponse({
      question: question.trim(),
      contextChunks: relevantChunks,
      conversationHistory: session.messages,
    });

    // 6. Record conversation in history
    session.messages.push({
      role: 'user',
      content: question.trim(),
      timestamp: new Date(),
    });

    session.messages.push({
      role: 'assistant',
      content: aiResult.answer,
      citations: aiResult.citations,
      timestamp: new Date(),
    });

    await session.save();

    return {
      sessionId: session._id,
      answer: aiResult.answer,
      citations: aiResult.citations,
      retrievedChunks: relevantChunks.map((c) => ({
        filePath: c.filePath,
        startLine: c.startLine,
        endLine: c.endLine,
        language: c.language,
        score: c.score,
      })),
    };
  },

  /**
   * List chat sessions for user
   */
  async getChatSessions(userId, repositoryId = null) {
    const query = { userId };
    if (repositoryId) {
      query.repositoryId = repositoryId;
    }

    return ChatSession.find(query)
      .select('title repositoryId createdAt updatedAt')
      .populate('repositoryId', 'name fullName')
      .sort({ updatedAt: -1 });
  },

  /**
   * Get single chat session history
   */
  async getChatSessionById(sessionId, userId) {
    const session = await ChatSession.findOne({ _id: sessionId, userId }).populate(
      'repositoryId',
      'name fullName repoUrl'
    );

    if (!session) {
      const error = new Error('Chat session not found.');
      error.statusCode = 404;
      throw error;
    }

    return session;
  },

  /**
   * Delete chat session
   */
  async deleteChatSession(sessionId, userId) {
    const session = await ChatSession.findOneAndDelete({ _id: sessionId, userId });
    if (!session) {
      const error = new Error('Chat session not found.');
      error.statusCode = 404;
      throw error;
    }
    return { deletedSessionId: sessionId };
  },
};
