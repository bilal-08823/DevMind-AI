import apiClient from './client';

export const authApi = {
  login: async (credentials) => {
    const res = await apiClient.post('/auth/login', credentials);
    if (res.data?.csrfToken) {
      window.__CSRF_TOKEN__ = res.data.csrfToken;
    }
    return res;
  },

  register: async (userData) => {
    const res = await apiClient.post('/auth/register', userData);
    if (res.data?.csrfToken) {
      window.__CSRF_TOKEN__ = res.data.csrfToken;
    }
    return res;
  },

  logout: async () => {
    window.__CSRF_TOKEN__ = null;
    return apiClient.post('/auth/logout');
  },

  getMe: async () => {
    return apiClient.get('/auth/me');
  },

  getGitHubAuthUrl: async () => {
    return apiClient.get('/auth/github');
  },
};
