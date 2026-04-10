import Modal from './Modal.jsx';

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message = 'Are you sure?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onClose
}) {
  return (
    <Modal open={open} title={title} subtitle={message} onClose={onClose} size="sm">
      <div className="dialog-actions">
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          {cancelLabel}
        </button>
        <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

