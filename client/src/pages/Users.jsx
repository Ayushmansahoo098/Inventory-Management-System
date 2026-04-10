import { useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import Table from '../components/Table.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { dateTime } from '../utils/format.js';

const blankForm = {
  name: '',
  email: '',
  password: '',
  role: 'Staff',
  isActive: 'true'
};

export default function Users() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [errors, setErrors] = useState({});

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/users', {
        params: {
          page,
          limit: 8,
          search: search.trim() || undefined,
          role: roleFilter || undefined,
          isActive: statusFilter || undefined
        }
      });
      setUsers(response.data.data || []);
      setPagination(response.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toastError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, search, roleFilter, statusFilter]);

  const openCreate = () => {
    setModalMode('create');
    setEditingUser(null);
    setForm(blankForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setModalMode('edit');
    setEditingUser(item);
    setForm({
      name: item.name || '',
      email: item.email || '',
      password: '',
      role: item.role || 'Staff',
      isActive: String(Boolean(item.isActive))
    });
    setErrors({});
    setModalOpen(true);
  };

  const openView = (item) => {
    setModalMode('view');
    setEditingUser(item);
    setForm({
      name: item.name || '',
      email: item.email || '',
      password: '',
      role: item.role || 'Staff',
      isActive: String(Boolean(item.isActive))
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    setModalMode('create');
    setErrors({});
  };

  const parseBoolean = (value) => value === true || value === 'true';

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    if (!form.role) nextErrors.role = 'Role is required';
    if (modalMode === 'create' && !form.password.trim()) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (modalMode === 'view') {
      closeModal();
      return;
    }
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        isActive: parseBoolean(form.isActive)
      };

      if (modalMode === 'create') {
        await apiClient.post('/users', {
          ...payload,
          password: form.password
        });
        success('User created successfully');
      } else {
        await apiClient.put(`/users/${editingUser._id}`, payload);
        success('User updated successfully');
      }

      closeModal();
      await loadUsers();
    } catch (error) {
      toastError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await apiClient.delete(`/users/${deleting._id}`);
      success('User deactivated successfully');
      setDeleting(null);
      await loadUsers();
    } catch (error) {
      toastError(getApiErrorMessage(error));
    }
  };

  const columns = [
    {
      header: 'User',
      render: (row) => (
        <div className="stack stack--tight">
          <strong>{row.name}</strong>
          <small>{row.email}</small>
        </div>
      )
    },
    { header: 'Role', render: (row) => <StatusPill value={row.role} /> },
    { header: 'Status', render: (row) => <StatusPill value={row.isActive ? 'Active' : 'Inactive'} /> },
    { header: 'Last login', render: (row) => (row.lastLoginAt ? dateTime(row.lastLoginAt) : 'Never') }
  ];

  return (
    <section className="page">
      <PageHeader
        title="User Management"
        subtitle={`Admin access only. Signed in as ${user?.name}.`}
        actions={
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            New User
          </button>
        }
      />

      <div className="toolbar toolbar--filters">
        <label className="search-box">
          <span>Search</span>
          <input className="field__input" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} placeholder="Search users" />
        </label>
        <FormField
          label="Role"
          name="roleFilter"
          type="select"
          value={roleFilter}
          placeholder="All roles"
          onChange={(e) => { setPage(1); setRoleFilter(e.target.value); }}
          options={[
            { value: 'Admin', label: 'Admin' },
            { value: 'Manager', label: 'Manager' },
            { value: 'Staff', label: 'Staff' }
          ]}
        />
        <FormField
          label="Status"
          name="statusFilter"
          type="select"
          value={statusFilter}
          placeholder="All statuses"
          onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}
          options={[
            { value: 'true', label: 'Active' },
            { value: 'false', label: 'Inactive' }
          ]}
        />
        <button type="button" className="btn btn--ghost" onClick={loadUsers}>
          Refresh
        </button>
      </div>

      <div className="card card--surface">
        {loading ? (
          <LoadingState label="Loading users..." />
        ) : (
          <Table
            columns={columns}
            rows={users}
            canView
            canEdit
            canDelete
            onView={openView}
            onEdit={openEdit}
            onDelete={(item) => setDeleting(item)}
            emptyTitle="No users found"
            emptyMessage="Add more users to build out role-based access."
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
          <button type="button" className="btn btn--ghost" onClick={() => setPage((current) => Math.min(current + 1, pagination.totalPages))} disabled={page >= pagination.totalPages}>
            Next
          </button>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={`${modalMode === 'create' ? 'Create' : modalMode === 'edit' ? 'Edit' : 'View'} User`}
        subtitle="Keep admin, manager, and staff roles aligned with the real workspace."
        size="lg"
      >
        <form className="form-grid" onSubmit={submit}>
          <FormField
            label="Full name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
            disabled={modalMode === 'view'}
            error={errors.name}
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
            disabled={modalMode === 'view'}
            error={errors.email}
          />
          {modalMode === 'create' && (
            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
              disabled={modalMode === 'view'}
              error={errors.password}
            />
          )}
          <FormField
            label="Role"
            name="role"
            type="select"
            value={form.role}
            onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
            options={[
              { value: 'Admin', label: 'Admin' },
              { value: 'Manager', label: 'Manager' },
              { value: 'Staff', label: 'Staff' }
            ]}
            disabled={modalMode === 'view'}
            error={errors.role}
          />
          <FormField
            label="Status"
            name="isActive"
            type="select"
            value={form.isActive}
            onChange={(e) => setForm((current) => ({ ...current, isActive: e.target.value }))}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' }
            ]}
            disabled={modalMode === 'view'}
          />
          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={closeModal}>
              {modalMode === 'view' ? 'Close' : 'Cancel'}
            </button>
            {modalMode !== 'view' && (
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving...' : modalMode === 'create' ? 'Create User' : 'Update User'}
              </button>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Deactivate user?"
        message="This will disable the account without deleting the audit history."
        confirmLabel="Deactivate"
        danger
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
