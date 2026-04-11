import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeUser } from '../utils/serializers.js';
import { createAuditLog } from '../services/auditService.js';

const signToken = (userId, rememberMe = false) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : '12h'
  });

export const registerValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/(?=.*[a-z])/).withMessage('Password must contain at least one lowercase letter')
    .matches(/(?=.*[A-Z])/).withMessage('Password must contain at least one uppercase letter')
    .matches(/(?=.*\d)/).withMessage('Password must contain at least one number')
    .matches(/(?=.*[\W_])/).withMessage('Password must contain at least one special character')
];

export const loginValidators = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
];

export const profileValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail()
];

export const passwordValidators = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
    .matches(/(?=.*[a-z])/).withMessage('Password must contain at least one lowercase letter')
    .matches(/(?=.*[A-Z])/).withMessage('Password must contain at least one uppercase letter')
    .matches(/(?=.*\d)/).withMessage('Password must contain at least one number')
    .matches(/(?=.*[\W_])/).withMessage('Password must contain at least one special character')
];

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'Staff'
  });

  await createAuditLog({
    action: 'USER_REGISTER',
    entityType: 'User',
    entityId: user._id,
    actor: user._id,
    message: `${user.name} registered a new account`
  });

  const token = signToken(user._id, true);
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: sanitizeUser(user),
      token
    }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = false } = req.body;

  const user = await User.findOne({ email });
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid credentials or inactive account');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  user.lastLoginAt = new Date();
  await user.save();

  await createAuditLog({
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    actor: user._id,
    message: `${user.name} logged in`
  });

  const token = signToken(user._id, rememberMe === true || rememberMe === 'true');

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: sanitizeUser(user),
      token
    }
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await createAuditLog({
      action: 'USER_LOGOUT',
      entityType: 'User',
      entityId: req.user._id,
      actor: req.user._id,
      message: `${req.user.name} logged out`
    });
  }

  res.json({ success: true, message: 'Logout successful' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: sanitizeUser(req.user)
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, avatar = '' } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (email !== user.email) {
    const duplicate = await User.findOne({ email, _id: { $ne: user._id } });
    if (duplicate) {
      throw new ApiError(409, 'This email is already in use');
    }
  }

  user.name = name;
  user.email = email;
  user.avatar = avatar;
  await user.save();

  await createAuditLog({
    action: 'PROFILE_UPDATE',
    entityType: 'User',
    entityId: user._id,
    actor: user._id,
    message: `${user.name} updated their profile`
  });

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: sanitizeUser(user)
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  await createAuditLog({
    action: 'PASSWORD_CHANGE',
    entityType: 'User',
    entityId: user._id,
    actor: user._id,
    message: `${user.name} changed their password`
  });

  res.json({ success: true, message: 'Password changed successfully' });
});

