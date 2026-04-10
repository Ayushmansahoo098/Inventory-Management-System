export default function StatCard({ label, value, note, accent = 'cyan', trend, icon = '•' }) {
  return (
    <div className={`stat-card stat-card--${accent}`}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        {note && <span className="stat-card__note">{note}</span>}
        {trend && <span className="stat-card__trend">{trend}</span>}
      </div>
    </div>
  );
}

