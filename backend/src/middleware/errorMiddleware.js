import { AppError } from '../utils/appError.js';

/**
 * Handle invalid MongoDB ObjectIDs
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

/**
 * Handle duplicate field values (e.g. unique email)
 */
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const val = err.keyValue ? err.keyValue[field] : '';
  const message = `An account or resource with ${field} '${val}' already exists. Please use a different value.`;
  return new AppError(message, 409);
};

/**
 * Handle Mongoose validation errors
 */
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data: ${errors.join('. ')}`;
  return new AppError(message, 400);
};

/**
 * Global Error Handler Middleware
 */
export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = { ...err };
  error.message = err.message;
  error.name = err.name;

  if (err.name === 'CastError') error = handleCastErrorDB(err);
  if (err.code === 11000) error = handleDuplicateFieldsDB(err);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(err);

  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    return res.status(error.statusCode).json({
      success: false,
      status: error.status,
      message: error.message || 'An unexpected error occurred',
      error: err,
      stack: err.stack,
    });
  }

  // Production response: don't leak implementation details for non-operational errors
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      status: error.status,
      message: error.message,
    });
  }

  // 1) Log unexpected programming bugs
  console.error('[CRITICAL UNHANDLED ERROR]', err);

  // 2) Send generic friendly message
  return res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong on our end. Please try again later.',
  });
};

/**
 * 404 Route Not Found Middleware
 */
export const notFoundHandler = (req, res, next) => {
  next(new AppError(`Cannot find ${req.method} ${req.originalUrl} on this server!`, 404));
};

