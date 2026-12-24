// CreateUserPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { USER_ROUTES } from '@/features/users/constants/user.constants';
import { useCreateUser } from '@/features/users/hooks/useUsers';
import { UserForm } from '@/features/users/components/UserForm';
import type { CreateStaffPayload } from '@/features/users/types/user.types';

const DEMO_COMPANIES = [
  { companyId: 'cmp_01', companyName: 'Apex Industrial Supplies', isActive: true },
  { companyId: 'cmp_02', companyName: 'Northstar Logistics', isActive: true },
  { companyId: 'cmp_03', companyName: 'Vanguard Advisory Studio', isActive: false },
];

export function CreateUserPage() {
  const navigate = useNavigate();
  const createMutation = useCreateUser();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (payload: CreateStaffPayload) => {
    setError(null);
    try {
      const created = await createMutation.mutateAsync(payload);
      navigate(USER_ROUTES.details(created.id), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create staff account.');
    }
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h1 className="text-lg font-bold text-slate-900">Create Staff Account</h1>
        <p className="text-xs text-slate-500">
          Prototype invitation/activation workflow — no plaintext passwords or secrets are stored.
        </p>
      </div>
      <UserForm
        companies={DEMO_COMPANIES}
        isSubmitting={createMutation.isPending}
        serverError={error}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
