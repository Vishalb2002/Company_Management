// src/features/auth/pages/VerifyOTPPage.tsx
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { appConfig } from '@/app/config/app.config';
import { AUTH_ROUTES, OTP_PURPOSE_META } from '@/features/auth/constants/auth.constants';
import { createOtpVerificationSchema, type OtpVerificationFormValues } from '@/features/auth/schemas/auth.schema';
import { useSendOTP } from '@/features/auth/hooks/useSendOTP';
import { useVerifyOTP } from '@/features/auth/hooks/useVerifyOTP';
import { maskIdentifier } from '@/features/auth/utils/auth.utils';
import { normalizeApiError } from '@/lib/api-error';
import { useToast } from '@/app/providers/AppProviders';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { OTPInput } from '@/features/auth/components/OTPInput';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import type { OtpFlowState, ResetPasswordFlowState } from '@/features/auth/types/auth.types';

export function VerifyOTPPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  // Read ephemeral navigation state only (never URL query params or browser storage).
  const state = (location.state as OtpFlowState | null) ?? null;

  const otpLength = appConfig.otpLength;
  const initialCooldown = state?.resendAfterSeconds ?? appConfig.otpResendSeconds;

  const [secondsLeft, setSecondsLeft] = useState<number>(initialCooldown);
  const [verifiedSuccessText, setVerifiedSuccessText] = useState<string | null>(null);

  const verifyOtpMutation = useVerifyOTP();
  const sendOtpMutation = useSendOTP();

  const schema = createOtpVerificationSchema(otpLength);
  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpVerificationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { otp: '' },
  });

  const otpValue = watch('otp');

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  if (!state?.identifier || !state?.purpose) {
    return (
      <AuthLayout>
        <AuthHeader
          title="Verification session missing"
          subtitle="Start sign-in, registration, or password recovery again to request a code."
        />
        <div className="mt-6 space-y-3">
          <Link
            to={AUTH_ROUTES.login}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
          >
            Go to sign in
          </Link>
        </div>
        <AuthFooter />
      </AuthLayout>
    );
  }

  const meta = OTP_PURPOSE_META[state.purpose];
  const maskedTarget = maskIdentifier(state.identifier);

  const onSubmit = handleSubmit(async (values) => {
    setVerifiedSuccessText(null);
    try {
      const res = await verifyOtpMutation.mutateAsync({
        identifier: state.identifier,
        otp: values.otp,
        purpose: state.purpose,
      });

      setVerifiedSuccessText(res.message);
      pushToast('success', res.message);

      if (state.purpose === 'password_reset') {
        const resetState: ResetPasswordFlowState = {
          identifier: state.identifier,
          resetToken: res.resetToken ?? '',
        };
        navigate(AUTH_ROUTES.resetPassword, { state: resetState, replace: true });
        return;
      }

      if (state.purpose === 'otp_login') {
        navigate(AUTH_ROUTES.dashboard, { replace: true });
        return;
      }

      // Account verification complete -> direct user to sign in
      navigate(AUTH_ROUTES.login, { replace: true });
    } catch {
      // Error displayed via verifyOtpMutation.error
    }
  });

  const handleResendOtp = async () => {
    if (secondsLeft > 0 || sendOtpMutation.isPending) return;
    try {
      const res = await sendOtpMutation.mutateAsync({
        identifier: state.identifier,
        purpose: state.purpose,
      });
      setSecondsLeft(res.resendAfterSeconds ?? appConfig.otpResendSeconds);
      pushToast('info', res.message);
    } catch {
      // Handled by sendOtpMutation.error
    }
  };

  const activeError = verifyOtpMutation.error ?? sendOtpMutation.error;

  return (
    <AuthLayout>
      <AuthHeader title={meta.title} subtitle={`${meta.subtitle} Target: ${maskedTarget}`} />

      {appConfig.apiMode === 'mock' && state.demoHint && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {state.demoHint}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <AuthErrorMessage
          message={activeError ? normalizeApiError(activeError).message : null}
        />

        {verifiedSuccessText && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{verifiedSuccessText}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-800">
              {otpLength}-digit verification code <span className="text-red-600">*</span>
            </label>
            <OTPInput
              value={otpValue}
              length={otpLength}
              disabled={verifyOtpMutation.isPending}
              hasError={Boolean(errors.otp)}
              onChange={(nextVal) =>
                setValue('otp', nextVal, {
                  shouldValidate: errors.otp ? true : false,
                  shouldDirty: true,
                })
              }
            />
            {errors.otp && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.otp.message}
              </p>
            )}
          </div>

          <AuthSubmitButton
            type="submit"
            loading={verifyOtpMutation.isPending}
            loadingText="Verifying..."
          >
            {meta.submitLabel}
          </AuthSubmitButton>
        </form>

        <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
          <span>Did not receive the code?</span>
          <button
            type="button"
            disabled={secondsLeft > 0 || sendOtpMutation.isPending}
            onClick={handleResendOtp}
            className="font-medium text-slate-900 underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
          >
            {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}
          </button>
        </div>
      </div>

      <AuthFooter>
        <p>
          <Link to={AUTH_ROUTES.login} className="font-medium text-slate-900 hover:underline">
            Return to sign in
          </Link>
        </p>
      </AuthFooter>
    </AuthLayout>
  );
}