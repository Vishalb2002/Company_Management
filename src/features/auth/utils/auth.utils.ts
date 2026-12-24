const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts international E.164 or 10-15 digit phone numbers (strips spaces/dashes/parens)
const MOBILE_REGEX = /^\+?[1-9]\d{7,14}$/;

export function normalizeMobile(raw: string): string {
  return raw.replace(/[\s()-]/g, '').trim();
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidMobile(value: string): boolean {
  const cleaned = normalizeMobile(value);
  return MOBILE_REGEX.test(cleaned);
}

export function isValidEmailOrMobile(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return isValidEmail(trimmed) || isValidMobile(trimmed);
}

export function maskIdentifier(identifier: string): string {
  const trimmed = identifier.trim();
  if (isValidEmail(trimmed)) {
    const [local, domain] = trimmed.split('@');
    const visiblePrefix = local.slice(0, 2);
    return `${visiblePrefix}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
  }
  const cleaned = normalizeMobile(trimmed);
  if (cleaned.length <= 4) return '****';
  return `${cleaned.slice(0, 2)}${'*'.repeat(Math.max(3, cleaned.length - 4))}${cleaned.slice(-2)}`;
}