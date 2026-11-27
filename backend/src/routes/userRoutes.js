import express from 'express';
import {
  updateProfile,
  changePassword,
  getUserPublicProfile,
  toggleBookmark,
  getBookmarks,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateUpdateProfile, validateChangePassword } from '../validators/authValidator.js';

const router = express.Router();

router.get('/bookmarks', protect, getBookmarks);
router.post('/bookmarks/:articleId', protect, toggleBookmark);
router.put('/profile', protect, validateUpdateProfile, updateProfile);
router.put('/password', protect, validateChangePassword, changePassword);
router.get('/:id/public', getUserPublicProfile);

export default router;

