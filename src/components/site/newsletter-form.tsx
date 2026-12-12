'use client';

import {Check, Loader2, Send} from 'lucide-react';
import {useState} from 'react';
import {useLocale} from 'next-intl';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function NewsletterForm({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const locale = useLocale() as AppLocale;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.includes('@')) {
      toast.error(locale === 'fa' ? 'ایمیل معتبر وارد کنید' : 'Enter a valid email');
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    setLoading(false);
    setDone(true);
    toast.success(
      locale === 'fa'
        ? 'عضویت شما ثبت شد — اولین خبر با شماست'
        : 'You are on the list — we will be in touch',
    );
  }

  if (done) {
    return (
      <div
        className={cn(
          'flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[.08] px-4 py-3 text-xs text-emerald-200',
          className,
        )}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15">
          <Check className="size-3.5" />
        </span>
        <span>
          {locale === 'fa'
            ? 'ثبت شد. صندلی‌های خوب را اول به شما خبر می‌دهیم.'
            : 'Subscribed. The good seats go to your inbox first.'}
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={cn('flex w-full max-w-md items-center gap-2', className)}>
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder={locale === 'fa' ? 'ایمیل شما' : 'Your email address'}
        aria-label={locale === 'fa' ? 'ایمیل' : 'Email'}
        className={cn(
          'input-base h-11 min-w-0 flex-1 !rounded-xl',
          compact ? 'border-white/10 bg-white/[.04]' : '',
        )}
        dir="ltr"
      />
      <button
        type="submit"
        disabled={loading}
        className={cn('btn-base btn-primary h-11 shrink-0 !rounded-xl !px-4')}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4 rtl:rotate-180" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {locale === 'fa' ? 'عضویت' : 'Subscribe'}
        </span>
      </button>
    </form>
  );
}
