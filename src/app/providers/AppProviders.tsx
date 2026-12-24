// src/app/providers/AppProviders.tsx
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { registerUnauthorizedHandler } from '@/lib/axios';
import { authKeys } from '@/lib/query-client';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppProvidersProps {
  children: ReactNode;
}

function AuthSessionBridge({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const handleSessionExpired = useCallback(() => {
    queryClient.setQueryData(authKeys.currentUser(), null);
    queryClient.removeQueries({ queryKey: authKeys.all });
  }, [queryClient]);

  useEffect(() => {
    registerUnauthorizedHandler(handleSessionExpired);
    return () => registerUnauthorizedHandler(null);
  }, [handleSessionExpired]);

  return <>{children}</>;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  return (
    <QueryProvider>
      <AuthSessionBridge>
        <ToastContextProvider pushToast={pushToast}>{children}</ToastContextProvider>
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
          >
            {toasts.map((toast) => (
              <div
                key={toast.id}
                role="status"
                className={`rounded-lg border px-4 py-3 text-sm font-medium shadow-sm ${
                  toast.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : toast.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-900'
                }`}
              >
                {toast.text}
              </div>
            ))}
          </div>
        )}
      </AuthSessionBridge>
    </QueryProvider>
  );
}

import { createContext, useContext } from 'react';

interface ToastContextValue {
  pushToast: (type: ToastMessage['type'], text: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastContextProvider({
  pushToast,
  children,
}: {
  pushToast: ToastContextValue['pushToast'];
  children: ReactNode;
}) {
  return <ToastContext.Provider value={{ pushToast }}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within AppProviders');
  }
  return ctx;
}