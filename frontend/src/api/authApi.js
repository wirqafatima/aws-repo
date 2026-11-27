import api from './client.js';

export const authApi = {
  login: async (email, password) => {
    return await api.post('/auth/login', { email, password });
  },

  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  getMe: async () => {
    return await api.get('/auth/me');
  },

  logout: async () => {
    return await api.post('/auth/logout');
  },

  updateProfile: async (profileData) => {
    return await api.put('/users/profile', profileData);
  },

  changePassword: async (passwords) => {
    return await api.put('/users/password', passwords);
  },

  getBookmarks: async () => {
    return await api.get('/users/bookmarks');
  },

  toggleBookmark: async (articleId) => {
    return await api.post(`/users/bookmarks/${articleId}`);
  },

  getAuthorProfile: async (authorId) => {
    return await api.get(`/users/${authorId}/public`);
  },
};

