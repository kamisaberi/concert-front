import type {AppLocale} from '@/i18n/routing';

export function isLocale(value: string | undefined): value is AppLocale {
  return value === 'fa' || value === 'en';
}

export function dirFor(locale: AppLocale): 'rtl' | 'ltr' {
  return locale === 'fa' ? 'rtl' : 'ltr';
}

export function oppositeLocale(locale: AppLocale): AppLocale {
  return locale === 'fa' ? 'en' : 'fa';
}
