import { body, param } from 'express-validator';
import StockTransaction from '../models/StockTransaction.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';
import { serializeTransaction } from '../utils/inventory.js';
import { applyStockMovement } from '../services/inventoryService.js';

export const stockInValidators = [
  body('productId').isMongoId().withMessage('A valid product is required'),
  body('quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than zero'),
  body('note').optional().isString().trim(),
  body('reference').optional().isString().trim()
];

export const stockOutValidators = [
  body('productId').isMongoId().withMessage('A valid product is required'),
  body('quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than zero'),
  body('note').optional().isString().trim(),
  body('reference').optional().isString().trim()
];

export const stockAdjustmentValidators = [
  body('productId').isMongoId().withMessage('A valid product is required'),
  body('quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than zero'),
  body('direction').isIn(['increase', 'decrease']).withMessage('Direction must be increase or decrease'),
  body('note').optional().isString().trim(),
  body('reference').optional().isString().trim()
];

export const transactionIdValidator = [param('id').isMongoId().withMessage('Invalid transaction id')];

export const stockIn = asyncHandler(async (req, res) => {
  const { product, transaction } = await applyStockMovement({
    productId: req.body.productId,
    type: 'STOCK_IN',
    quantity: req.body.quantity,
    note: req.body.note,
    reference: req.body.reference,
    performedBy: req.user._id,
    metadata: { source: 'manual_stock_in' }
  });

  res.status(201).json({
    success: true,
    message: 'Stock in recorded successfully',
    data: {
      productId: product._id,
      transaction: serializeTransaction(transaction)
    }
  });
});

export const stockOut = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.productId);
  if (!product || product.isArchived) {
    throw new ApiError(404, 'Product not found');
  }

  if (Number(req.body.quantity) > product.quantity) {
    throw new ApiError(400, 'Cannot stock out more units than available');
  }

  const { transaction } = await applyStockMovement({
    productId: req.body.productId,
    type: 'STOCK_OUT',
    quantity: req.body.quantity,
    note: req.body.note,
    reference: req.body.reference,
    performedBy: req.user._id,
    metadata: { source: 'manual_stock_out' }
  });

  res.status(201).json({
    success: true,
    message: 'Stock out recorded successfully',
    data: serializeTransaction(transaction)
  });
});

export const stockAdjust = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.productId);
  if (!product || product.isArchived) {
    throw new ApiError(404, 'Product not found');
  }

  if (req.body.direction === 'decrease' && Number(req.body.quantity) > product.quantity) {
    throw new ApiError(400, 'Adjustment cannot reduce stock below zero');
  }

  const { transaction } = await applyStockMovement({
    productId: req.body.productId,
    type: 'ADJUSTMENT',
    quantity: req.body.quantity,
    direction: req.body.direction,
    note: req.body.note,
    reference: req.body.reference,
    performedBy: req.user._id,
    metadata: { source: 'manual_adjustment' }
  });

  res.status(201).json({
    success: true,
    message: 'Stock adjustment recorded successfully',
    data: serializeTransaction(transaction)
  });
});

export const listTransactions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.productId) {
    filter.product = req.query.productId;
  }
  if (req.query.type) {
    filter.type = req.query.type;
  }
  if (req.query.startDate || req.query.endDate) {
    filter.createdAt = {};
    if (req.query.startDate) filter.createdAt.$gte = new Date(req.query.startDate);
    if (req.query.endDate) filter.createdAt.$lte = new Date(req.query.endDate);
  }

  const { items, pagination } = await paginateQuery({
    model: StockTransaction,
    filter,
    query: req.query,
    sort: '-createdAt',
    populate: ['product', 'performedBy']
  });

  res.json({
    success: true,
    data: items.map(serializeTransaction),
    pagination
  });
});

