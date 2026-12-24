// RoleSelector.tsx
import { ROLE_META } from '@/features/users/constants/permission.constants';
import type { StaffRole } from '@/features/users/types/permission.types';

interface RoleSelectorProps {
  value: StaffRole;
  disabled?: boolean;
  onChange: (role: StaffRole) => void;
}

export function RoleSelector({ value, disabled, onChange }: RoleSelectorProps) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {ROLE_META.map((item) => {
        const selected = value === item.role;
        return (
          <button
            key={item.role}
            type="button"
            disabled={disabled}
            onClick={() => onChange(item.role)}
            className={`rounded-xl border p-3.5 text-left transition ${
              selected
                ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            } disabled:opacity-50`}
          >
            <p className="text-xs font-bold text-slate-900">{item.label}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.description}</p>
          </button>
        );
      })}
    </div>
  );
}
