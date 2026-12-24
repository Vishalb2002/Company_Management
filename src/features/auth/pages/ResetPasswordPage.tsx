// src/features/auth/pages/ResetPasswordPage.tsx
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/features/auth/schemas/auth.schema';
import { useResetPassword } from '@/features/auth/hooks/useResetPassword';
import { normalizeApiError } from '@/lib/api-error';
import { useToast } from '@/app/providers/AppProviders';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { FormField } from '@/features/auth/components/FormField';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import type { ResetPasswordFlowState } from '@/features/auth/types/auth.types';

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const resetMutation = useResetPassword();

  const flowState = (location.state as ResetPasswordFlowState | null) ?? null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  if (!flowState?.identifier) {
    return (
      <AuthLayout>
        <AuthHeader
          title="Reset context unavailable"
          subtitle="Complete OTP verification first to reset your password."
        />
        <div className="mt-6">
          <Link
            to={AUTH_ROUTES.forgotPassword}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
          >
            Request password reset
          </Link>
        </div>
        <AuthFooter />
      </AuthLayout>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await resetMutation.mutateAsync({
        identifier: flowState.identifier,
        resetToken: flowState.resetToken,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      pushToast('success', response.message);
      navigate(AUTH_ROUTES.login, { replace: true });
    } catch {
      // Handled by resetMutation.error
    }
  });

  return (
    <AuthLayout>
      <AuthHeader
        title="Set a new password"
        subtitle="Choose a strong password for your account."
      />

      <div className="mt-6 space-y-4">
        <AuthErrorMessage
          message={resetMutation.error ? normalizeApiError(resetMutation.error).message : null}
        />

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField
            id="reset-new-password"
            label="New password"
            error={errors.newPassword?.message}
            hint="8+ chars, A-z, 0-9, symbol"
            required
          >
            <PasswordInput
              id="reset-new-password"
              autoComplete="new-password"
              placeholder="Enter new password"
              hasError={Boolean(errors.newPassword)}
              {...register('newPassword')}
            />
          </FormField>

          <FormField
            id="reset-confirm-password"
            label="Confirm new password"
            error={errors.confirmPassword?.message}
            required
          >
            <PasswordInput
              id="reset-confirm-password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              hasError={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
          </FormField>

          <AuthSubmitButton
            type="submit"
            loading={resetMutation.isPending}
            loadingText="Updating password..."
          >
            Reset password
          </AuthSubmitButton>
        </form>
      </div>

      <AuthFooter>
        <p>
          <Link to={AUTH_ROUTES.login} className="font-medium text-slate-900 hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthFooter>
    </AuthLayout>
  );
}