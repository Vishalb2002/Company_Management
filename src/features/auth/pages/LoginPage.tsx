// src/features/auth/pages/LoginPage.tsx
import { Link } from 'react-router-dom';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { AuthFooter } from '@/features/auth/components/AuthFooter';

export function LoginPage() {
  return (
    <AuthLayout>
      <AuthHeader
        title="Sign in to your account"
        subtitle="Access your business management workspace using password or OTP."
      />
      <div className="mt-6">
        <LoginForm />
      </div>
      <AuthFooter>
        <p>
          New to the platform?{' '}
          <Link to={AUTH_ROUTES.register} className="font-medium text-slate-900 hover:underline">
            Create an account
          </Link>
        </p>
      </AuthFooter>
    </AuthLayout>
  );
}