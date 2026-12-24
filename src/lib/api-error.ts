import axios from 'axios';

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class AppApiError extends Error {
  public readonly statusCode?: number;
  public readonly code?: string;
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(options: {
    message: string;
    statusCode?: number;
    code?: string;
    isNetworkError?: boolean;
    isTimeout?: boolean;
    fieldErrors?: Record<string, string[]>;
  }) {
    super(options.message);
    this.name = 'AppApiError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isTimeout = Boolean(options.isTimeout);
    this.fieldErrors = options.fieldErrors;
  }
}

export function normalizeApiError(error: unknown, fallbackMessage = 'Unable to complete your request.'): AppApiError {
  if (error instanceof AppApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const isTimeout = error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout');
    const isNetworkError = !error.response && !isTimeout;

    if (isTimeout) {
      return new AppApiError({
        message: 'The request timed out. Please check your connection and try again.',
        code: error.code ?? 'TIMEOUT',
        isTimeout: true,
      });
    }

    if (isNetworkError) {
      return new AppApiError({
        message: 'Unable to reach the authentication server. Please verify your network connection.',
        code: error.code ?? 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    const statusCode = error.response?.status;
    const data = error.response?.data;
    const serverMessage =
      typeof data?.message === 'string' && data.message.trim().length > 0
        ? data.message.trim()
        : undefined;

    const defaultByStatus: Record<number, string> = {
      400: 'Please review the submitted details and try again.',
      401: 'Invalid credentials or your session has expired.',
      403: 'You do not have permission to perform this action.',
      404: 'The requested authentication resource was not found.',
      409: 'An account with these details already exists.',
      422: 'Validation failed. Please check the highlighted fields.',
      429: 'Too many attempts. Please wait a moment before trying again.',
    };

    return new AppApiError({
      message: serverMessage ?? (statusCode ? defaultByStatus[statusCode] : undefined) ?? fallbackMessage,
      statusCode,
      code: data?.code ?? error.code,
      fieldErrors: data?.errors,
    });
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return new AppApiError({ message: error.message });
  }

  return new AppApiError({ message: fallbackMessage });
}