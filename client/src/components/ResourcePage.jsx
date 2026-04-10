import { useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import PageHeader from './PageHeader.jsx';
import FormField from './FormField.jsx';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Table from './Table.jsx';
import LoadingState from './LoadingState.jsx';
import { capitalize } from '../utils/format.js';

const castValue = (field, value) => {
  if (field.cast) {
    return field.cast(value);
  }

  if (field.dataType === 'number' || field.type === 'number' || field.type === 'currency') {
    return value === '' || value === null || value === undefined ? '' : Number(value);
  }

  if (field.dataType === 'boolean') {
    return value === true || value === 'true';
  }

  return value;
};

const buildFormState = (fields, initialValues = {}) =>
  fields.reduce((acc, field) => {
    acc[field.name] = initialValues[field.name] ?? field.defaultValue ?? '';
    return acc;
  }, {});

export default function ResourcePage({
  title,
  subtitle,
  endpoint,
  itemLabel = 'item',
  fields = [],
  columns = [],
  filters = [],
  initialValues = {},
  pageSize = 8,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canView = true,
  searchPlaceholder = 'Search...',
  emptyTitle = `No ${itemLabel}s yet`,
  emptyMessage = `Create your first ${itemLabel} to get started.`,
  mapItemToForm,
  mapFormToPayload,
  onRowLoaded
}) {
  const { success, error: toastError, warning, info } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [filterValues, setFilterValues] = useState(() =>
    filters.reduce((acc, filter) => {
      acc[filter.name] = filter.defaultValue ?? '';
      return acc;
    }, {})
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingItem, setEditingItem] = useState(null);
  const [formValues, setFormValues] = useState(() => buildFormState(fields, initialValues));
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);

  const resetForm = (item = null, mode = 'create') => {
    const nextValues = item
      ? mapItemToForm?.(item) || buildFormState(fields, item)
      : buildFormState(fields, initialValues);
    setEditingItem(item);
    setFormValues(nextValues);
    setFormErrors({});
    setModalMode(mode);
    setModalOpen(true);
  };

  const loadItems = async () => {
    setLoading(true);
    try {
      const params = { page, limit: pageSize };
      if (search.trim()) params.search = search.trim();
      filters.forEach((filter) => {
        const value = filterValues[filter.name];
        if (value !== '' && value !== null && value !== undefined) {
          params[filter.name] = castValue(filter, value);
        }
      });

      const response = await apiClient.get(endpoint, { params });
      const data = response.data?.data || [];
      const pageData = response.data?.pagination || {};

      setItems(data);
      setPagination((current) => ({ ...current, ...pageData }));
      onRowLoaded?.(data, pageData);
    } catch (err) {
      toastError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, endpoint, search, JSON.stringify(filterValues)]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormValues((current) => ({
      ...current,
      [name]: value
    }));
  };

  const validate = () => {
    const nextErrors = {};

    fields.forEach((field) => {
      if (field.required && (formValues[field.name] === '' || formValues[field.name] === null || formValues[field.name] === undefined)) {
        nextErrors[field.name] = `${field.label || capitalize(field.name)} is required`;
      }
    });

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setModalMode('create');
    setFormErrors({});
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (modalMode === 'view') {
      closeModal();
      return;
    }
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = fields.reduce((acc, field) => {
        acc[field.name] = castValue(field, formValues[field.name]);
        return acc;
      }, {});
      const finalPayload = mapFormToPayload ? mapFormToPayload(payload, editingItem) : payload;

      if (modalMode === 'create') {
        await apiClient.post(endpoint, finalPayload);
        success(`${capitalize(itemLabel)} created successfully`);
      } else {
        await apiClient.put(`${endpoint}/${editingItem._id}`, finalPayload);
        success(`${capitalize(itemLabel)} updated successfully`);
      }

      closeModal();
      await loadItems();
    } catch (err) {
      toastError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await apiClient.delete(`${endpoint}/${deletingItem._id}`);
      success(`${capitalize(itemLabel)} deleted successfully`);
      setDeletingItem(null);
      await loadItems();
    } catch (err) {
      toastError(getApiErrorMessage(err));
    }
  };

  const renderField = (field) => (
    <FormField
      key={field.name}
      label={field.label}
      name={field.name}
      value={formValues[field.name] ?? ''}
      onChange={handleFormChange}
      type={field.type || 'text'}
      placeholder={field.placeholder}
      options={field.options || []}
      error={formErrors[field.name]}
      disabled={modalMode === 'view' || field.disabled}
      rows={field.rows}
      helperText={field.helperText}
    />
  );

  const actions = (
    <>
      {filters.map((filter) => (
        <FormField
          key={filter.name}
          label={filter.label}
          name={filter.name}
          value={filterValues[filter.name] ?? ''}
          onChange={(event) => {
            const { name, value } = event.target;
            setPage(1);
            setFilterValues((current) => ({ ...current, [name]: value }));
          }}
          type={filter.type || 'select'}
          placeholder={filter.placeholder || 'All'}
          options={filter.options || []}
        />
      ))}
      {canCreate && (
        <button type="button" className="btn btn--primary" onClick={() => resetForm(null, 'create')}>
          New {capitalize(itemLabel)}
        </button>
      )}
    </>
  );

  return (
    <section className="page">
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={actions}
      />

      <div className="toolbar">
        <label className="search-box">
          <span>Search</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder={searchPlaceholder}
            className="field__input"
          />
        </label>
        <button type="button" className="btn btn--ghost" onClick={loadItems}>
          Refresh
        </button>
      </div>

      <div className="card card--surface">
        {loading ? (
          <LoadingState label={`Loading ${itemLabel}s...`} />
        ) : (
          <Table
            columns={columns}
            rows={items}
            emptyTitle={emptyTitle}
            emptyMessage={emptyMessage}
            onView={canView ? (item) => resetForm(item, 'view') : undefined}
            onEdit={canEdit ? (item) => resetForm(item, 'edit') : undefined}
            onDelete={canDelete ? (item) => setDeletingItem(item) : undefined}
            canView={canView}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        )}
      </div>

      <div className="pagination">
        <span>
          Page {pagination.page} of {pagination.totalPages} · {pagination.total} records
        </span>
        <div className="pagination__controls">
          <button type="button" className="btn btn--ghost" onClick={() => setPage((current) => Math.max(current - 1, 1))} disabled={page <= 1}>
            Previous
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setPage((current) => Math.min(current + 1, pagination.totalPages))}
            disabled={page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={`${modalMode === 'create' ? 'Create' : modalMode === 'edit' ? 'Edit' : 'View'} ${capitalize(itemLabel)}`}
        subtitle={modalMode === 'view' ? 'Read-only view' : 'Fill in the details below'}
        size="lg"
      >
        <form className="form-grid" onSubmit={submitForm}>
          {fields.map(renderField)}
          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={closeModal}>
              {modalMode === 'view' ? 'Close' : 'Cancel'}
            </button>
            {modalMode !== 'view' && (
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving...' : modalMode === 'create' ? `Create ${capitalize(itemLabel)}` : `Update ${capitalize(itemLabel)}`}
              </button>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title={`Delete ${capitalize(itemLabel)}?`}
        message={`This will deactivate the selected ${itemLabel}. You can reverse it later from the database if needed.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onClose={() => setDeletingItem(null)}
      />
    </section>
  );
}

