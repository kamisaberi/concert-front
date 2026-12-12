'use client';

import {useEffect, useRef} from 'react';
import {toEnglishDigits} from '@/lib/format';
import {cn} from '@/lib/cn';

export function OtpInput({
  value,
  onChange,
  error,
  disabled,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  label: string;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!disabled) refs.current[0]?.focus();
  }, [disabled]);

  function setDigit(index: number, raw: string) {
    const digits = toEnglishDigits(raw).replace(/\D/g, '');
    if (!digits) {
      const next = value.split('');
      next[index] = '';
      onChange(next.join('').slice(0, 4));
      return;
    }

    const chars = value.padEnd(4, ' ').split('');
    let cursor = index;
    for (const digit of digits.slice(0, 4 - index)) {
      chars[cursor] = digit;
      cursor += 1;
    }
    onChange(chars.join('').replace(/\s/g, '').slice(0, 4));
    const focusIndex = Math.min(cursor, 3);
    window.setTimeout(() => refs.current[focusIndex]?.focus(), 0);
  }

  return (
    <div>
      <div dir="ltr" className="flex justify-center gap-2.5" role="group" aria-label={label}>
        {[0, 1, 2, 3].map((index) => (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={value[index] ?? ''}
            disabled={disabled}
            aria-label={`${label} ${index + 1}`}
            aria-invalid={Boolean(error)}
            onChange={(event) => setDigit(index, event.target.value)}
            onPaste={(event) => {
              event.preventDefault();
              const pasted = toEnglishDigits(event.clipboardData.getData('text'))
                .replace(/\D/g, '')
                .slice(0, 4);
              if (pasted) {
                onChange(pasted);
                window.setTimeout(() => refs.current[Math.min(pasted.length, 3)]?.focus(), 0);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !value[index] && index > 0) {
                refs.current[index - 1]?.focus();
              }
              if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
              if (event.key === 'ArrowRight' && index < 3) refs.current[index + 1]?.focus();
            }}
            className={cn(
              'h-14 w-12 rounded-xl border bg-surface-2 text-center font-mono text-xl font-bold text-ink outline-none transition',
              error
                ? 'border-rose-500/50 focus:border-rose-400'
                : 'border-line focus:border-rose-400/60 focus:bg-surface-3',
              disabled && 'opacity-60',
            )}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2.5 text-center text-[10px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
