'use client';

import {Check, Copy, Share2} from 'lucide-react';
import {useState} from 'react';
import {useLocale} from 'next-intl';
import {toast} from 'sonner';
import type {AppLocale} from '@/i18n/routing';

export function ShareButton() {
  const locale = useLocale() as AppLocale;
  const [copied, setCopied] = useState(false);

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(locale === 'fa' ? 'لینک کپی شد' : 'Link copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(locale === 'fa' ? 'کپی لینک ممکن نشد' : 'Could not copy the link');
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="mk-media flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/80 backdrop-blur-md transition hover:border-white/30 hover:text-white"
      aria-label={locale === 'fa' ? 'اشتراک‌گذاری' : 'Share'}
    >
      {copied ? <Check className="size-4 text-emerald-400" /> : <Share2 className="size-4" />}
    </button>
  );
}
