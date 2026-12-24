// EditUserPage.tsx
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { USER_ROUTES } from '@/features/users/constants/user.constants';
import { useUser } from '@/features/users/hooks/useUser';
import { useUpdateUser } from '@/features/users/hooks/useUsers';
import { UserForm } from '@/features/users/components/UserForm';
import type { CreateStaffPayload } from '@/features/users/types/user.types';

const DEMO_COMPANIES = [
  { companyId: 'cmp_01', companyName: 'Apex Industrial Supplies', isActive: true },
  { companyId: 'cmp_02', companyName: 'Northstar Logistics', isActive: true },
  { companyId: 'cmp_03', companyName: 'Vanguard Advisory Studio', isActive: false },
];

export function EditUserPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { data: user, isLoading } = useUser(userId);
  const updateMutation = useUpdateUser();
  const [error, setError] = useState<string | null>(null);

  if (isLoading || !user) return <p className="text-xs text-slate-500">Loading user...</p>;

  const handleSubmit = async (payload: CreateStaffPayload) => {
    setError(null);
    try {
      await updateMutation.mutateAsync({ userId: user.id, payload });
      navigate(USER_ROUTES.details(user.id), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update staff account.');
    }
  };

  return (
    <div className="space-y-5 text-left">
      <h1 className="text-lg font-bold text-slate-900">Edit Staff &amp; Access</h1>
      <UserForm
        companies={DEMO_COMPANIES}
        initialValues={user}
        isEdit
        isSubmitting={updateMutation.isPending}
        serverError={error}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
