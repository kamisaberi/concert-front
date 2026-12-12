import Link from 'next/link';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function LogoMark({className}: {className?: string}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand text-white shadow-[0_10px_30px_-12px_rgba(225,29,72,.9)]',
        className,
      )}
    >
      <svg viewBox="0 0 36 36" fill="none" className="size-full">
        <path
          d="M9 25.5V12.4c0-1.4 1.7-2.1 2.7-1.1l6.3 6.3 6.3-6.3c1-1 2.7-.3 2.7 1.1v13.1"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 29h18"
          stroke="white"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity=".55"
        />
        <circle cx="27" cy="9" r="2.2" fill="#FDE68A" />
      </svg>
    </span>
  );
}

export function Logo({
  locale,
  compact = false,
  className,
  invert = false,
}: {
  locale: AppLocale;
  compact?: boolean;
  className?: string;
  invert?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label={locale === 'fa' ? 'ملوتیک — صفحه اصلی' : 'Melotik — Home'}
      className={cn('group flex items-center gap-2.5', className)}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-3" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[1.06rem] font-extrabold tracking-tight',
              invert ? 'text-zinc-950' : 'text-ink',
              locale === 'fa' && 'font-sans text-[1.15rem] font-black tracking-normal',
            )}
          >
            {locale === 'fa' ? 'ملوتیک' : 'Melotik'}
          </span>
          <span
            className={cn(
              'mt-1 text-[9px] font-medium tracking-[0.19em] uppercase',
              invert ? 'text-zinc-500' : 'text-muted-2',
              locale === 'fa' && 'tracking-normal',
            )}
          >
            {locale === 'fa' ? 'شب‌های شهر' : 'Live & loud'}
          </span>
        </span>
      )}
    </Link>
  );
}
