// src/features/auth/components/AuthTabs.tsx
import type { LoginTab } from '@/features/auth/types/auth.types';

interface AuthTabsProps {
  activeTab: LoginTab;
  onChange: (tab: LoginTab) => void;
}

export function AuthTabs({ activeTab, onChange }: AuthTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Login method"
      className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-100 p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'password'}
        onClick={() => onChange('password')}
        className={`rounded-md py-2 text-xs font-medium transition sm:text-sm ${
          activeTab === 'password'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        Password Login
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'otp'}
        onClick={() => onChange('otp')}
        className={`rounded-md py-2 text-xs font-medium transition sm:text-sm ${
          activeTab === 'otp'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        OTP Login
      </button>
    </div>
  );
}