// src/features/auth/components/RegisterForm.tsx
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas/auth.schema';
import { useRegister } from '@/features/auth/hooks/useRegister';
import { useSendOTP } from '@/features/auth/hooks/useSendOTP';
import { normalizeApiError } from '@/lib/api-error';
import { useToast } from '@/app/providers/AppProviders';
import { FormField } from '@/features/auth/components/FormField';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import type { OtpFlowState } from '@/features/auth/types/auth.types';

export function RegisterForm() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const registerMutation = useRegister();
  const sendOtpMutation = useSendOTP();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await registerMutation.mutateAsync(values);
      const targetIdentifier = response.destination || values.email.trim();

      if (response.requiresVerification) {
        let resendAfterSeconds: number | undefined;
        let demoHint: string | undefined;
        try {
          const otpInfo = await sendOtpMutation.mutateAsync({
            identifier: targetIdentifier,
            purpose: 'account_verification',
          });
          resendAfterSeconds = otpInfo.resendAfterSeconds;
          demoHint = otpInfo.demoHint;
        } catch {
          // Proceed to OTP screen even if backend already dispatched OTP on register.
        }

        const flowState: OtpFlowState = {
          identifier: targetIdentifier,
          purpose: 'account_verification',
          resendAfterSeconds,
          demoHint,
        };
        pushToast('info', response.message);
        navigate(AUTH_ROUTES.verifyOtp, { state: flowState });
        return;
      }

      pushToast('success', response.message || 'Account created. Please sign in.');
      navigate(AUTH_ROUTES.login, { replace: true });
    } catch {
      // Handled by registerMutation.error
    }
  });

  const apiError = registerMutation.error ?? sendOtpMutation.error;
  const isSubmitting = registerMutation.isPending || sendOtpMutation.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <AuthErrorMessage message={apiError ? normalizeApiError(apiError).message : null} />

      <FormField id="reg-fullname" label="Full name" error={errors.fullName?.message} required>
        <input
          id="reg-fullname"
          type="text"
          autoComplete="name"
          placeholder="Full name"
          aria-invalid={errors.fullName ? 'true' : 'false'}
          {...register('fullName')}
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </FormField>

      <FormField id="reg-email" label="Email address" error={errors.email?.message} required>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          aria-invalid={errors.email ? 'true' : 'false'}
          {...register('email')}
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </FormField>

      <FormField id="reg-mobile" label="Mobile number" error={errors.mobile?.message} required>
        <input
          id="reg-mobile"
          type="tel"
          autoComplete="tel"
          placeholder="+919876543210"
          aria-invalid={errors.mobile ? 'true' : 'false'}
          {...register('mobile')}
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </FormField>

      <FormField
        id="reg-password"
        label="Password"
        error={errors.password?.message}
        hint="8+ chars, A-z, 0-9, symbol"
        required
      >
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          hasError={Boolean(errors.password)}
          {...register('password')}
        />
      </FormField>

      <FormField
        id="reg-confirm-password"
        label="Confirm password"
        error={errors.confirmPassword?.message}
        required
      >
        <PasswordInput
          id="reg-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          hasError={Boolean(errors.confirmPassword)}
          {...register('confirmPassword')}
        />
      </FormField>

      <div className="space-y-1">
        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
          <input
            type="checkbox"
            {...register('acceptTerms')}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-300"
          />
          <span>I agree to the Terms and Conditions and Privacy Policy.</span>
        </label>
        {errors.acceptTerms && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {errors.acceptTerms.message}
          </p>
        )}
      </div>

      <AuthSubmitButton type="submit" loading={isSubmitting} loadingText="Creating account...">
        Create account
      </AuthSubmitButton>
    </form>
  );
}