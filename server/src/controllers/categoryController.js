import { body } from 'express-validator';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';
import { escapeRegex } from '../utils/query.js';
import { serializeDocument } from '../utils/serializers.js';
import { createAuditLog } from '../services/auditService.js';

export const categoryValidators = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description').optional().isString().trim()
];

export const listCategories = asyncHandler(async (req, res) => {
  const search = req.query.search ? escapeRegex(req.query.search) : '';
  const includeInactive = req.query.includeInactive === 'true';
  const filter = {};

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  if (!includeInactive) {
    filter.isActive = true;
  }

  const { items, pagination } = await paginateQuery({
    model: Category,
    filter,
    query: req.query,
    sort: 'name'
  });

  res.json({
    success: true,
    data: items.map(serializeDocument),
    pagination
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  const existing = await Category.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, 'i') });
  if (existing) {
    throw new ApiError(409, 'Category already exists');
  }

  const category = await Category.create({
    name,
    description,
    createdBy: req.user._id,
    updatedBy: req.user._id
  });

  await createAuditLog({
    action: 'CATEGORY_CREATE',
    entityType: 'Category',
    entityId: category._id,
    actor: req.user._id,
    message: `Created category ${category.name}`,
    afterState: serializeDocument(category)
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: serializeDocument(category)
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const duplicate = await Category.findOne({
    _id: { $ne: category._id },
    name: new RegExp(`^${escapeRegex(req.body.name)}$`, 'i')
  });
  if (duplicate) {
    throw new ApiError(409, 'Category already exists');
  }

  const beforeState = serializeDocument(category);
  category.name = req.body.name;
  category.description = req.body.description ?? category.description;
  if (typeof req.body.isActive === 'boolean') {
    category.isActive = req.body.isActive;
  }
  category.updatedBy = req.user._id;
  await category.save();

  await createAuditLog({
    action: 'CATEGORY_UPDATE',
    entityType: 'Category',
    entityId: category._id,
    actor: req.user._id,
    message: `Updated category ${category.name}`,
    beforeState,
    afterState: serializeDocument(category)
  });

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: serializeDocument(category)
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const beforeState = serializeDocument(category);
  category.isActive = false;
  category.updatedBy = req.user._id;
  await category.save();

  const affectedProducts = await Product.updateMany(
    { category: category._id, isArchived: false },
    { $set: { updatedBy: req.user._id } }
  );

  await createAuditLog({
    action: 'CATEGORY_DELETE',
    entityType: 'Category',
    entityId: category._id,
    actor: req.user._id,
    message: `Deactivated category ${category.name}`,
    beforeState,
    afterState: serializeDocument(category),
    metadata: { affectedProducts: affectedProducts.modifiedCount || 0 }
  });

  res.json({
    success: true,
    message: 'Category deactivated successfully'
  });
});

