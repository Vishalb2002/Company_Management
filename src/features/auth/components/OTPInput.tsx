// src/features/auth/components/OTPInput.tsx
import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

interface OTPInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  length?: number;
  disabled?: boolean;
  hasError?: boolean;
  idPrefix?: string;
}

export function OTPInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  hasError = false,
  idPrefix = 'otp-digit',
}: OTPInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const handleDigitChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join('').slice(0, length));
      return;
    }

    const next = [...digits];
    if (cleaned.length === 1) {
      next[index] = cleaned;
      const joined = next.join('').slice(0, length);
      onChange(joined);
      if (index < length - 1) {
        focusBox(index + 1);
      }
    } else {
      for (let i = 0; i < cleaned.length && index + i < length; i += 1) {
        next[index + i] = cleaned[i];
      }
      const joined = next.join('').slice(0, length);
      onChange(joined);
      focusBox(Math.min(length - 1, index + cleaned.length));
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        onChange(next.join(''));
        focusBox(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focusBox(Math.min(length - 1, pasted.length - 1));
  };

  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label="One-time password">
      {digits.map((digit, index) => (
        <input
          key={`${idPrefix}-${index}`}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          id={`${idPrefix}-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={hasError ? 'true' : 'false'}
          onChange={(e) => handleDigitChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          className={`h-12 w-11 rounded-lg border text-center text-base font-semibold text-slate-900 transition focus:outline-none focus:ring-2 sm:w-12 ${
            hasError
              ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 bg-white focus:border-slate-800 focus:ring-slate-200'
          } disabled:cursor-not-allowed disabled:bg-slate-100`}
        />
      ))}
    </div>
  );
}