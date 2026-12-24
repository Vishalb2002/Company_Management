import type { OtpPurpose } from '@/features/auth/types/auth.types';

export const AUTH_ROUTES = {
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  verifyOtp: '/verify-otp',
  resetPassword: '/reset-password',
  dashboard: '/dashboard',
} as const;

export const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  sendOtp: '/auth/otp/send',
  verifyOtp: '/auth/otp/verify',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  logout: '/auth/logout',
  currentUser: '/auth/me',
} as const;

export const OTP_PURPOSE_META: Record<
  OtpPurpose,
  { title: string; subtitle: string; submitLabel: string }
> = {
  account_verification: {
    title: 'Verify your account',
    subtitle: 'Enter the verification code sent to complete account activation.',
    submitLabel: 'Verify account',
  },
  otp_login: {
    title: 'Sign in with one-time code',
    subtitle: 'Enter the verification code to sign in to your workspace.',
    submitLabel: 'Verify and sign in',
  },
  password_reset: {
    title: 'Verify reset code',
    subtitle: 'Enter the verification code before setting a new password.',
    submitLabel: 'Verify code',
  },
};

export const PASSWORD_RULES = {
  minLength: 8,
  maxLength: 128,
} as const;