import { useAuth } from '../context/AuthContext.jsx';
import ResourcePage from '../components/ResourcePage.jsx';
import StatusPill from '../components/StatusPill.jsx';

export default function Categories() {
  const { isAdmin, isManager } = useAuth();
  const canManage = isAdmin || isManager;

  return (
    <ResourcePage
      title="Categories"
      subtitle="Organize products into clear inventory groups."
      endpoint="/categories"
      itemLabel="category"
      fields={[
        { name: 'name', label: 'Name', required: true, placeholder: 'Office Supplies' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 4, placeholder: 'What does this category contain?' }
      ]}
      columns={[
        { header: 'Category', render: (row) => row.name },
        { header: 'Description', render: (row) => row.description || '—' },
        { header: 'Status', render: (row) => <StatusPill value={row.isActive ? 'Active' : 'Inactive'} /> }
      ]}
      canCreate={canManage}
      canEdit={canManage}
      canDelete={canManage}
      mapItemToForm={(item) => ({
        name: item.name || '',
        description: item.description || ''
      })}
      searchPlaceholder="Search categories"
      emptyTitle="No categories yet"
      emptyMessage="Create categories to make reporting and filtering easier."
    />
  );
}

