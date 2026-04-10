export const getInventoryStatus = (product) => {
  if (!product) return 'Unknown';
  if (product.status === 'Discontinued') return 'Discontinued';
  if (product.quantity <= 0) return 'Out of Stock';
  if (product.quantity <= product.reorderLevel) return 'Low Stock';
  return 'In Stock';
};

export const getStockValue = (product) =>
  Number(((Number(product.quantity) || 0) * (Number(product.costPrice) || 0)).toFixed(2));

export const normalizeStockMovement = ({ type, quantity, direction = 'increase' }) => {
  if (type === 'STOCK_IN') return Math.abs(Number(quantity) || 0);
  if (type === 'STOCK_OUT') return -Math.abs(Number(quantity) || 0);
  return direction === 'decrease' ? -Math.abs(Number(quantity) || 0) : Math.abs(Number(quantity) || 0);
};

export const serializeProduct = (product) => {
  const data = product.toObject({ virtuals: true });
  data.inventoryStatus = getInventoryStatus(data);
  data.stockValue = getStockValue(data);
  return data;
};

export const serializeTransaction = (transaction) => {
  const data = transaction.toObject({ virtuals: true });
  if (data.delta === undefined || data.delta === null) {
    data.delta = normalizeStockMovement(data);
  }
  return data;
};

