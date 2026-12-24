// src/features/auth/components/AuthFooter.tsx
import type { ReactNode } from 'react';
import { appConfig } from '@/app/config/app.config';

interface AuthFooterProps {
  children?: ReactNode;
}

export function AuthFooter({ children }: AuthFooterProps) {
  return (
    <div className="mt-6 space-y-3 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
      {children}
      <p>
        {appConfig.appName} &middot; Mode:{' '}
        <span className="font-medium uppercase text-slate-700">{appConfig.apiMode}</span>
      </p>
    </div>
  );
}