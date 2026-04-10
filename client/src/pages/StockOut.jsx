import { useState } from 'react';
import StockMovementPage from '../components/StockMovementPage.jsx';

export default function StockOut() {
  const [mode, setMode] = useState('out');

  const config =
    mode === 'adjustment'
      ? {
          title: 'Stock Adjustment',
          subtitle: 'Correct inventory with a traceable adjustment entry.',
          endpoint: '/stock/adjust',
          historyType: 'ADJUSTMENT',
          submitLabel: 'Record adjustment',
          noteLabel: 'Adjustment note',
          mode: 'increase',
          showDirection: true,
          accent: 'amber'
        }
      : {
          title: 'Stock Out',
          subtitle: 'Remove stock for sales, damage, transfers, or samples.',
          endpoint: '/stock/out',
          historyType: 'STOCK_OUT',
          submitLabel: 'Record stock out',
          noteLabel: 'Outflow note',
          mode: 'decrease',
          showDirection: false,
          accent: 'red'
        };

  return (
    <div className="page-stack">
      <div className="segmented-control">
        <button type="button" className={mode === 'out' ? 'segmented-control__active' : ''} onClick={() => setMode('out')}>
          Stock out
        </button>
        <button
          type="button"
          className={mode === 'adjustment' ? 'segmented-control__active' : ''}
          onClick={() => setMode('adjustment')}
        >
          Adjustment
        </button>
      </div>

      <StockMovementPage key={mode} {...config} />
    </div>
  );
}
