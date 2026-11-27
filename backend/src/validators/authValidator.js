import validator from 'validator';
import { AppError } from '../utils/appError.js';

export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Full name is required and must be at least 2 characters.';
  } else if (name.trim().length > 50) {
    errors.name = 'Name cannot exceed 50 characters.';
  }

  if (!email || typeof email !== 'string' || !validator.isEmail(email.trim())) {
    errors.email = 'A valid email address is required.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.password = 'Password is required and must be at least 6 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email || typeof email !== 'string' || !validator.isEmail(email.trim())) {
    errors.email = 'A valid email address is required.';
  }

  if (!password || typeof password !== 'string') {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateUpdateProfile = (req, res, next) => {
  const { name, bio, avatar } = req.body;
  const errors = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    } else if (name.trim().length > 50) {
      errors.name = 'Name cannot exceed 50 characters.';
    }
  }

  if (bio !== undefined && typeof bio === 'string' && bio.length > 300) {
    errors.bio = 'Bio cannot exceed 300 characters.';
  }

  if (avatar !== undefined && avatar.trim() !== '') {
    if (!validator.isURL(avatar.trim(), { require_protocol: true })) {
      errors.avatar = 'Avatar must be a valid URL (including http:// or https://).';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const errors = {};

  if (!currentPassword || typeof currentPassword !== 'string') {
    errors.currentPassword = 'Your current password is required.';
  }

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters long.';
  }

  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.newPassword = 'New password cannot be the same as the current password.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

