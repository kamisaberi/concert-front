import {ArrowLeft, ArrowRight, Search} from 'lucide-react';
import {getLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {Logo} from '@/components/brand/logo';
import type {AppLocale} from '@/i18n/routing';

export default async function LocaleNotFound() {
  const locale = (await getLocale()) as AppLocale;

  return (
    <div className="storefront-shell flex min-h-screen flex-col items-center justify-center px-6">
      <Logo locale={locale} />
      <div className="mt-12 w-full max-w-lg text-center">
        <p className="font-display text-[8rem] font-black leading-none tracking-tighter text-white/[.06]">
          404
        </p>
        <p className="eyebrow -mt-8 justify-center">
          {locale === 'fa' ? 'این صحنه خالی است' : 'This stage is empty'}
        </p>
        <h1 className="mt-4 text-3xl font-black text-white">
          {locale === 'fa' ? 'صفحه‌ای که دنبالش بودید پیدا نشد.' : 'We couldn’t find that page.'}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-zinc-500">
          {locale === 'fa'
            ? 'ممکن است بلیت این اجرا تمام شده باشد یا نشانی را اشتباه وارد کرده باشید.'
            : 'The show may have ended, or the address might be slightly off.'}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-base btn-primary w-full sm:w-auto">
            {locale === 'fa' ? 'بازگشت به خانه' : 'Back to home'}
            {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
          </Link>
          <Link href="/events" className="btn-base btn-outline w-full sm:w-auto">
            <Search className="size-4" />
            {locale === 'fa' ? 'کشف رویدادها' : 'Explore events'}
          </Link>
        </div>
      </div>
    </div>
  );
}
