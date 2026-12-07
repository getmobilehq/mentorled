'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { AnimatedIcon, Banner, Button, Dialog } from '@/components/mentorled';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType, duration?: number) => void;
  confirm: (message: string, onConfirm: () => void, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const TONE: Record<ToastType, 'success' | 'danger' | 'warning' | 'info'> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'info',
};

const TITLE: Record<ToastType, string> = {
  success: 'Done',
  error: 'Something went wrong',
  warning: 'Check this',
  info: 'Note',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<{
    message: string;
    title: string;
    onConfirm: () => void;
  } | null>(null);
  const idRef = useRef(0);

  const addToast = useCallback((message: string, type: ToastType = 'info', duration: number = 4000) => {
    const id = String(++idRef.current);
    setToasts(prev => [...prev, { id, message, type, duration }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const confirmFn = useCallback((message: string, onConfirm: () => void, title?: string) => {
    setConfirmState({ message, onConfirm, title: title || 'Confirm Action' });
  }, []);

  return (
    <ToastContext.Provider value={{ toast: addToast, confirm: confirmFn }}>
      {children}

      {/* Toast stack */}
      <div className="app-toasts" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>

      {/* Confirm dialog */}
      <Dialog
        open={!!confirmState}
        size="sm"
        title={confirmState?.title || 'Confirm Action'}
        onClose={() => setConfirmState(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmState(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                confirmState?.onConfirm();
                setConfirmState(null);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">{confirmState?.message}</p>
      </Dialog>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.duration, onDismiss]);

  return (
    <Banner tone={TONE[toast.type]} title={TITLE[toast.type]} onClose={onDismiss}>
      <span className="inline-flex items-center gap-2">
        {toast.type === 'success' ? <AnimatedIcon name="check" size={16} /> : null}
        {toast.message}
      </span>
    </Banner>
  );
}
