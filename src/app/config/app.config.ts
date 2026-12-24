export type ApiMode = 'mock' | 'api';

export interface AppConfig {
  apiBaseUrl: string;
  apiMode: ApiMode;
  apiTimeoutMs: number;
  otpLength: number;
  otpResendSeconds: number;
  appName: string;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function resolveApiMode(value: string | undefined): ApiMode {
  return value === 'api' ? 'api' : 'mock';
}

export const appConfig: AppConfig = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || 'http://localhost:3000/api/v1',
  apiMode: resolveApiMode(import.meta.env.VITE_API_MODE as string | undefined),
  apiTimeoutMs: parsePositiveInt(import.meta.env.VITE_API_TIMEOUT_MS as string | undefined, 15000),
  otpLength: parsePositiveInt(import.meta.env.VITE_OTP_LENGTH as string | undefined, 6),
  otpResendSeconds: parsePositiveInt(import.meta.env.VITE_OTP_RESEND_SECONDS as string | undefined, 60),
  appName: 'CA Business Suite',
};