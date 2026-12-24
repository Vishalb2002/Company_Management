import { apiClient } from '@/lib/axios';
import { AUTH_ENDPOINTS } from '@/features/auth/constants/auth.constants';
import type {
  AuthServiceContract,
  AuthUser,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginResponse,
  PasswordLoginPayload,
  RegisterPayload,
  RegisterResponse,
  ResetPasswordPayload,
  ResetPasswordResponse,
  SendOtpPayload,
  SendOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/features/auth/types/auth.types';

export const realAuthService: AuthServiceContract = {
  async loginWithPassword(payload: PasswordLoginPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>(AUTH_ENDPOINTS.login, payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    // Explicitly omit any frontend role field; role assignment is strictly backend-controlled.
    const { data } = await apiClient.post<RegisterResponse>(AUTH_ENDPOINTS.register, {
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      password: payload.password,
      acceptTerms: payload.acceptTerms,
    });
    return data;
  },

  async sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse> {
    const { data } = await apiClient.post<SendOtpResponse>(AUTH_ENDPOINTS.sendOtp, payload);
    return data;
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    const { data } = await apiClient.post<VerifyOtpResponse>(AUTH_ENDPOINTS.verifyOtp, payload);
    return data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<ForgotPasswordResponse> {
    const { data } = await apiClient.post<ForgotPasswordResponse>(AUTH_ENDPOINTS.forgotPassword, payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResponse> {
    const { data } = await apiClient.post<ResetPasswordResponse>(AUTH_ENDPOINTS.resetPassword, payload);
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post(AUTH_ENDPOINTS.logout);
  },

  
  async getCurrentUser(): Promise<AuthUser | null> {
  const { data } = await apiClient.get<
    AuthUser | { user?: AuthUser | null } | null
  >(AUTH_ENDPOINTS.currentUser);

  if (!data) {
    return null;
  }

  // Case 1: API directly returns the user object.
  if ('id' in data && 'fullName' in data && 'email' in data) {
    return data;
  }

  // Case 2: API returns { user: {...} }.
  return data.user ?? null;
},

};