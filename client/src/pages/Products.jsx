import { useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import ResourcePage from '../components/ResourcePage.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { currency } from '../utils/format.js';

export default function Products() {
  const { user, isAdmin, isManager } = useAuth();
  const { error: toastError } = useToast();
  const [options, setOptions] = useState({ categories: [], suppliers: [] });
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const loadOptions = async () => {
      setLoadingOptions(true);
      try {
        const response = await apiClient.get('/products/options');
        const data = response.data.data || {};
        setOptions({
          categories: (data.categories || []).map((category) => ({ value: category._id, label: category.name })),
          suppliers: (data.suppliers || []).map((supplier) => ({ value: supplier._id, label: supplier.name }))
        });
      } catch (error) {
        toastError(getApiErrorMessage(error));
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, [toastError]);

  if (loadingOptions) {
    return <LoadingState label="Loading product options..." />;
  }

  const canManage = isAdmin || isManager;

  const fields = [
    { name: 'name', label: 'Name', required: true, placeholder: 'Wireless Mouse' },
    { name: 'sku', label: 'SKU', required: true, placeholder: 'ELEC-MSE-1002' },
    {
      name: 'categoryId',
      label: 'Category',
      type: 'select',
      required: true,
      options: options.categories,
      placeholder: 'Choose a category'
    },
    {
      name: 'supplierId',
      label: 'Supplier',
      type: 'select',
      options: options.suppliers,
      placeholder: 'Optional supplier'
    },
    { name: 'quantity', label: 'Quantity', type: 'number', required: true, helperText: 'Current on-hand units.' },
    { name: 'costPrice', label: 'Cost Price', type: 'number', required: true },
    { name: 'sellingPrice', label: 'Selling Price', type: 'number', required: true },
    { name: 'reorderLevel', label: 'Reorder Level', type: 'number', required: true },
    { name: 'unit', label: 'Unit', placeholder: 'pcs' },
    { name: 'image', label: 'Image URL', placeholder: 'https://...' },
    { name: 'status', label: 'Status', type: 'select', options: [{ value: 'Active', label: 'Active' }, { value: 'Discontinued', label: 'Discontinued' }] },
    { name: 'description', label: 'Description', type: 'textarea', rows: 5, placeholder: 'Describe the product...' }
  ];

  const columns = [
    {
      header: 'Product',
      render: (row) => (
        <div className="product-cell">
          <div className="product-cell__image" style={{ backgroundImage: row.image ? `url(${row.image})` : 'none' }}>
            {!row.image && (row.name?.[0] || 'P')}
          </div>
          <div className="stack stack--tight">
            <strong>{row.name}</strong>
            <small>{row.sku}</small>
          </div>
        </div>
      )
    },
    { header: 'Category', render: (row) => row.category?.name || '—' },
    { header: 'Supplier', render: (row) => row.supplier?.name || '—' },
    { header: 'Qty', render: (row) => row.quantity },
    { header: 'Value', render: (row) => currency(row.stockValue) },
    { header: 'Availability', render: (row) => <StatusPill value={row.inventoryStatus} /> },
    { header: 'Status', render: (row) => <StatusPill value={row.status} /> }
  ];

  const mapItemToForm = (item) => ({
    name: item.name || '',
    sku: item.sku || '',
    categoryId: item.category?._id || item.category || '',
    supplierId: item.supplier?._id || item.supplier || '',
    quantity: item.quantity ?? '',
    costPrice: item.costPrice ?? '',
    sellingPrice: item.sellingPrice ?? '',
    reorderLevel: item.reorderLevel ?? '',
    unit: item.unit || '',
    image: item.image || '',
    status: item.status || 'Active',
    description: item.description || ''
  });

  const mapFormToPayload = (payload) => ({
    ...payload,
    supplierId: payload.supplierId || null
  });

  return (
    <ResourcePage
      title="Products"
      subtitle={`Maintain the catalogue. Logged in as ${user?.role}.`}
      endpoint="/products"
      itemLabel="product"
      fields={fields}
      columns={columns}
      filters={[
        { name: 'categoryId', label: 'Category', type: 'select', options: options.categories, placeholder: 'All categories' },
        { name: 'supplierId', label: 'Supplier', type: 'select', options: options.suppliers, placeholder: 'All suppliers' },
        { name: 'status', label: 'Status', type: 'select', options: [{ value: 'Active', label: 'Active' }, { value: 'Discontinued', label: 'Discontinued' }], placeholder: 'All statuses' }
      ]}
      canCreate={canManage}
      canEdit={canManage}
      canDelete={canManage}
      mapItemToForm={mapItemToForm}
      mapFormToPayload={mapFormToPayload}
      searchPlaceholder="Search name, SKU, or description"
      emptyTitle="No products found"
      emptyMessage="Add products to start tracking inventory like a pro."
    />
  );
}
