import apiClient from './client';

export const analysisApi = {
  /**
   * Run code quality analysis
   */
  runQuality: async (repoId) => {
    return apiClient.post(`/analysis/${repoId}/quality`);
  },

  /**
   * Run security audit
   */
  runSecurity: async (repoId) => {
    return apiClient.post(`/analysis/${repoId}/security`);
  },

  /**
   * Get analyses for repository
   */
  getAnalyses: async (repoId, type = null) => {
    return apiClient.get(`/analysis/${repoId}`, {
      params: type ? { type } : {},
    });
  },
};
