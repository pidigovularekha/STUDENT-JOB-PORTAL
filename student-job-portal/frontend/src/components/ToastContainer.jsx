import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

export default function ToastContainer() {
  const { toasts } = useAuth();

  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
        >
          {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
