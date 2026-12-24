import { appConfig } from '@/app/config/app.config';
import { AppApiError } from '@/lib/api-error';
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

interface MockAccount {
  user: AuthUser;
  password: string;
}

const DEMO_OTP_CODE = '123456';
const DEMO_RESET_TOKEN = 'mock-reset-token-session';

const INITIAL_MOCK_ACCOUNTS: MockAccount[] = [
  {
    user: {
      id: 'usr_demo_admin_01',
      fullName: 'Aarav Sharma',
      email: 'admin@cabusiness.demo',
      mobile: '+919876543210',
      role: 'ADMIN',
      companyId: 'cmp_demo_01',
      isVerified: true,
    },
    password: 'Password@123',
  },
  {
    user: {
      id: 'usr_demo_staff_02',
      fullName: 'Meera Nair',
      email: 'staff@cabusiness.demo',
      mobile: '+919876543211',
      role: 'MEMBER',
      companyId: 'cmp_demo_01',
      isVerified: true,
    },
    password: 'Password@123',
  },
];

let accounts: MockAccount[] = [...INITIAL_MOCK_ACCOUNTS];
let activeMockSessionUser: AuthUser | null = null;

function delay(ms = 450): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function findAccountByIdentifier(identifier: string): MockAccount | undefined {
  const normalized = identifier.trim().toLowerCase();
  const compactPhone = normalized.replace(/[\s()-]/g, '');
  return accounts.find(
    (acc) =>
      acc.user.email.toLowerCase() === normalized ||
      (acc.user.mobile && acc.user.mobile.replace(/[\s()-]/g, '') === compactPhone)
  );
}

export const mockAuthService: AuthServiceContract = {
  async loginWithPassword(payload: PasswordLoginPayload): Promise<LoginResponse> {
    await delay();
    const account = findAccountByIdentifier(payload.identifier);

    if (!account || account.password !== payload.password) {
      throw new AppApiError({
        message: 'Invalid email/mobile or password.',
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
      });
    }

    if (account.user.isVerified === false) {
      throw new AppApiError({
        message: 'Account is pending OTP verification.',
        statusCode: 403,
        code: 'UNVERIFIED_ACCOUNT',
      });
    }

    activeMockSessionUser = account.user;
    return {
      user: account.user,
      message: 'Signed in successfully (Demo Mode).',
    };
  },

  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    await delay();
    const existing = findAccountByIdentifier(payload.email) ?? findAccountByIdentifier(payload.mobile);
    if (existing) {
      throw new AppApiError({
        message: 'An account with this email or mobile number already exists.',
        statusCode: 409,
        code: 'ACCOUNT_EXISTS',
      });
    }

    const isFirstAccount = accounts.length === 0;
    const newAccount: MockAccount = {
      user: {
        id: `usr_mock_${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        mobile: payload.mobile.trim(),
        role: isFirstAccount ? 'ADMIN' : 'MEMBER',
        isVerified: false,
      },
      password: payload.password,
    };

    accounts = [...accounts, newAccount];

    return {
      message: 'Registration received. Verify your account with the one-time code.',
      requiresVerification: true,
      verificationChannel: 'email',
      destination: newAccount.user.email,
      user: newAccount.user,
    };
  },

  async sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse> {
    await delay();
    return {
      message: `Verification code sent to ${payload.identifier}.`,
      resendAfterSeconds: appConfig.otpResendSeconds,
      otpLength: appConfig.otpLength,
      demoHint: `Demo mode OTP: ${DEMO_OTP_CODE}`,
    };
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    await delay();
    if (payload.otp.trim() !== DEMO_OTP_CODE) {
      throw new AppApiError({
        message: `Invalid verification code. In Demo Mode, use ${DEMO_OTP_CODE}.`,
        statusCode: 400,
        code: 'INVALID_OTP',
      });
    }

    const account = findAccountByIdentifier(payload.identifier);

    if (payload.purpose === 'account_verification') {
      if (account) {
        account.user = { ...account.user, isVerified: true };
      }
      return {
        verified: true,
        message: 'Account verified. You can now sign in.',
        user: account?.user,
      };
    }

    if (payload.purpose === 'otp_login') {
      const loginUser: AuthUser = account?.user ?? {
        id: `usr_otp_${Date.now()}`,
        fullName: 'Demo Workspace User',
        email: payload.identifier.includes('@') ? payload.identifier.trim() : 'otp-user@cabusiness.demo',
        mobile: !payload.identifier.includes('@') ? payload.identifier.trim() : undefined,
        role: 'MEMBER',
        isVerified: true,
      };
      activeMockSessionUser = loginUser;
      return {
        verified: true,
        message: 'Signed in via OTP (Demo Mode).',
        user: loginUser,
      };
    }

    return {
      verified: true,
      message: 'Code verified. Set your new password.',
      resetToken: DEMO_RESET_TOKEN,
    };
  },

  async forgotPassword(_payload: ForgotPasswordPayload): Promise<ForgotPasswordResponse> {
    await delay();
    // Intentionally return a non-enumerating response whether or not the account exists.
    return {
      message: 'If an account matches those details, a password reset code has been sent.',
      resendAfterSeconds: appConfig.otpResendSeconds,
      demoHint: `Demo mode OTP: ${DEMO_OTP_CODE}`,
    };
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResponse> {
    await delay();
    if (!payload.resetToken) {
      throw new AppApiError({
        message: 'Missing password reset verification context.',
        statusCode: 400,
        code: 'MISSING_RESET_TOKEN',
      });
    }

    const account = findAccountByIdentifier(payload.identifier);
    if (account) {
      account.password = payload.newPassword;
    }

    return {
      message: 'Password updated successfully. Please sign in with your new password.',
    };
  },

  async logout(): Promise<void> {
    await delay(200);
    activeMockSessionUser = null;
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    await delay(150);
    return activeMockSessionUser;
  },
};