import express from 'express';
import {
  getArticles,
  getPopularTags,
  getArticleBySlugOrId,
  createArticle,
  updateArticle,
  deleteArticle,
  getMyArticles,
  toggleLike,
  addComment,
  deleteComment,
} from '../controllers/articleController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { validateArticle, validateComment } from '../validators/articleValidator.js';

const router = express.Router();

// Public routes (with optional auth for personal status)
router.get('/', optionalAuth, getArticles);
router.get('/popular-tags', getPopularTags);
router.get('/user/me', protect, getMyArticles);
router.get('/:slugOrId', optionalAuth, getArticleBySlugOrId);

// Protected routes
router.post('/', protect, validateArticle, createArticle);
router.put('/:id', protect, validateArticle, updateArticle);
router.delete('/:id', protect, deleteArticle);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, validateComment, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);

export default router;

