// src/features/auth/components/AuthLayout.tsx
import type { ReactNode } from 'react';
import { Building2, ShieldCheck } from 'lucide-react';
import { appConfig } from '@/app/config/app.config';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel (Desktop) */}
        <aside className="hidden flex-col justify-between border-r border-slate-200 bg-slate-900 p-10 text-white lg:col-span-5 lg:flex">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
              <Building2 className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight">{appConfig.appName}</span>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Multi-Company Operations Platform</span>
            </div>
            <h2 className="text-2xl font-semibold leading-snug">
              Unified access across multiple entities, teams, and workflows.
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Sign in securely with your credentials or one-time verification code to manage company
              records, approvals, and business operations.
            </p>
          </div>

          <p className="text-xs text-slate-400">
            Role access and session policies are enforced by your organization workspace.
          </p>
        </aside>

        {/* Right Form Column */}
        <main className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-8 lg:col-span-7 lg:px-14">
          <div className="lg:hidden mb-6 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-slate-900" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-900">{appConfig.appName}</span>
          </div>

          <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}