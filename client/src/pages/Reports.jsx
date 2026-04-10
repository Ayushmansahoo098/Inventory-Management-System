import { useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusPill from '../components/StatusPill.jsx';
import Table from '../components/Table.jsx';
import { currency, dateTime, humanize } from '../utils/format.js';

const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
};

export default function Reports() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const canExport = ['Admin', 'Manager'].includes(user?.role);
  const [summary, setSummary] = useState(null);
  const [inventoryRows, setInventoryRows] = useState([]);
  const [movementRows, setMovementRows] = useState([]);
  const [auditRows, setAuditRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const [summaryResponse, inventoryResponse, movementResponse, auditResponse] = await Promise.all([
        apiClient.get('/reports/summary'),
        apiClient.get('/reports/inventory'),
        apiClient.get('/reports/movements'),
        user?.role === 'Admin' ? apiClient.get('/audit-logs', { params: { limit: 10 } }).catch(() => null) : Promise.resolve(null)
      ]);

      setSummary(summaryResponse.data.data);
      setInventoryRows(inventoryResponse.data.data || []);
      setMovementRows(movementResponse.data.data || []);
      setAuditRows(auditResponse?.data?.data || []);
    } catch (error) {
      toastError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const exportReport = async (type) => {
    try {
      const response = await apiClient.get('/reports/export', {
        params: { type },
        responseType: 'blob'
      });
      downloadBlob(response.data, type === 'movements' ? 'inventory-movements.csv' : 'inventory-report.csv');
      success(`Exported ${type} report`);
    } catch (error) {
      toastError(getApiErrorMessage(error));
    }
  };

  if (loading) {
    return <LoadingState label="Compiling reports..." />;
  }

  const dashboard = summary?.dashboard || {};
  const inventoryTotals = summary?.inventoryTotals || {};
  const movementTotals = summary?.movementTotals || {};

  const inventoryColumns = [
    { header: 'Product', render: (row) => row.name },
    { header: 'Category', render: (row) => row.categoryName || '—' },
    { header: 'Supplier', render: (row) => row.supplierName || '—' },
    { header: 'Qty', render: (row) => row.quantity },
    { header: 'Value', render: (row) => currency(row.stockValue) },
    { header: 'Availability', render: (row) => <StatusPill value={row.availabilityStatus} /> },
    { header: 'Status', render: (row) => <StatusPill value={row.status} /> }
  ];

  const movementColumns = [
    { header: 'Date', render: (row) => dateTime(row.createdAt) },
    { header: 'Product', render: (row) => row.product?.name || '—' },
    { header: 'Type', render: (row) => <StatusPill value={row.type} /> },
    { header: 'Qty', render: (row) => row.quantity },
    { header: 'Delta', render: (row) => row.delta },
    { header: 'Resulting', render: (row) => row.resultingQuantity },
    { header: 'By', render: (row) => row.performedBy?.name || '—' }
  ];

  const auditColumns = [
    { header: 'Action', render: (row) => humanize(row.action) },
    { header: 'Entity', render: (row) => row.entityType },
    { header: 'Actor', render: (row) => row.actor?.name || 'System' },
    { header: 'Time', render: (row) => dateTime(row.createdAt) }
  ];

  return (
    <section className="page">
      <PageHeader
        title="Reports"
        subtitle="Summaries, exports, and audit history in one clean view."
        actions={
          canExport ? (
            <div className="page-actions">
              <button type="button" className="btn btn--ghost" onClick={() => exportReport('inventory')}>
                Export inventory CSV
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => exportReport('movements')}>
                Export movements CSV
              </button>
            </div>
          ) : null
        }
      />

      <div className="stat-grid">
        <StatCard label="Products" value={inventoryTotals.productCount || 0} note="Rows in inventory report" accent="cyan" icon="PR" />
        <StatCard label="Inventory value" value={currency(inventoryTotals.totalValue || 0)} note="Valuation across all products" accent="green" icon="SV" />
        <StatCard label="Movement count" value={movementTotals.movementCount || 0} note="Recorded stock events" accent="amber" icon="MV" />
        <StatCard label="Audit entries" value={dashboard.recentAuditLogs?.length || 0} note="Latest critical actions" accent="blue" icon="AU" />
      </div>

      <div className="grid grid--two">
        <div className="card card--surface">
          <div className="section-head section-head--between">
            <div>
              <h3>Inventory report</h3>
              <p>Current product positions, stock value, and availability status.</p>
            </div>
            {canExport && (
              <button type="button" className="btn btn--ghost" onClick={() => exportReport('inventory')}>
                Download
              </button>
            )}
          </div>
          <Table
            columns={inventoryColumns}
            rows={inventoryRows}
            canView={false}
            canEdit={false}
            canDelete={false}
            emptyTitle="No inventory rows"
            emptyMessage="Inventory report data will appear here."
          />
        </div>

        <div className="card card--surface">
          <div className="section-head section-head--between">
            <div>
              <h3>Movement report</h3>
              <p>All stock-in, stock-out, and adjustment movements.</p>
            </div>
            {canExport && (
              <button type="button" className="btn btn--ghost" onClick={() => exportReport('movements')}>
                Download
              </button>
            )}
          </div>
          <Table
            columns={movementColumns}
            rows={movementRows}
            canView={false}
            canEdit={false}
            canDelete={false}
            emptyTitle="No movement rows"
            emptyMessage="Stock movements will appear here after they are recorded."
          />
        </div>
      </div>

      {user?.role === 'Admin' && (
        <div className="card card--surface">
          <div className="section-head">
            <h3>Audit log</h3>
            <p>Recent administrative events across the application.</p>
          </div>
          <Table
            columns={auditColumns}
            rows={auditRows}
            canView={false}
            canEdit={false}
            canDelete={false}
            emptyTitle="No audit logs"
            emptyMessage="Audit events will appear here as users interact with the system."
          />
        </div>
      )}
    </section>
  );
}
