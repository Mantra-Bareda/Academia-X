import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (arg1: string, arg2?: ToastType | string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((arg1: string, arg2?: string) => {
    let message = arg1;
    let type: ToastType = 'info';

    if (['success', 'error', 'warning', 'info'].includes(arg1) && arg2) {
      type = arg1 as ToastType;
      message = arg2;
    } else if (arg2 && ['success', 'error', 'warning', 'info'].includes(arg2)) {
      type = arg2 as ToastType;
      message = arg1;
    }

    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => {
          const typeStyles = {
            success: 'bg-[var(--color-surface-primary)] border-[#10B981]/50 text-[#10B981]',
            error: 'bg-[var(--color-surface-primary)] border-[#EF4444]/50 text-[#EF4444]',
            warning: 'bg-[var(--color-surface-primary)] border-[#F59E0B]/50 text-[#F59E0B]',
            info: 'bg-[var(--color-surface-primary)] border-[#3B82F6]/50 text-[#3B82F6]',
          }[toast.type] || 'bg-[var(--color-surface-primary)] border-[#3B82F6]/50 text-[#3B82F6]';

          const IconComponent = {
            success: CheckCircle2,
            error: AlertCircle,
            warning: AlertTriangle,
            info: Info,
          }[toast.type] || Info;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto p-3.5 rounded-xl border shadow-xl flex items-start space-x-3 text-xs font-mono transition-all duration-200 animate-slide-in ${typeStyles}`}
            >
              <IconComponent className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1 text-[var(--color-text-primary)] font-sans text-xs leading-relaxed">
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
