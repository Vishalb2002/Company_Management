// src/features/auth/pages/RegisterPage.tsx
import { Link } from 'react-router-dom';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { AuthFooter } from '@/features/auth/components/AuthFooter';

export function RegisterPage() {
  return (
    <AuthLayout>
      <AuthHeader
        title="Create your account"
        subtitle="Register with your details to begin workspace verification."
      />
      <div className="mt-6">
        <RegisterForm />
      </div>
      <AuthFooter>
        <p>
          Already have an account?{' '}
          <Link to={AUTH_ROUTES.login} className="font-medium text-slate-900 hover:underline">
            Sign in
          </Link>
        </p>
      </AuthFooter>
    </AuthLayout>
  );
}