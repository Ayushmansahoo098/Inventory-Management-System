export default function Modal({ open, title, subtitle, children, onClose, size = 'md' }) {
  if (!open) return null;

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <button type="button" className="modal__backdrop" onClick={onClose} aria-label="Close dialog" />
      <div className={`modal__panel modal__panel--${size}`}>
        <div className="modal__header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

