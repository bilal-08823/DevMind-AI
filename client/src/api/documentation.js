import apiClient from './client';

export const documentationApi = {
  /**
   * Generate README markdown
   */
  generateReadme: async (repoId) => {
    return apiClient.post(`/docs/${repoId}/readme`);
  },

  /**
   * Generate API documentation
   */
  generateApi: async (repoId) => {
    return apiClient.post(`/docs/${repoId}/api`);
  },

  /**
   * Get documentation for repository
   */
  getDocumentation: async (repoId, type = null) => {
    return apiClient.get(`/docs/${repoId}`, {
      params: type ? { type } : {},
    });
  },
};
