// src/features/auth/components/LoginForm.tsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import {
  otpRequestSchema,
  passwordLoginSchema,
  type OtpRequestFormValues,
  type PasswordLoginFormValues,
} from '@/features/auth/schemas/auth.schema';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { useSendOTP } from '@/features/auth/hooks/useSendOTP';
import { normalizeApiError } from '@/lib/api-error';
import { useToast } from '@/app/providers/AppProviders';
import { AuthTabs } from '@/features/auth/components/AuthTabs';
import { FormField } from '@/features/auth/components/FormField';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import type { LoginTab, OtpFlowState } from '@/features/auth/types/auth.types';

export function LoginForm() {
  const [activeTab, setActiveTab] = useState<LoginTab>('password');
  const [sharedIdentifier, setSharedIdentifier] = useState('');
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const loginMutation = useLogin();
  const sendOtpMutation = useSendOTP();

  const passwordForm = useForm<PasswordLoginFormValues>({
    resolver: zodResolver(passwordLoginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: false,
    },
  });

  const otpForm = useForm<OtpRequestFormValues>({
    resolver: zodResolver(otpRequestSchema),
    defaultValues: {
      identifier: '',
    },
  });

  // Sync identifier across tabs without losing unrelated fields (password, rememberMe).
  useEffect(() => {
    if (sharedIdentifier) {
      if (activeTab === 'password' && !passwordForm.getValues('identifier')) {
        passwordForm.setValue('identifier', sharedIdentifier, { shouldValidate: false });
      }
      if (activeTab === 'otp' && !otpForm.getValues('identifier')) {
        otpForm.setValue('identifier', sharedIdentifier, { shouldValidate: false });
      }
    }
  }, [activeTab, sharedIdentifier, passwordForm, otpForm]);

  const handleTabChange = (nextTab: LoginTab) => {
    const currentVal =
      activeTab === 'password'
        ? passwordForm.getValues('identifier')
        : otpForm.getValues('identifier');
    if (currentVal.trim()) {
      setSharedIdentifier(currentVal.trim());
    }
    loginMutation.reset();
    sendOtpMutation.reset();
    setActiveTab(nextTab);
  };

  const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setSharedIdentifier(values.identifier.trim());
    try {
      const result = await loginMutation.mutateAsync(values);
      pushToast('success', result.message ?? 'Signed in successfully.');
      navigate(AUTH_ROUTES.dashboard, { replace: true });
    } catch {
      // Error state is rendered via loginMutation.error
    }
  });

  const onOtpSendSubmit = otpForm.handleSubmit(async (values) => {
    const identifier = values.identifier.trim();
    setSharedIdentifier(identifier);
    try {
      const response = await sendOtpMutation.mutateAsync({
        identifier,
        purpose: 'otp_login',
      });
      const flowState: OtpFlowState = {
        identifier,
        purpose: 'otp_login',
        resendAfterSeconds: response.resendAfterSeconds,
        demoHint: response.demoHint,
      };
      pushToast('info', response.message);
      navigate(AUTH_ROUTES.verifyOtp, { state: flowState });
    } catch {
      // Error state is rendered via sendOtpMutation.error
    }
  });

  const passwordError = passwordForm.formState.errors;
  const otpError = otpForm.formState.errors;
  const activeApiError =
    activeTab === 'password' ? loginMutation.error : sendOtpMutation.error;

  return (
    <div className="space-y-5">
      <AuthTabs activeTab={activeTab} onChange={handleTabChange} />

      <AuthErrorMessage
        message={activeApiError ? normalizeApiError(activeApiError).message : null}
      />

      {activeTab === 'password' ? (
        <form onSubmit={onPasswordSubmit} noValidate className="space-y-4">
          <FormField
            id="login-identifier"
            label="Email or mobile number"
            error={passwordError.identifier?.message}
            required
          >
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              placeholder="name@company.com or +919876543210"
              aria-invalid={passwordError.identifier ? 'true' : 'false'}
              {...passwordForm.register('identifier')}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </FormField>

          <FormField
            id="login-password"
            label="Password"
            error={passwordError.password?.message}
            required
          >
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              hasError={Boolean(passwordError.password)}
              {...passwordForm.register('password')}
            />
          </FormField>

          <div className="flex items-center justify-between gap-2 text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                {...passwordForm.register('rememberMe')}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-300"
              />
              <span>Remember me</span>
            </label>

            <Link
              to={AUTH_ROUTES.forgotPassword}
              className="font-medium text-slate-800 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <AuthSubmitButton
            type="submit"
            loading={loginMutation.isPending}
            loadingText="Signing in..."
          >
            Sign in
          </AuthSubmitButton>
        </form>
      ) : (
        <form onSubmit={onOtpSendSubmit} noValidate className="space-y-4">
          <FormField
            id="otp-login-identifier"
            label="Email or mobile number"
            error={otpError.identifier?.message}
            hint="One-time code"
            required
          >
            <input
              id="otp-login-identifier"
              type="text"
              autoComplete="username"
              placeholder="name@company.com or +919876543210"
              aria-invalid={otpError.identifier ? 'true' : 'false'}
              {...otpForm.register('identifier')}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </FormField>

          <AuthSubmitButton
            type="submit"
            loading={sendOtpMutation.isPending}
            loadingText="Sending OTP..."
          >
            Send OTP
          </AuthSubmitButton>
        </form>
      )}
    </div>
  );
}