import { chatService } from '../services/chatService.js';
import { successResponse } from '../utils/response.js';

export const chatController = {
  /**
   * Ask question about a repository using RAG pipeline
   */
  async ask(req, res, next) {
    try {
      const { repoId } = req.params;
      const { question, sessionId } = req.body;

      const result = await chatService.askQuestion(req.user._id, repoId, {
        question,
        sessionId,
      });

      return successResponse(res, 200, 'Answer generated successfully', result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * List chat sessions for user
   */
  async getSessions(req, res, next) {
    try {
      const { repoId } = req.query;
      const sessions = await chatService.getChatSessions(req.user._id, repoId);
      return successResponse(res, 200, 'Chat sessions retrieved', { sessions });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get single chat session history with citations
   */
  async getSessionById(req, res, next) {
    try {
      const session = await chatService.getChatSessionById(req.params.id, req.user._id);
      return successResponse(res, 200, 'Chat session details retrieved', { session });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete chat session
   */
  async deleteSession(req, res, next) {
    try {
      const result = await chatService.deleteChatSession(req.params.id, req.user._id);
      return successResponse(res, 200, 'Chat session deleted successfully', result);
    } catch (error) {
      next(error);
    }
  },
};
