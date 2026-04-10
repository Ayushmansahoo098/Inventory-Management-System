import { useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import PageHeader from './PageHeader.jsx';
import FormField from './FormField.jsx';
import Table from './Table.jsx';
import LoadingState from './LoadingState.jsx';
import StatusPill from './StatusPill.jsx';
import { currency, dateTime, humanize } from '../utils/format.js';

export default function StockMovementPage({
  title,
  subtitle,
  endpoint,
  historyType,
  submitLabel,
  noteLabel = 'Note',
  mode = 'increase',
  showDirection = false,
  accent = 'cyan'
}) {
  const { success, error: toastError } = useToast();
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    quantity: '',
    reference: '',
    note: '',
    direction: mode
  });
  const [errors, setErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsResponse, transactionsResponse] = await Promise.all([
        apiClient.get('/products', { params: { page: 1, limit: 200 } }),
        apiClient.get('/stock/transactions', {
          params: historyType ? { type: historyType, limit: 12 } : { limit: 12 }
        })
      ]);

      setProducts(productsResponse.data.data || []);
      setTransactions(transactionsResponse.data.data || []);
    } catch (error) {
      toastError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, historyType]);

  const resetWorkspace = async () => {
    setForm({
      productId: '',
      quantity: '',
      reference: '',
      note: '',
      direction: mode
    });
    setErrors({});
    await loadData();
  };

  const selectedProduct = products.find((product) => product._id === form.productId);

  const productOptions = products.map((product) => ({
    value: product._id,
    label: `${product.name} · ${product.quantity} available`
  }));

  const validate = () => {
    const nextErrors = {};
    if (!form.productId) nextErrors.productId = 'Please choose a product';
    if (!form.quantity || Number(form.quantity) <= 0) nextErrors.quantity = 'Quantity must be greater than zero';
    if (showDirection && !form.direction) nextErrors.direction = 'Choose a direction';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await apiClient.post(endpoint, {
        productId: form.productId,
        quantity: Number(form.quantity),
        reference: form.reference,
        note: form.note,
        direction: showDirection ? form.direction : mode
      });
      success(`${historyType ? humanize(historyType) : submitLabel} recorded successfully`);
      setForm({
        productId: '',
        quantity: '',
        reference: '',
        note: '',
        direction: mode
      });
      setErrors({});
      await loadData();
    } catch (error) {
      toastError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: 'Date',
      render: (row) => dateTime(row.createdAt)
    },
    {
      header: 'Product',
      render: (row) => (
        <div className="stack stack--tight">
          <strong>{row.product?.name || 'Unknown'}</strong>
          <small>{row.product?.sku || '—'}</small>
        </div>
      )
    },
    {
      header: 'Type',
      render: (row) => <StatusPill value={row.type} />
    },
    {
      header: 'Qty',
      render: (row) => row.quantity
    },
    {
      header: 'Delta',
      render: (row) => <span className={row.delta >= 0 ? 'positive' : 'negative'}>{row.delta >= 0 ? `+${row.delta}` : row.delta}</span>
    },
    {
      header: 'Resulting',
      render: (row) => row.resultingQuantity
    },
    {
      header: 'Performed By',
      render: (row) => row.performedBy?.name || '—'
    }
  ];

  return (
    <section className="page">
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <div className={`mini-chip mini-chip--${accent}`}>
            {historyType ? `History: ${humanize(historyType)}` : 'Live stock movement'}
          </div>
        }
      />

      {loading ? (
        <LoadingState label="Loading stock workspace..." />
      ) : (
        <>
          <div className="grid grid--two">
            <div className="card card--surface">
              <div className="section-head">
                <h3>{submitLabel}</h3>
                <p>Move inventory in a way that keeps the audit trail clean.</p>
              </div>

              <form className="form-grid" onSubmit={handleSubmit}>
                <FormField
                  label="Product"
                  name="productId"
                  type="select"
                  placeholder="Choose a product"
                  value={form.productId}
                  onChange={(event) => setForm((current) => ({ ...current, productId: event.target.value }))}
                  options={productOptions}
                  error={errors.productId}
                />

                <FormField
                  label="Quantity"
                  name="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
                  error={errors.quantity}
                  helperText="Enter the exact count you want to move."
                />

                {showDirection && (
                  <FormField
                    label="Direction"
                    name="direction"
                    type="select"
                    value={form.direction}
                    onChange={(event) => setForm((current) => ({ ...current, direction: event.target.value }))}
                    options={[
                      { value: 'increase', label: 'Increase stock' },
                      { value: 'decrease', label: 'Decrease stock' }
                    ]}
                    error={errors.direction}
                  />
                )}

                <FormField
                  label="Reference"
                  name="reference"
                  value={form.reference}
                  onChange={(event) => setForm((current) => ({ ...current, reference: event.target.value }))}
                  placeholder="PO-123, invoice, or batch note"
                />

                <FormField
                  label={noteLabel}
                  name="note"
                  type="textarea"
                  rows={4}
                  value={form.note}
                  onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
                  placeholder="Why is this movement happening?"
                />

                <div className="modal__footer">
                  <button type="button" className="btn btn--ghost" onClick={resetWorkspace}>
                    Reset / Refresh
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving...' : submitLabel}
                  </button>
                </div>
              </form>
            </div>

            <div className="card card--surface">
              <div className="section-head">
                <h3>Current selection</h3>
                <p>Quick snapshot of the product you are moving.</p>
              </div>

              {selectedProduct ? (
                <div className="stock-preview">
                  <div className="stock-preview__hero">
                    <strong>{selectedProduct.name}</strong>
                    <StatusPill value={selectedProduct.inventoryStatus} />
                  </div>
                  <div className="stock-preview__metrics">
                    <div>
                      <span>Available</span>
                      <strong>{selectedProduct.quantity}</strong>
                    </div>
                    <div>
                      <span>Stock value</span>
                      <strong>{currency(selectedProduct.stockValue)}</strong>
                    </div>
                    <div>
                      <span>Reorder level</span>
                      <strong>{selectedProduct.reorderLevel}</strong>
                    </div>
                    <div>
                      <span>Unit price</span>
                      <strong>{currency(selectedProduct.sellingPrice)}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="stock-preview stock-preview--empty">
                  <p>Select a product to see live metrics here.</p>
                </div>
              )}
            </div>
          </div>

          <div className="card card--surface">
            <div className="section-head">
              <h3>Recent movements</h3>
              <p>{historyType ? `Showing the latest ${historyType.toLowerCase().replace('_', ' ')} records.` : 'Showing the latest activity.'}</p>
            </div>
            <Table
              columns={columns}
              rows={transactions}
              loading={false}
              canView={false}
              canEdit={false}
              canDelete={false}
              emptyTitle="No movement yet"
              emptyMessage="Stock transactions will appear here once you submit one."
            />
          </div>
        </>
      )}
    </section>
  );
}
