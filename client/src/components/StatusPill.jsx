import { humanize } from '../utils/format.js';

const classMap = {
  Active: 'pill--green',
  Inactive: 'pill--muted',
  Discontinued: 'pill--slate',
  'In Stock': 'pill--green',
  'Low Stock': 'pill--amber',
  'Out of Stock': 'pill--red',
  Admin: 'pill--blue',
  Manager: 'pill--violet',
  Staff: 'pill--muted',
  STOCK_IN: 'pill--green',
  STOCK_OUT: 'pill--red',
  ADJUSTMENT: 'pill--amber'
};

export default function StatusPill({ value }) {
  const label = value === null || value === undefined || value === '' ? 'Unknown' : value;
  const cssClass = classMap[label] || 'pill--muted';

  return <span className={`pill ${cssClass}`}>{humanize(String(label))}</span>;
}
