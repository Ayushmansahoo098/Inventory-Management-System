import Product from '../models/Product.js';
import StockTransaction from '../models/StockTransaction.js';
import AuditLog from '../models/AuditLog.js';
import { getInventoryStatus, getStockValue, serializeProduct, serializeTransaction } from '../utils/inventory.js';

const startOfMonth = (monthsAgo) => {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  date.setMonth(date.getMonth() - monthsAgo);
  return date;
};

export const buildDashboardOverview = async () => {
  const [products, transactions, auditLogs] = await Promise.all([
    Product.find({ isArchived: false })
      .populate('category', 'name')
      .populate('supplier', 'name')
      .sort({ updatedAt: -1 }),
    StockTransaction.find({})
      .populate('product', 'name sku')
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(8),
    AuditLog.find({})
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(8)
  ]);

  const lowStockProducts = products.filter((product) => {
    const status = getInventoryStatus(product);
    return status === 'Low Stock' || status === 'Out of Stock';
  });

  const outOfStockProducts = products.filter((product) => getInventoryStatus(product) === 'Out of Stock');

  const summary = products.reduce(
    (acc, product) => {
      acc.totalUnits += product.quantity;
      acc.totalValue += getStockValue(product);
      if (getInventoryStatus(product) === 'Low Stock') {
        acc.lowStockCount += 1;
      }
      if (getInventoryStatus(product) === 'Out of Stock') {
        acc.outOfStockCount += 1;
      }
      return acc;
    },
    {
      totalProducts: products.length,
      totalUnits: 0,
      totalValue: 0,
      lowStockCount: 0,
      outOfStockCount: 0
    }
  );

  const movementWindow = startOfMonth(5);
  const recentMovements = await StockTransaction.find({ createdAt: { $gte: movementWindow } }).sort({ createdAt: 1 });
  const monthlyMap = new Map();

  for (let monthIndex = 0; monthIndex < 6; monthIndex += 1) {
    const date = new Date();
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
    date.setMonth(date.getMonth() - (5 - monthIndex));
    const key = date.toISOString().slice(0, 7);
    monthlyMap.set(key, {
      label: date.toLocaleString('en-US', { month: 'short' }),
      stockIn: 0,
      stockOut: 0,
      adjustments: 0
    });
  }

  recentMovements.forEach((movement) => {
    const key = movement.createdAt.toISOString().slice(0, 7);
    const bucket = monthlyMap.get(key);
    if (!bucket) return;
    if (movement.type === 'STOCK_IN') bucket.stockIn += movement.quantity;
    if (movement.type === 'STOCK_OUT') bucket.stockOut += movement.quantity;
    if (movement.type === 'ADJUSTMENT') bucket.adjustments += Math.abs(movement.delta);
  });

  return {
    summary,
    lowStockProducts: lowStockProducts.slice(0, 6).map(serializeProduct),
    outOfStockProducts: outOfStockProducts.slice(0, 6).map(serializeProduct),
    recentTransactions: transactions.map(serializeTransaction),
    recentAuditLogs: auditLogs.map((log) => log.toObject({ virtuals: true })),
    movementByMonth: Array.from(monthlyMap.values())
  };
};

