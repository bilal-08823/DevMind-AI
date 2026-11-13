import apiClient from './client';

export const chatApi = {
  /**
   * Ask question about repository using RAG
   */
  askQuestion: async (repoId, { question, sessionId = null }) => {
    return apiClient.post(`/chat/${repoId}`, { question, sessionId });
  },

  /**
   * Get all chat sessions (optionally filtered by repository)
   */
  getChatSessions: async (repoId = null) => {
    return apiClient.get('/chat/sessions', {
      params: repoId ? { repoId } : {},
    });
  },

  /**
   * Get single chat session history with messages and citations
   */
  getChatSessionById: async (sessionId) => {
    return apiClient.get(`/chat/sessions/${sessionId}`);
  },

  /**
   * Delete chat session
   */
  deleteChatSession: async (sessionId) => {
    return apiClient.delete(`/chat/sessions/${sessionId}`);
  },
};
