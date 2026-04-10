import { createContext, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const ToastViewport = ({ toasts, onDismiss }) => (
  <div className="toast-stack" aria-live="polite" aria-atomic="true">
    {toasts.map((toast) => (
      <div key={toast.id} className={`toast toast--${toast.type}`}>
        <div className="toast__content">
          <strong>{toast.title}</strong>
          <span>{toast.message}</span>
        </div>
        <button type="button" className="toast__close" onClick={() => onDismiss(toast.id)}>
          ×
        </button>
      </div>
    ))}
  </div>
);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  };

  const pushToast = ({ title = 'Notice', message, type = 'success', duration = 3600 }) => {
    const id = createId();
    setToasts((current) => [...current, { id, title, message, type }]);
    const timer = setTimeout(() => dismiss(id), duration);
    timers.current.set(id, timer);
    return id;
  };

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    []
  );

  return (
    <ToastContext.Provider
      value={{
        pushToast,
        dismiss,
        success: (message, title = 'Success') => pushToast({ message, title, type: 'success' }),
        error: (message, title = 'Error') => pushToast({ message, title, type: 'error' }),
        info: (message, title = 'Info') => pushToast({ message, title, type: 'info' }),
        warning: (message, title = 'Heads up') => pushToast({ message, title, type: 'warning' })
      }}
    >
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

