import { z } from 'zod';
import { PASSWORD_RULES } from '@/features/auth/constants/auth.constants';
import { isValidEmail, isValidEmailOrMobile, isValidMobile } from '@/features/auth/utils/auth.utils';

const identifierSchema = z
  .string()
  .trim()
  .min(1, 'Email address or mobile number is required.')
  .refine(isValidEmailOrMobile, 'Enter a valid email address or mobile number.');

const strongPasswordSchema = z
  .string()
  .min(
    PASSWORD_RULES.minLength,
    `Password must be at least ${PASSWORD_RULES.minLength} characters.`
  )
  .max(PASSWORD_RULES.maxLength, `Password must be ${PASSWORD_RULES.maxLength} characters or fewer.`)
  .refine((val) => /[A-Z]/.test(val), 'Password must include at least one uppercase letter.')
  .refine((val) => /[a-z]/.test(val), 'Password must include at least one lowercase letter.')
  .refine((val) => /\d/.test(val), 'Password must include at least one number.')
  .refine(
    (val) => /[^A-Za-z0-9]/.test(val),
    'Password must include at least one special character.'
  );

export const passwordLoginSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

export type PasswordLoginFormValues = z.infer<typeof passwordLoginSchema>;

export const otpRequestSchema = z.object({
  identifier: identifierSchema,
});

export type OtpRequestFormValues = z.infer<typeof otpRequestSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .refine(isValidEmail, 'Enter a valid email address.'),
    mobile: z
      .string()
      .trim()
      .min(1, 'Mobile number is required.')
      .refine(isValidMobile, 'Enter a valid mobile number.'),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the terms and conditions to continue.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  identifier: identifierSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export function createOtpVerificationSchema(length: number) {
  return z.object({
    otp: z
      .string()
      .trim()
      .length(length, `Enter the ${length}-digit verification code.`)
      .refine((val) => new RegExp(`^\\d{${length}}$`).test(val), 'Verification code must contain only digits.'),
  });
}

export type OtpVerificationFormValues = { otp: string };

export const resetPasswordSchema = z
  .object({
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'New passwords do not match.',
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;