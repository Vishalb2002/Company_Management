// src/features/auth/pages/ForgotPasswordPage.tsx
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/schemas/auth.schema';
import { useForgotPassword } from '@/features/auth/hooks/useForgotPassword';
import { normalizeApiError } from '@/lib/api-error';
import { useToast } from '@/app/providers/AppProviders';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { FormField } from '@/features/auth/components/FormField';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import type { OtpFlowState } from '@/features/auth/types/auth.types';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const forgotPasswordMutation = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      identifier: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const identifier = values.identifier.trim();
    try {
      const response = await forgotPasswordMutation.mutateAsync({ identifier });
      const flowState: OtpFlowState = {
        identifier,
        purpose: 'password_reset',
        resendAfterSeconds: response.resendAfterSeconds,
        demoHint: response.demoHint,
      };
      pushToast('info', response.message);
      navigate(AUTH_ROUTES.verifyOtp, { state: flowState });
    } catch {
      // Handled by forgotPasswordMutation.error
    }
  });

  return (
    <AuthLayout>
      <AuthHeader
        title="Forgot your password?"
        subtitle="Enter your email or mobile number and we will send a reset code if eligible."
      />

      <div className="mt-6 space-y-4">
        <AuthErrorMessage
          message={
            forgotPasswordMutation.error
              ? normalizeApiError(forgotPasswordMutation.error).message
              : null
          }
        />

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField
            id="forgot-identifier"
            label="Email or mobile number"
            error={errors.identifier?.message}
            required
          >
            <input
              id="forgot-identifier"
              type="text"
              autoComplete="username"
              placeholder="name@company.com or +919876543210"
              aria-invalid={errors.identifier ? 'true' : 'false'}
              {...register('identifier')}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </FormField>

          <AuthSubmitButton
            type="submit"
            loading={forgotPasswordMutation.isPending}
            loadingText="Sending reset OTP..."
          >
            Send reset OTP
          </AuthSubmitButton>
        </form>
      </div>

      <AuthFooter>
        <p>
          Remembered your password?{' '}
          <Link to={AUTH_ROUTES.login} className="font-medium text-slate-900 hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthFooter>
    </AuthLayout>
  );
}