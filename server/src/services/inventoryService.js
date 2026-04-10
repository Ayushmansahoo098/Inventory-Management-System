import ApiError from '../utils/ApiError.js';
import Product from '../models/Product.js';
import StockTransaction from '../models/StockTransaction.js';
import { createAuditLog } from './auditService.js';
import { normalizeStockMovement } from '../utils/inventory.js';

export const applyStockMovement = async ({
  productId,
  type,
  quantity,
  direction = 'increase',
  note = '',
  reference = '',
  performedBy,
  metadata = {}
}) => {
  const product = await Product.findById(productId);

  if (!product || product.isArchived) {
    throw new ApiError(404, 'Product not found');
  }

  if (product.status === 'Discontinued') {
    throw new ApiError(400, 'This product has been discontinued');
  }

  const movement = normalizeStockMovement({ type, quantity, direction });
  const previousQuantity = product.quantity;
  const resultingQuantity = previousQuantity + movement;

  if (resultingQuantity < 0) {
    throw new ApiError(400, 'Insufficient stock for this operation');
  }

  product.quantity = resultingQuantity;
  product.updatedBy = performedBy;
  await product.save();

  const transaction = await StockTransaction.create({
    product: product._id,
    type,
    quantity: Math.abs(Number(quantity)),
    direction: type === 'ADJUSTMENT' ? direction : null,
    delta: movement,
    previousQuantity,
    resultingQuantity,
    note,
    reference,
    performedBy
  });

  await createAuditLog({
    action: type,
    entityType: 'StockTransaction',
    entityId: transaction._id,
    actor: performedBy,
    message: `${type} recorded for ${product.name}`,
    beforeState: { quantity: previousQuantity },
    afterState: { quantity: resultingQuantity },
    metadata
  });

  return { product, transaction };
};

