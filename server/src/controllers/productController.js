import { body } from 'express-validator';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';
import { escapeRegex } from '../utils/query.js';
import { serializeDocument } from '../utils/serializers.js';
import { createAuditLog } from '../services/auditService.js';
import { serializeProduct } from '../utils/inventory.js';

export const productValidators = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('categoryId').isMongoId().withMessage('A valid category is required'),
  body('supplierId').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('A valid supplier is required'),
  body('quantity').isNumeric().withMessage('Quantity must be a number'),
  body('costPrice').isNumeric().withMessage('Cost price must be a number'),
  body('sellingPrice').isNumeric().withMessage('Selling price must be a number'),
  body('reorderLevel').isNumeric().withMessage('Reorder level must be a number'),
  body('unit').optional().isString().trim(),
  body('description').optional().isString().trim(),
  body('image').optional().isString().trim(),
  body('status').optional().isIn(['Active', 'Discontinued']).withMessage('Invalid product status')
];

const buildProductFilter = (query) => {
  const filter = {};

  if (!query.includeArchived || query.includeArchived !== 'true') {
    filter.isArchived = false;
  }

  if (query.search) {
    const search = escapeRegex(query.search);
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  if (query.categoryId) {
    filter.category = query.categoryId;
  }

  if (query.supplierId) {
    filter.supplier = query.supplierId;
  }

  if (query.status) {
    filter.status = query.status;
  }

  return filter;
};

export const listProducts = asyncHandler(async (req, res) => {
  const filter = buildProductFilter(req.query);
  const sortField = req.query.sortBy || 'updatedAt';
  const sortDirection = req.query.sortOrder === 'asc' ? 1 : -1;
  const { items, pagination } = await paginateQuery({
    model: Product,
    filter,
    query: req.query,
    sort: { [sortField]: sortDirection },
    populate: ['category', 'supplier', 'createdBy', 'updatedBy']
  });

  res.json({
    success: true,
    data: items.map(serializeProduct),
    pagination
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isArchived: false })
    .populate('category', 'name isActive')
    .populate('supplier', 'name contactPerson email phone isActive')
    .populate('createdBy', 'name email role')
    .populate('updatedBy', 'name email role');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json({
    success: true,
    data: serializeProduct(product)
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    categoryId,
    supplierId = null,
    quantity = 0,
    costPrice = 0,
    sellingPrice = 0,
    reorderLevel = 5,
    unit = 'piece',
    description = '',
    image = '',
    status = 'Active'
  } = req.body;

  const duplicate = await Product.findOne({ sku: new RegExp(`^${escapeRegex(sku)}$`, 'i') });
  if (duplicate) {
    throw new ApiError(409, 'SKU already exists');
  }

  const category = await Category.findById(categoryId);
  if (!category || !category.isActive) {
    throw new ApiError(400, 'Category is required and must be active');
  }

  if (supplierId) {
    const supplier = await Supplier.findById(supplierId);
    if (!supplier || !supplier.isActive) {
      throw new ApiError(400, 'Supplier must be active');
    }
  }

  const product = await Product.create({
    name,
    sku,
    category: category._id,
    supplier: supplierId || null,
    quantity: Number(quantity),
    costPrice: Number(costPrice),
    sellingPrice: Number(sellingPrice),
    reorderLevel: Number(reorderLevel),
    unit,
    description,
    image,
    status,
    createdBy: req.user._id,
    updatedBy: req.user._id
  });

  await createAuditLog({
    action: 'PRODUCT_CREATE',
    entityType: 'Product',
    entityId: product._id,
    actor: req.user._id,
    message: `Created product ${product.name}`,
    afterState: serializeDocument(product)
  });

  const hydratedProduct = await Product.findById(product._id)
    .populate('category', 'name')
    .populate('supplier', 'name');

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: serializeProduct(hydratedProduct)
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isArchived: false });
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const populatedBefore = await Product.findById(product._id)
    .populate('category', 'name')
    .populate('supplier', 'name');
  const beforeState = serializeProduct(populatedBefore);

  if (req.body.sku && req.body.sku !== product.sku) {
    const duplicate = await Product.findOne({
      _id: { $ne: product._id },
      sku: new RegExp(`^${escapeRegex(req.body.sku)}$`, 'i')
    });
    if (duplicate) {
      throw new ApiError(409, 'SKU already exists');
    }
  }

  if (req.body.categoryId) {
    const category = await Category.findById(req.body.categoryId);
    if (!category || !category.isActive) {
      throw new ApiError(400, 'Category is required and must be active');
    }
    product.category = category._id;
  }

  if (req.body.supplierId !== undefined) {
    if (req.body.supplierId) {
      const supplier = await Supplier.findById(req.body.supplierId);
      if (!supplier || !supplier.isActive) {
        throw new ApiError(400, 'Supplier must be active');
      }
      product.supplier = supplier._id;
    } else {
      product.supplier = null;
    }
  }

  const numericFields = ['quantity', 'costPrice', 'sellingPrice', 'reorderLevel'];
  for (const field of numericFields) {
    if (req.body[field] !== undefined) {
      product[field] = Number(req.body[field]);
    }
  }

  const textFields = ['name', 'sku', 'unit', 'description', 'image', 'status'];
  for (const field of textFields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  product.updatedBy = req.user._id;
  await product.save();

  if (req.body.quantity !== undefined && Number(req.body.quantity) !== beforeState.quantity) {
    await createAuditLog({
      action: 'PRODUCT_QUANTITY_EDIT',
      entityType: 'Product',
      entityId: product._id,
      actor: req.user._id,
      message: `Stock quantity edited for ${product.name}`,
      beforeState: { quantity: beforeState.quantity },
      afterState: { quantity: product.quantity }
    });
  }

  await createAuditLog({
    action: 'PRODUCT_UPDATE',
    entityType: 'Product',
    entityId: product._id,
    actor: req.user._id,
    message: `Updated product ${product.name}`,
    beforeState,
    afterState: serializeProduct(
      await Product.findById(product._id).populate('category', 'name').populate('supplier', 'name')
    )
  });

  const updatedProduct = await Product.findById(product._id)
    .populate('category', 'name')
    .populate('supplier', 'name')
    .populate('createdBy', 'name email role')
    .populate('updatedBy', 'name email role');

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: serializeProduct(updatedProduct)
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || product.isArchived) {
    throw new ApiError(404, 'Product not found');
  }

  const beforeState = serializeProduct(
    await Product.findById(product._id).populate('category', 'name').populate('supplier', 'name')
  );

  product.status = 'Discontinued';
  product.isArchived = true;
  product.archivedAt = new Date();
  product.updatedBy = req.user._id;
  await product.save();

  await createAuditLog({
    action: 'PRODUCT_DELETE',
    entityType: 'Product',
    entityId: product._id,
    actor: req.user._id,
    message: `Archived product ${product.name}`,
    beforeState,
    afterState: serializeProduct(
      await Product.findById(product._id).populate('category', 'name').populate('supplier', 'name')
    )
  });

  res.json({
    success: true,
    message: 'Product archived successfully'
  });
});

export const getProductOptions = asyncHandler(async (_req, res) => {
  const [categories, suppliers] = await Promise.all([
    Category.find({ isActive: true }).sort({ name: 1 }),
    Supplier.find({ isActive: true }).sort({ name: 1 })
  ]);

  res.json({
    success: true,
    data: {
      categories: categories.map(serializeDocument),
      suppliers: suppliers.map(serializeDocument)
    }
  });
});

