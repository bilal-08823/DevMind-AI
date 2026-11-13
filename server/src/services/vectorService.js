import mongoose from 'mongoose';
import { CodeChunk } from '../models/CodeChunk.js';
import { geminiService } from './geminiService.js';

export const vectorService = {
  /**
   * Search for semantically relevant code chunks within a specific repository
   *
   * @param {string|mongoose.Types.ObjectId} repositoryId - Target repository ID
   * @param {string} queryText - User's question or search query
   * @param {object} options - Search options (topK, minScore)
   * @returns {Promise<Array<{ filePath: string, startLine: number, endLine: number, content: string, language: string, score: number }>>}
   */
  async searchSimilarChunks(repositoryId, queryText, { topK = 5, minScore = 0.2 } = {}) {
    const repoObjId = new mongoose.Types.ObjectId(String(repositoryId));

    // 1. Generate query vector embedding
    const queryVector = await geminiService.generateEmbedding(queryText);

    // 2. Try Atlas Vector Search aggregation first
    try {
      const atlasPipeline = [
        {
          $vectorSearch: {
            index: 'code_chunks_vector_index',
            path: 'embedding',
            queryVector,
            numCandidates: topK * 10,
            limit: topK,
            filter: {
              repositoryId: repoObjId,
            },
          },
        },
        {
          $project: {
            _id: 1,
            repositoryId: 1,
            filePath: 1,
            language: 1,
            content: 1,
            startLine: 1,
            endLine: 1,
            score: { $meta: 'vectorSearchScore' },
          },
        },
      ];

      const atlasResults = await CodeChunk.aggregate(atlasPipeline);
      if (atlasResults && atlasResults.length > 0) {
        return atlasResults;
      }
    } catch (atlasErr) {
      // $vectorSearch will fail on standard local Mongo / memory databases where Atlas Vector Search is not enabled.
      // Gracefully proceed to the high-performance repository-filtered cosine similarity fallback.
    }

    // 3. Fallback: Repository-filtered cosine similarity calculation
    const chunks = await CodeChunk.find(
      { repositoryId: repoObjId },
      {
        filePath: 1,
        language: 1,
        content: 1,
        startLine: 1,
        endLine: 1,
        embedding: 1,
      }
    );

    if (chunks.length === 0) {
      return [];
    }

    // Rank by cosine similarity
    const scoredChunks = chunks.map((chunk) => {
      const score = geminiService.cosineSimilarity(queryVector, chunk.embedding);
      return {
        _id: chunk._id,
        repositoryId: chunk.repositoryId,
        filePath: chunk.filePath,
        language: chunk.language,
        content: chunk.content,
        startLine: chunk.startLine,
        endLine: chunk.endLine,
        score: Number(score.toFixed(4)),
      };
    });

    // Sort descending by score
    scoredChunks.sort((a, b) => b.score - a.score);

    // Filter by minScore and limit to topK
    const topResults = scoredChunks
      .filter((c) => c.score >= minScore)
      .slice(0, topK);

    // If no chunks passed minScore, return top 1-2 chunks anyway as fallback context
    if (topResults.length === 0 && scoredChunks.length > 0) {
      return scoredChunks.slice(0, 2);
    }

    return topResults;
  },
};
