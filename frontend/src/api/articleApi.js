import api from './client.js';

export const articleApi = {
  getArticles: async (params = {}) => {
    return await api.get('/articles', { params });
  },

  getPopularTags: async () => {
    return await api.get('/articles/popular-tags');
  },

  getArticle: async (slugOrId) => {
    return await api.get(`/articles/${slugOrId}`);
  },

  createArticle: async (articleData) => {
    return await api.post('/articles', articleData);
  },

  updateArticle: async (id, articleData) => {
    return await api.put(`/articles/${id}`, articleData);
  },

  deleteArticle: async (id) => {
    return await api.delete(`/articles/${id}`);
  },

  getMyArticles: async (status) => {
    const params = status ? { status } : {};
    return await api.get('/articles/user/me', { params });
  },

  toggleLike: async (id) => {
    return await api.post(`/articles/${id}/like`);
  },

  addComment: async (id, text) => {
    return await api.post(`/articles/${id}/comments`, { text });
  },

  deleteComment: async (id, commentId) => {
    return await api.delete(`/articles/${id}/comments/${commentId}`);
  },
};

