import mongoose from 'mongoose';

const stockTransactionSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: {
      type: String,
      enum: ['STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT'],
      required: true
    },
    quantity: { type: Number, required: true, min: 0 },
    direction: {
      type: String,
      enum: ['increase', 'decrease', null],
      default: null
    },
    delta: { type: Number, required: true },
    previousQuantity: { type: Number, required: true },
    resultingQuantity: { type: Number, required: true },
    note: { type: String, default: '' },
    reference: { type: String, default: '' },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('StockTransaction', stockTransactionSchema);

