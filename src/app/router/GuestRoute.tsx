// src/app/router/GuestRoute.tsx
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { LoadingIndicator } from '@/features/auth/components/LoadingIndicator';

interface GuestRouteProps {
  children: ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <AuthLayout>
        <div className="flex min-h-[180px] items-center justify-center">
          <LoadingIndicator label="Checking authentication status..." />
        </div>
      </AuthLayout>
    );
  }

  if (user) {
    return <Navigate to={AUTH_ROUTES.dashboard} replace />;
  }

  return <>{children}</>;
}