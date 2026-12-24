// PermissionMatrix.tsx
import { PERMISSION_GROUPS } from '@/features/users/constants/permission.constants';
import type { PermissionKey } from '@/features/users/types/permission.types';

interface PermissionMatrixProps {
  selectedPermissions: ReadonlyArray<PermissionKey>;
  disabled?: boolean;
  onChange?: (next: PermissionKey[]) => void;
}

export function PermissionMatrix({
  selectedPermissions,
  disabled = false,
  onChange,
}: PermissionMatrixProps) {
  const toggle = (key: PermissionKey) => {
    if (disabled || !onChange) return;
    if (selectedPermissions.includes(key)) {
      onChange(selectedPermissions.filter((p) => p !== key));
    } else {
      onChange([...selectedPermissions, key]);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {PERMISSION_GROUPS.map((group) => (
        <div
          key={group.group}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left"
        >
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {group.group}
          </h4>
          <ul className="mt-2.5 space-y-1.5">
            {group.items.map((item) => {
              const checked = selectedPermissions.includes(item.key);
              return (
                <li key={item.key}>
                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(item.key)}
                      className="rounded border-slate-300"
                    />
                    <span>{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
