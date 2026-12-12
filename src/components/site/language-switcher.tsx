'use client';

import {Suspense} from 'react';
import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';
import {useSearchParams} from 'next/navigation';
import {cn} from '@/lib/cn';
import {oppositeLocale} from '@/lib/locale';
import type {AppLocale} from '@/i18n/routing';

function LanguageSwitcherInner({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  function switchLocale() {
    const next = oppositeLocale(locale);
    const query = Object.fromEntries(searchParams.entries());
    router.replace({pathname, query}, {locale: next});
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={switchLocale}
        aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر به فارسی'}
        className={cn(
          'flex size-9 items-center justify-center rounded-full border border-line bg-surface text-[10px] font-bold uppercase tracking-wide text-muted transition hover:border-white/25 hover:text-ink',
          className,
        )}
      >
        {locale === 'fa' ? 'EN' : 'FA'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      className={cn(
        'flex h-9 items-center gap-0.5 rounded-full border border-line bg-surface p-0.5 text-[10px] font-bold uppercase',
        className,
      )}
      aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر به فارسی'}
    >
      <span
        className={cn(
          'flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 transition',
          locale === 'fa' ? 'bg-white/10 text-ink' : 'text-muted-2',
        )}
      >
        FA
      </span>
      <span
        className={cn(
          'flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 transition',
          locale === 'en' ? 'bg-white/10 text-ink' : 'text-muted-2',
        )}
      >
        EN
      </span>
    </button>
  );
}

export function LanguageSwitcher({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <Suspense
        fallback={
          <span
            aria-hidden="true"
            className={cn(
              'flex size-9 items-center justify-center rounded-full border border-line bg-surface',
              className,
            )}
          />
        }
      >
        <LanguageSwitcherInner compact className={className} />
      </Suspense>
    );
  }

  return (
    <Suspense
      fallback={
        <span
          aria-hidden="true"
          className={cn(
            'flex h-9 w-[4.25rem] items-center rounded-full border border-line bg-surface',
            className,
          )}
        />
      }
    >
      <LanguageSwitcherInner className={className} />
    </Suspense>
  );
}
