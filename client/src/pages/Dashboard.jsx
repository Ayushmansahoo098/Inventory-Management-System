import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { capitalize, compactNumber, currency, dateTime, humanize } from '../utils/format.js';

const quickActions = [
  { label: 'Add stock', to: '/stock-in', className: 'btn--primary' },
  { label: 'Record outflow', to: '/stock-out', className: 'btn--ghost' },
  { label: 'Open reports', to: '/reports', className: 'btn--ghost' }
];

export default function Dashboard() {
  const { user } = useAuth();
  const { error: toastError } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/dashboard/overview');
      setData(response.data.data);
    } catch (err) {
      toastError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingState label="Assembling your dashboard..." />;
  }

  const summary = data?.summary || {};
  const movementByMonth = data?.movementByMonth || [];
  const maxBar = Math.max(
    ...movementByMonth.map((month) => month.stockIn + month.stockOut + month.adjustments),
    1
  );

  return (
    <section className="page">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'operator'}`}
        subtitle="Your live inventory command center is ready."
        actions={
          <div className="page-actions">
            {quickActions.map((action) => (
              <Link key={action.to} to={action.to} className={`btn ${action.className}`}>
                {action.label}
              </Link>
            ))}
          </div>
        }
      />

      <div className="stat-grid">
        <StatCard label="Products" value={compactNumber(summary.totalProducts)} note="Active catalogue" accent="cyan" icon="PR" />
        <StatCard label="Total units" value={compactNumber(summary.totalUnits)} note="Current on-hand quantity" accent="blue" icon="UN" />
        <StatCard label="Stock value" value={currency(summary.totalValue)} note="Cost price valuation" accent="green" icon="SV" />
        <StatCard label="Low stock" value={compactNumber(summary.lowStockCount)} note="Needs replenishment" accent="amber" icon="LS" />
        <StatCard label="Out of stock" value={compactNumber(summary.outOfStockCount)} note="Needs immediate attention" accent="red" icon="OS" />
      </div>

      <div className="grid grid--two">
        <div className="card card--surface">
          <div className="section-head">
            <h3>Movement rhythm</h3>
            <p>Monthly stock movements grouped across the last six months.</p>
          </div>

          <div className="chart">
            {movementByMonth.map((month) => {
              const total = month.stockIn + month.stockOut + month.adjustments;
              const barHeight = (total / maxBar) * 100;
              const inHeight = total ? (month.stockIn / total) * barHeight : 0;
              const outHeight = total ? (month.stockOut / total) * barHeight : 0;
              const adjustmentHeight = total ? (month.adjustments / total) * barHeight : 0;

              return (
                <div className="chart__column" key={month.label}>
                  <div className="chart__bar">
                    <span className="chart__segment chart__segment--in" style={{ height: `${inHeight}%` }} />
                    <span className="chart__segment chart__segment--out" style={{ height: `${outHeight}%` }} />
                    <span className="chart__segment chart__segment--adjust" style={{ height: `${adjustmentHeight}%` }} />
                  </div>
                  <span className="chart__label">{month.label}</span>
                </div>
              );
            })}
          </div>

          <div className="legend">
            <span><i className="legend__swatch legend__swatch--in" />Stock in</span>
            <span><i className="legend__swatch legend__swatch--out" />Stock out</span>
            <span><i className="legend__swatch legend__swatch--adjust" />Adjustments</span>
          </div>
        </div>

        <div className="card card--surface">
          <div className="section-head">
            <h3>Inventory alerts</h3>
            <p>Products that need your attention first.</p>
          </div>

          <div className="alert-list">
            {data?.lowStockProducts?.length ? (
              data.lowStockProducts.map((product) => (
                <div key={product._id} className="alert-item">
                  <div className="stack stack--tight">
                    <strong>{product.name}</strong>
                    <small>{product.sku}</small>
                  </div>
                  <StatusPill value={product.inventoryStatus} />
                </div>
              ))
            ) : (
              <p>No low-stock items right now. Nice work.</p>
            )}
          </div>

          <div className="section-head section-head--spaced">
            <h3>Out of stock</h3>
          </div>
          <div className="alert-list">
            {data?.outOfStockProducts?.length ? (
              data.outOfStockProducts.map((product) => (
                <div key={product._id} className="alert-item">
                  <div className="stack stack--tight">
                    <strong>{product.name}</strong>
                    <small>{product.sku}</small>
                  </div>
                  <StatusPill value={product.inventoryStatus} />
                </div>
              ))
            ) : (
              <p>No out-of-stock items at the moment.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid--two">
        <div className="card card--surface">
          <div className="section-head">
            <h3>Recent stock transactions</h3>
            <p>Track what changed and who changed it.</p>
          </div>
          <div className="activity-list">
            {data?.recentTransactions?.map((transaction) => (
              <div key={transaction._id} className="activity-item">
                <div className="activity-item__meta">
                  <strong>{transaction.product?.name || 'Unknown product'}</strong>
                  <small>{dateTime(transaction.createdAt)}</small>
                </div>
                <div className="activity-item__value">
                  <StatusPill value={transaction.type} />
                  <span className={transaction.delta >= 0 ? 'positive' : 'negative'}>
                    {transaction.delta >= 0 ? `+${transaction.delta}` : transaction.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card--surface">
          <div className="section-head">
            <h3>Audit pulse</h3>
            <p>Recent critical actions across the system.</p>
          </div>
          <div className="activity-list">
            {data?.recentAuditLogs?.map((log) => (
              <div key={log._id} className="activity-item">
                <div className="activity-item__meta">
                  <strong>{humanize(log.action)}</strong>
                  <small>{log.actor?.name || 'System'} · {dateTime(log.createdAt)}</small>
                </div>
                <span className="muted">{capitalize(log.entityType)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
