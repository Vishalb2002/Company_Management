// src/features/auth/components/AuthHeader.tsx
interface AuthHeaderProps {
  title: string;
  subtitle: string;
  badge?: string;
}

export function AuthHeader({ title, subtitle, badge }: AuthHeaderProps) {
  return (
    <div className="space-y-1.5">
      {badge && (
        <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {badge}
        </span>
      )}
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}