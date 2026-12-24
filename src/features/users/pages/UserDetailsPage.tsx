// UserDetailsPage.tsx
import { Link, useParams } from 'react-router-dom';
import { USER_ROUTES } from '@/features/users/constants/user.constants';
import { useUser } from '@/features/users/hooks/useUser';
import { useUpdateUserStatus } from '@/features/users/hooks/useUsers';
import { PermissionMatrix } from '@/features/users/components/PermissionMatrix';

export function UserDetailsPage() {
  const { userId } = useParams<{ userId: string }>();
  const { data: user, isLoading } = useUser(userId);
  const statusMutation = useUpdateUserStatus();

  if (isLoading || !user) return <p className="text-xs text-slate-500">Loading staff profile...</p>;

  const nextStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{user.fullName}</h1>
          <p className="text-xs text-slate-500">
            {user.email} &middot; {user.mobile} &middot; Role: <strong>{user.role}</strong> &middot;
            Status: <strong>{user.status}</strong>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={USER_ROUTES.edit(user.id)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium"
          >
            Edit / Manage Access
          </Link>
          <button
            type="button"
            onClick={() => statusMutation.mutate({ userId: user.id, status: nextStatus })}
            className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white"
          >
            {user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      <PermissionMatrix selectedPermissions={user.permissions} disabled />
    </div>
  );
}
