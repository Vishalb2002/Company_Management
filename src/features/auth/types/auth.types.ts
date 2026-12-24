export type OtpPurpose = 'account_verification' | 'otp_login' | 'password_reset';

export type LoginTab = 'password' | 'otp';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile?: string;
  role?: string;
  companyId?: string;
  isVerified?: boolean;
}

export interface PasswordLoginPayload {
  identifier: string; // email or mobile number
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  requiresOtp?: boolean;
  message?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface RegisterResponse {
  message: string;
  requiresVerification: boolean;
  verificationChannel?: 'email' | 'mobile';
  destination?: string;
  user?: AuthUser;
}

export interface SendOtpPayload {
  identifier: string; // email or mobile number
  purpose: OtpPurpose;
}

export interface SendOtpResponse {
  message: string;
  resendAfterSeconds: number;
  otpLength?: number;
  demoHint?: string; // Only populated in mock mode
}

export interface VerifyOtpPayload {
  identifier: string;
  otp: string;
  purpose: OtpPurpose;
}

export interface VerifyOtpResponse {
  verified: boolean;
  message: string;
  user?: AuthUser;
  resetToken?: string; // Returned when purpose === 'password_reset'
}

export interface ForgotPasswordPayload {
  identifier: string; // email or mobile number
}

export interface ForgotPasswordResponse {
  message: string;
  resendAfterSeconds?: number;
  demoHint?: string; // Only populated in mock mode
}

export interface ResetPasswordPayload {
  identifier: string;
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

/**
 * Ephemeral in-memory/navigation state for OTP & Reset flows.
 * Never store OTP codes or verification tokens in localStorage/sessionStorage or URL query params.
 */
export interface OtpFlowState {
  identifier: string;
  purpose: OtpPurpose;
  resendAfterSeconds?: number;
  demoHint?: string;
}

export interface ResetPasswordFlowState {
  identifier: string;
  resetToken: string;
}

export interface AuthServiceContract {
  loginWithPassword(payload: PasswordLoginPayload): Promise<LoginResponse>;
  register(payload: RegisterPayload): Promise<RegisterResponse>;
  sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse>;
  forgotPassword(payload: ForgotPasswordPayload): Promise<ForgotPasswordResponse>;
  resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
}