import { User } from '../models/User.js';
import { Article } from '../models/Article.js';
import { AppError } from '../utils/appError.js';

/**
 * @route   PUT /api/users/profile
 * @desc    Update current user profile (name, bio, avatar)
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (bio !== undefined) updates.bio = bio.trim();
    if (avatar !== undefined) updates.avatar = avatar.trim();

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/users/password
 * @desc    Change user password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('The current password you entered is incorrect', 400));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users/:id/public
 * @desc    Get author public profile and their published articles
 * @access  Public
 */
export const getUserPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name bio avatar createdAt');
    if (!user) {
      return next(new AppError('Author not found', 404));
    }

    const articles = await Article.find({ author: user._id, status: 'published' })
      .select('title slug subtitle coverImage tags readingTime viewsCount likes comments createdAt')
      .sort({ createdAt: -1 })
      .limit(20);

    const publishedCount = await Article.countDocuments({ author: user._id, status: 'published' });

    res.status(200).json({
      success: true,
      author: {
        ...user.toJSON(),
        publishedCount,
      },
      articles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/users/bookmarks/:articleId
 * @desc    Toggle bookmark for an article
 * @access  Private
 */
export const toggleBookmark = async (req, res, next) => {
  try {
    const { articleId } = req.params;

    const article = await Article.findById(articleId);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    const user = await User.findById(req.user._id);
    const index = user.bookmarks.indexOf(articleId);

    let isBookmarked;
    if (index === -1) {
      user.bookmarks.push(articleId);
      isBookmarked = true;
    } else {
      user.bookmarks.splice(index, 1);
      isBookmarked = false;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: isBookmarked ? 'Article bookmarked' : 'Article removed from bookmarks',
      isBookmarked,
      bookmarksCount: user.bookmarks.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users/bookmarks
 * @desc    Get list of bookmarked articles
 * @access  Private
 */
export const getBookmarks = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      match: { status: 'published' },
      populate: { path: 'author', select: 'name avatar' },
    });

    res.status(200).json({
      success: true,
      count: user.bookmarks.length,
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    next(error);
  }
};

