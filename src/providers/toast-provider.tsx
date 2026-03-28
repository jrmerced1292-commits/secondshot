'use client';

import { createContext, useCallback, useState } from 'react';
import { ToastContainer, type ToastType } from '@/components/ui/toast';
import { generateId } from '@/lib/utils';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (type: ToastType, message: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((type: ToastType, message: string) => {
    setToasts((prev) => [...prev, { id: generateId(), type, message }]);
  }, []);

  const value: ToastContextValue = {
    toast,
    success: (msg) => toast('success', msg),
    error: (msg) => toast('error', msg),
    info: (msg) => toast('info', msg),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
