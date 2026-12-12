import {format as formatGregorian} from 'date-fns';
import {enUS} from 'date-fns/locale';
import {format as formatJalali} from 'date-fns-jalali';
import {faIR} from 'date-fns-jalali/locale';
import type {Locale, LocalizedList, LocalizedText} from './types';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

export function localizeDigits(value: string | number, locale: Locale): string {
  return locale === 'fa' ? toPersianDigits(value) : String(value);
}

export function pick(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function pickList(text: LocalizedList, locale: Locale): string[] {
  return text[locale];
}

function toDate(date: string | Date): Date {
  if (date instanceof Date) return date;
  return new Date(date.length === 10 ? `${date}T12:00:00` : date);
}

export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
    maximumFractionDigits: 1,
    ...options,
  }).format(value);
}

export function formatPrice(value: number, locale: Locale): string {
  return formatNumber(value, locale);
}

export function formatToman(
  value: number,
  locale: Locale,
  opts?: {withCurrency?: boolean; compact?: boolean},
): string {
  const {withCurrency = true, compact = false} = opts ?? {};
  const number = compact
    ? formatNumber(value, locale, {
        notation: 'compact',
        maximumFractionDigits: 1,
      })
    : formatNumber(value, locale);
  if (!withCurrency) return number;
  return locale === 'fa' ? `${number} تومان` : `${number} Toman`;
}

export function formatPercent(value: number, locale: Locale): string {
  return locale === 'fa'
    ? `${toPersianDigits(value)}٪`
    : `${value}%`;
}

export function formatDate(
  date: string | Date,
  locale: Locale,
  variant: 'long' | 'short' | 'medium' | 'day' | 'month' | 'full' = 'long',
): string {
  const parsed = toDate(date);
  if (locale === 'fa') {
    const patterns: Record<typeof variant, string> = {
      long: 'd MMMM yyyy',
      short: 'yyyy/MM/dd',
      medium: 'd MMM yyyy',
      day: 'd',
      month: 'MMMM',
      full: 'EEEE، d MMMM yyyy',
    };
    return toPersianDigits(formatJalali(parsed, patterns[variant], {locale: faIR}));
  }
  const patterns: Record<typeof variant, string> = {
    long: 'MMM d, yyyy',
    short: 'yyyy-MM-dd',
    medium: 'MMM d, yyyy',
    day: 'd',
    month: 'MMMM',
    full: 'EEEE, MMMM d, yyyy',
  };
  return formatGregorian(parsed, patterns[variant], {locale: enUS});
}

export function formatWeekday(date: string | Date, locale: Locale): string {
  const parsed = toDate(date);
  return locale === 'fa'
    ? toPersianDigits(formatJalali(parsed, 'EEEE', {locale: faIR}))
    : formatGregorian(parsed, 'EEEE', {locale: enUS});
}

export function formatMonthDay(date: string | Date, locale: Locale): string {
  const parsed = toDate(date);
  return locale === 'fa'
    ? toPersianDigits(formatJalali(parsed, 'd MMMM', {locale: faIR}))
    : formatGregorian(parsed, 'MMM d', {locale: enUS});
}

export function formatTime(time: string, locale: Locale): string {
  return localizeDigits(time, locale);
}

export function formatDuration(minutes: number, locale: Locale): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (locale === 'fa') {
    if (hours === 0) return `${toPersianDigits(mins)} دقیقه`;
    if (mins === 0) return `${toPersianDigits(hours)} ساعت`;
    return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(mins)} دقیقه`;
  }
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function formatCountdown(seconds: number, locale: Locale): string {
  const safe = Math.max(0, seconds);
  const mm = Math.floor(safe / 60)
    .toString()
    .padStart(2, '0');
  const ss = Math.floor(safe % 60)
    .toString()
    .padStart(2, '0');
  return locale === 'fa' ? toPersianDigits(`${mm}:${ss}`) : `${mm}:${ss}`;
}

export function formatCompact(value: number, locale: Locale): string {
  return formatNumber(value, locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
}

export function formatFollowers(value: number, locale: Locale): string {
  if (value >= 1_000_000) {
    return locale === 'fa'
      ? `${formatNumber(value / 1_000_000, locale)} میلیون`
      : `${formatNumber(value / 1_000_000, locale)}M`;
  }
  if (value >= 1_000) {
    return locale === 'fa'
      ? `${formatNumber(value / 1_000, locale)} هزار`
      : `${formatNumber(value / 1_000, locale)}K`;
  }
  return formatNumber(value, locale);
}

export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
