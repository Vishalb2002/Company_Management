// src/app/router/ProtectedRoute.tsx
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { LoadingIndicator } from '@/features/auth/components/LoadingIndicator';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const { data: user, isLoading, isFetching } = useCurrentUser();

  if (isLoading || (isFetching && !user)) {
    return (
      <AuthLayout>
        <div className="flex min-h-[180px] items-center justify-center">
          <LoadingIndicator label="Verifying session..." />
        </div>
      </AuthLayout>
    );
  }

  if (!user) {
    return <Navigate to={AUTH_ROUTES.login} state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}