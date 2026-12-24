import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { appConfig } from '@/app/config/app.config';
import { normalizeApiError } from '@/lib/api-error';

export type UnauthorizedHandler = () => void;

let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorizedCallback = handler;
}

export const apiClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: appConfig.apiTimeoutMs,
  withCredentials: true, // Supports HttpOnly cookie sessions out of the box
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Attach bearer token only if an in-memory/header token is explicitly provided by backend contract.
    // HttpOnly cookies are sent automatically via withCredentials: true.
    return config;
  },
  (error: unknown) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const normalized = normalizeApiError(error);
    const requestUrl = error.config?.url ?? '';
    const isAuthEntryEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/otp/');

    if (normalized.statusCode === 401 && !isAuthEntryEndpoint && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    return Promise.reject(normalized);
  }
);