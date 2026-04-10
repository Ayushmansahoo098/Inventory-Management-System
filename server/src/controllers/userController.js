import { body } from 'express-validator';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';
import { escapeRegex } from '../utils/query.js';
import { sanitizeUser } from '../utils/serializers.js';
import { createAuditLog } from '../services/auditService.js';

export const updateUserValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('role').isIn(['Admin', 'Manager', 'Staff']).withMessage('Invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
];

export const createUserValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').isIn(['Admin', 'Manager', 'Staff']).withMessage('Invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
];

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, isActive = true } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'Another user already uses this email');
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    isActive
  });

  await createAuditLog({
    action: 'USER_CREATE',
    entityType: 'User',
    entityId: user._id,
    actor: req.user._id,
    message: `Created user ${user.name}`,
    afterState: sanitizeUser(user)
  });

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: sanitizeUser(user)
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const search = req.query.search ? escapeRegex(req.query.search) : '';
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (req.query.role) {
    filter.role = req.query.role;
  }

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const { items, pagination } = await paginateQuery({
    model: User,
    filter,
    query: req.query,
    sort: '-createdAt'
  });

  res.json({
    success: true,
    data: items.map(sanitizeUser),
    pagination
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user._id.toString() === req.user._id.toString() && req.body.isActive === false) {
    throw new ApiError(400, 'You cannot deactivate your own account');
  }

  const duplicate = await User.findOne({
    _id: { $ne: user._id },
    email: req.body.email
  });
  if (duplicate) {
    throw new ApiError(409, 'Another user already uses this email');
  }

  const previousAdminCount = user.role === 'Admin' ? await User.countDocuments({ role: 'Admin', isActive: true }) : null;
  if (user.role === 'Admin' && req.body.role && req.body.role !== 'Admin' && previousAdminCount <= 1) {
    throw new ApiError(400, 'At least one active admin must remain');
  }

  const beforeState = sanitizeUser(user);
  user.name = req.body.name;
  user.email = req.body.email;
  user.role = req.body.role;
  if (req.body.isActive !== undefined) {
    user.isActive = req.body.isActive;
  }
  await user.save();

  await createAuditLog({
    action: 'USER_UPDATE',
    entityType: 'User',
    entityId: user._id,
    actor: req.user._id,
    message: `Updated user ${user.name}`,
    beforeState,
    afterState: sanitizeUser(user)
  });

  res.json({
    success: true,
    message: 'User updated successfully',
    data: sanitizeUser(user)
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot deactivate your own account');
  }

  const activeAdminCount = await User.countDocuments({ role: 'Admin', isActive: true });
  if (user.role === 'Admin' && activeAdminCount <= 1) {
    throw new ApiError(400, 'At least one active admin must remain');
  }

  const beforeState = sanitizeUser(user);
  user.isActive = false;
  await user.save();

  await createAuditLog({
    action: 'USER_DELETE',
    entityType: 'User',
    entityId: user._id,
    actor: req.user._id,
    message: `Deactivated user ${user.name}`,
    beforeState,
    afterState: sanitizeUser(user)
  });

  res.json({
    success: true,
    message: 'User deactivated successfully'
  });
});
