import validator from 'validator';

export const validateArticle = (req, res, next) => {
  const { title, content, coverImage, tags, status } = req.body;
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.title = 'Title is required and must be at least 3 characters.';
  } else if (title.trim().length > 180) {
    errors.title = 'Title cannot exceed 180 characters.';
  }

  if (!content || typeof content !== 'string' || content.trim().length < 10) {
    errors.content = 'Content is required and must be at least 10 characters.';
  }

  if (coverImage && typeof coverImage === 'string' && coverImage.trim() !== '') {
    if (!validator.isURL(coverImage.trim(), { require_protocol: true })) {
      errors.coverImage = 'Cover image must be a valid URL with http or https protocol.';
    }
  }

  if (status && !['draft', 'published'].includes(status)) {
    errors.status = 'Status must be either "draft" or "published".';
  }

  if (tags && !Array.isArray(tags) && typeof tags !== 'string') {
    errors.tags = 'Tags must be an array of strings or comma-separated string.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Article validation failed',
      errors,
    });
  }

  next();
};

export const validateComment = (req, res, next) => {
  const { text } = req.body;
  const errors = {};

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    errors.text = 'Comment text cannot be empty.';
  } else if (text.trim().length > 1000) {
    errors.text = 'Comment cannot exceed 1000 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Comment validation failed',
      errors,
    });
  }

  next();
};

