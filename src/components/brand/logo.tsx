import Link from 'next/link';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function LogoMark({className}: {className?: string}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 text-white shadow-[0_10px_30px_-12px_rgba(225,29,72,.9)]',
        className,
      )}
    >
      <svg viewBox="0 0 36 36" fill="none" className="size-full">
        {/* Aryotik monogram — a lifted "A" peak under a spotlight spark */}
        <path
          d="M10.2 27 18 9.6 25.8 27"
          stroke="white"
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M13.1 20.3h9.8" stroke="white" strokeWidth="2.9" strokeLinecap="round" />
        <path
          d="M12.3 29.4h11.4"
          stroke="white"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity=".5"
        />
        <path
          d="M26.6 5.9l.78 2.52 2.52.78-2.52.78-.78 2.52-.78-2.52L23.3 9.2l2.52-.78z"
          fill="#FDE68A"
        />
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
      aria-label={locale === 'fa' ? 'آریوتیک — صفحه اصلی' : 'Aryotik — Home'}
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
            {locale === 'fa' ? 'آریوتیک' : 'Aryotik'}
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
