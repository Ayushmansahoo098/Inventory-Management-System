import Product from '../models/Product.js';
import StockTransaction from '../models/StockTransaction.js';
import { getInventoryStatus, getStockValue, serializeProduct, serializeTransaction } from '../utils/inventory.js';
import { toCsv } from '../utils/csv.js';

export const buildInventoryReport = async () => {
  const products = await Product.find({})
    .populate('category', 'name')
    .populate('supplier', 'name')
    .sort({ updatedAt: -1 });

  const rows = products.map((product) => {
    const serialized = serializeProduct(product);
    return {
      ...serialized,
      categoryName: serialized.category?.name || '',
      supplierName: serialized.supplier?.name || '',
      availabilityStatus: getInventoryStatus(serialized),
      stockValue: getStockValue(serialized)
    };
  });

  const totals = rows.reduce(
    (acc, row) => {
      acc.productCount += 1;
      acc.totalUnits += Number(row.quantity) || 0;
      acc.totalValue += Number(row.stockValue) || 0;
      if (row.availabilityStatus === 'Low Stock') acc.lowStockCount += 1;
      if (row.availabilityStatus === 'Out of Stock') acc.outOfStockCount += 1;
      return acc;
    },
    { productCount: 0, totalUnits: 0, totalValue: 0, lowStockCount: 0, outOfStockCount: 0 }
  );

  return { rows, totals };
};

export const buildMovementReport = async ({ query = {} } = {}) => {
  const filter = {};

  if (query.productId) {
    filter.product = query.productId;
  }

  if (query.type) {
    filter.type = query.type;
  }

  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
  }

  const transactions = await StockTransaction.find(filter)
    .populate('product', 'name sku')
    .populate('performedBy', 'name email role')
    .sort({ createdAt: -1 });

  const rows = transactions.map(serializeTransaction);

  return {
    rows,
    totals: {
      movementCount: rows.length,
      stockInCount: rows.filter((row) => row.type === 'STOCK_IN').length,
      stockOutCount: rows.filter((row) => row.type === 'STOCK_OUT').length,
      adjustmentCount: rows.filter((row) => row.type === 'ADJUSTMENT').length
    }
  };
};

export const buildInventoryCsv = (rows) =>
  toCsv(rows, [
    { key: 'name', label: 'Name' },
    { key: 'sku', label: 'SKU' },
    { key: 'categoryName', label: 'Category' },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'costPrice', label: 'Cost Price' },
    { key: 'sellingPrice', label: 'Selling Price' },
    { key: 'stockValue', label: 'Stock Value' },
    { key: 'availabilityStatus', label: 'Availability' },
    { key: 'status', label: 'Status' }
  ]);

export const buildMovementCsv = (rows) =>
  toCsv(rows, [
    {
      key: 'createdAt',
      label: 'Date',
      get: (row) => new Date(row.createdAt).toLocaleString()
    },
    {
      key: 'product',
      label: 'Product',
      get: (row) => row.product?.name || ''
    },
    {
      key: 'sku',
      label: 'SKU',
      get: (row) => row.product?.sku || ''
    },
    { key: 'type', label: 'Type' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'delta', label: 'Delta' },
    { key: 'resultingQuantity', label: 'Resulting Quantity' },
    { key: 'note', label: 'Note' },
    {
      key: 'performedBy',
      label: 'Performed By',
      get: (row) => row.performedBy?.name || ''
    }
  ]);

