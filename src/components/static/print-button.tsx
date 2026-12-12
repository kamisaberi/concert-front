'use client';

import {Printer} from 'lucide-react';
import {useLocale} from 'next-intl';
import type {AppLocale} from '@/i18n/routing';

export function PrintButton({label}: {label: string}) {
  const locale = useLocale() as AppLocale;
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.03] px-3 py-1.5 text-[9px] text-muted transition hover:border-white/20 hover:text-ink"
    >
      <Printer className="size-3" />
      {label || (locale === 'fa' ? 'چاپ این صفحه' : 'Print this page')}
    </button>
  );
}
