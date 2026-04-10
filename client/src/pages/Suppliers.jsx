import { useAuth } from '../context/AuthContext.jsx';
import ResourcePage from '../components/ResourcePage.jsx';
import StatusPill from '../components/StatusPill.jsx';

export default function Suppliers() {
  const { isAdmin, isManager } = useAuth();
  const canManage = isAdmin || isManager;

  return (
    <ResourcePage
      title="Suppliers"
      subtitle="Track vendor details and supplier availability."
      endpoint="/suppliers"
      itemLabel="supplier"
      fields={[
        { name: 'name', label: 'Name', required: true, placeholder: 'Northwind Supplies' },
        { name: 'contactPerson', label: 'Contact Person', placeholder: 'Jane Doe' },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'sales@supplier.com' },
        { name: 'phone', label: 'Phone', placeholder: '+91 99999 88888' },
        { name: 'address', label: 'Address', type: 'textarea', rows: 4, placeholder: 'Office address' },
        { name: 'notes', label: 'Notes', type: 'textarea', rows: 4, placeholder: 'Delivery or payment notes' }
      ]}
      columns={[
        { header: 'Supplier', render: (row) => row.name },
        { header: 'Contact', render: (row) => row.contactPerson || '—' },
        { header: 'Email', render: (row) => row.email || '—' },
        { header: 'Phone', render: (row) => row.phone || '—' },
        { header: 'Status', render: (row) => <StatusPill value={row.isActive ? 'Active' : 'Inactive'} /> }
      ]}
      canCreate={canManage}
      canEdit={canManage}
      canDelete={canManage}
      mapItemToForm={(item) => ({
        name: item.name || '',
        contactPerson: item.contactPerson || '',
        email: item.email || '',
        phone: item.phone || '',
        address: item.address || '',
        notes: item.notes || ''
      })}
      searchPlaceholder="Search suppliers"
      emptyTitle="No suppliers yet"
      emptyMessage="Add suppliers so your product data has a real source."
    />
  );
}

