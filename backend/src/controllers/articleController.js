import mongoose from 'mongoose';
import { Article } from '../models/Article.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/appError.js';
import { createSlug } from '../utils/slugify.js';
import { calculateReadingTime } from '../utils/readingTime.js';

/**
 * Helper to normalize tags input into an array of clean lowercase strings
 */
const normalizeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags
      .map((t) => (typeof t === 'string' ? t.trim().toLowerCase() : ''))
      .filter((t) => t.length > 0);
  }
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
  }
  return [];
};

/**
 * @route   GET /api/articles
 * @desc    Get published articles with pagination, search, filter, and sorting
 * @access  Public
 */
export const getArticles = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const skip = (page - 1) * limit;

    const { tag, author, q, sort } = req.query;

    const filter = { status: 'published' };

    if (tag) {
      filter.tags = tag.toLowerCase().trim();
    }

    if (author && mongoose.Types.ObjectId.isValid(author)) {
      filter.author = author;
    }

    if (q && q.trim().length > 0) {
      const searchTerm = q.trim();
      filter.$or = [
        { title: { $regex: searchTerm, $options: 'i' } },
        { subtitle: { $regex: searchTerm, $options: 'i' } },
        { tags: { $in: [new RegExp(searchTerm, 'i')] } },
      ];
    }

    let sortCriteria = { createdAt: -1 }; // default: latest
    if (sort === 'popular') {
      sortCriteria = { viewsCount: -1, createdAt: -1 };
    } else if (sort === 'oldest') {
      sortCriteria = { createdAt: 1 };
    }

    const [articles, total] = await Promise.all([
      Article.find(filter)
        .select('title slug subtitle coverImage tags author readingTime viewsCount likes comments createdAt')
        .populate('author', 'name avatar bio')
        .sort(sortCriteria)
        .skip(skip)
        .limit(limit)
        .lean(),
      Article.countDocuments(filter),
    ]);

    const currentUserId = req.user ? req.user._id.toString() : null;
    const formattedArticles = articles.map((art) => ({
      ...art,
      likesCount: art.likes ? art.likes.length : 0,
      commentsCount: art.comments ? art.comments.length : 0,
      isLiked: currentUserId && art.likes ? art.likes.some((id) => id.toString() === currentUserId) : false,
      likes: undefined, // Strip internal array to reduce payload
    }));

    res.status(200).json({
      success: true,
      count: formattedArticles.length,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
      articles: formattedArticles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/articles/popular-tags
 * @desc    Get top most used tags for discovery
 * @access  Public
 */
export const getPopularTags = async (req, res, next) => {
  try {
    const popularTags = await Article.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);

    res.status(200).json({
      success: true,
      tags: popularTags,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/articles/:slugOrId
 * @desc    Get single article by slug or ID
 * @access  Public (optional auth attaches isLiked/isBookmarked)
 */
export const getArticleBySlugOrId = async (req, res, next) => {
  try {
    const { slugOrId } = req.params;

    const query = mongoose.Types.ObjectId.isValid(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId };

    const article = await Article.findOne(query)
      .populate('author', 'name avatar bio createdAt')
      .populate('comments.user', 'name avatar');

    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    // Only author or admin can view draft articles
    if (article.status === 'draft') {
      const isAuthor = req.user && req.user._id.toString() === article.author._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';
      if (!isAuthor && !isAdmin) {
        return next(new AppError('Article not found', 404));
      }
    }

    // Increment view count asynchronously
    Article.findByIdAndUpdate(article._id, { $inc: { viewsCount: 1 } }).exec();

    const currentUserId = req.user ? req.user._id.toString() : null;
    const isLiked = currentUserId ? article.likes.some((id) => id.toString() === currentUserId) : false;
    let isBookmarked = false;
    if (req.user) {
      const user = await User.findById(req.user._id).select('bookmarks');
      isBookmarked = user ? user.bookmarks.some((id) => id.toString() === article._id.toString()) : false;
    }

    const articleObj = article.toObject();

    res.status(200).json({
      success: true,
      article: {
        ...articleObj,
        likesCount: article.likes.length,
        commentsCount: article.comments.length,
        isLiked,
        isBookmarked,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/articles
 * @desc    Publish or draft a new article
 * @access  Private
 */
export const createArticle = async (req, res, next) => {
  try {
    const { title, subtitle, content, coverImage, tags, status } = req.body;

    const slug = createSlug(title);
    const readingTime = calculateReadingTime(content);
    const cleanTags = normalizeTags(tags);

    const article = await Article.create({
      title: title.trim(),
      slug,
      subtitle: subtitle ? subtitle.trim() : '',
      content,
      coverImage: coverImage ? coverImage.trim() : '',
      tags: cleanTags,
      author: req.user._id,
      status: status || 'published',
      readingTime,
    });

    await article.populate('author', 'name avatar bio');

    res.status(201).json({
      success: true,
      message: status === 'draft' ? 'Article saved as draft' : 'Article published successfully!',
      article,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/articles/:id
 * @desc    Update an existing article
 * @access  Private (Owner or Admin)
 */
export const updateArticle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    // Check ownership
    const isOwner = article.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to update this article', 403));
    }

    const { title, subtitle, content, coverImage, tags, status } = req.body;

    if (title !== undefined) {
      article.title = title.trim();
    }
    if (subtitle !== undefined) {
      article.subtitle = subtitle.trim();
    }
    if (content !== undefined) {
      article.content = content;
      article.readingTime = calculateReadingTime(content);
    }
    if (coverImage !== undefined) {
      article.coverImage = coverImage.trim();
    }
    if (tags !== undefined) {
      article.tags = normalizeTags(tags);
    }
    if (status !== undefined) {
      article.status = status;
    }

    await article.save();
    await article.populate('author', 'name avatar bio');

    res.status(200).json({
      success: true,
      message: 'Article updated successfully',
      article,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/articles/:id
 * @desc    Delete an article
 * @access  Private (Owner or Admin)
 */
export const deleteArticle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    const isOwner = article.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to delete this article', 403));
    }

    await Article.findByIdAndDelete(id);

    // Also remove from any user bookmarks
    await User.updateMany(
      { bookmarks: id },
      { $pull: { bookmarks: id } }
    );

    res.status(200).json({
      success: true,
      message: 'Article deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/articles/user/me
 * @desc    Get articles authored by the currently logged in user (drafts + published)
 * @access  Private
 */
export const getMyArticles = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { author: req.user._id };

    if (status && ['draft', 'published'].includes(status)) {
      filter.status = status;
    }

    const articles = await Article.find(filter)
      .select('title slug subtitle coverImage tags status readingTime viewsCount likes comments createdAt')
      .sort({ updatedAt: -1 });

    const publishedCount = await Article.countDocuments({ author: req.user._id, status: 'published' });
    const draftCount = await Article.countDocuments({ author: req.user._id, status: 'draft' });

    res.status(200).json({
      success: true,
      counts: {
        published: publishedCount,
        draft: draftCount,
        total: publishedCount + draftCount,
      },
      articles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/articles/:id/like
 * @desc    Toggle like for an article
 * @access  Private
 */
export const toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const article = await Article.findById(id);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    const hasLiked = article.likes.some((likeId) => likeId.toString() === userId.toString());

    if (hasLiked) {
      article.likes = article.likes.filter((likeId) => likeId.toString() !== userId.toString());
    } else {
      article.likes.push(userId);
    }

    await article.save();

    res.status(200).json({
      success: true,
      isLiked: !hasLiked,
      likesCount: article.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/articles/:id/comments
 * @desc    Add a comment to an article
 * @access  Private
 */
export const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    const article = await Article.findById(id);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    article.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await article.save();
    await article.populate('comments.user', 'name avatar');

    const newComment = article.comments[article.comments.length - 1];

    res.status(201).json({
      success: true,
      message: 'Comment posted',
      comment: newComment,
      commentsCount: article.comments.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/articles/:id/comments/:commentId
 * @desc    Delete a comment
 * @access  Private (Comment author or article author)
 */
export const deleteComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;

    const article = await Article.findById(id);
    if (!article) {
      return next(new AppError('Article not found', 404));
    }

    const comment = article.comments.id(commentId);
    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    const isCommentAuthor = comment.user.toString() === req.user._id.toString();
    const isArticleAuthor = article.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isArticleAuthor && !isAdmin) {
      return next(new AppError('You are not authorized to delete this comment', 403));
    }

    comment.deleteOne();
    await article.save();

    res.status(200).json({
      success: true,
      message: 'Comment deleted',
      commentsCount: article.comments.length,
    });
  } catch (error) {
    next(error);
  }
};

