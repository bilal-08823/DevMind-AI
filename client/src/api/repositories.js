import apiClient from './client';

export const repositoryApi = {
  /**
   * List user's imported repositories
   */
  getRepositories: async (params = {}) => {
    return apiClient.get('/repositories', { params });
  },

  /**
   * Get single repository details by ID
   */
  getRepositoryById: async (id) => {
    return apiClient.get(`/repositories/${id}`);
  },

  /**
   * Import repository by URL or GitHub details
   */
  importRepository: async (data) => {
    return apiClient.post('/repositories/import', data);
  },

  /**
   * Delete repository and all associated assets
   */
  deleteRepository: async (id) => {
    return apiClient.delete(`/repositories/${id}`);
  },

  /**
   * Get files tree of an imported repository
   */
  getRepositoryFiles: async (id, params = {}) => {
    return apiClient.get(`/repositories/${id}/files`, { params });
  },

  /**
   * Get repository stats and metrics
   */
  getRepositoryStats: async (id) => {
    return apiClient.get(`/repositories/${id}/stats`);
  },

  /**
   * Get raw content of a specific file
   */
  getFileContent: async (id, path) => {
    return apiClient.get(`/repositories/${id}/files/content`, {
      params: { path },
    });
  },

  /**
   * List user's GitHub repositories via OAuth
   */
  getGitHubRepositories: async (params = {}) => {
    return apiClient.get('/repositories/github/list', { params });
  },

  /**
   * Trigger re-indexing
   */
  triggerIndexing: async (id) => {
    return apiClient.post(`/repositories/${id}/index`);
  },
};
