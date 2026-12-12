import type {ReactNode} from 'react';
import {LockKeyhole, ShieldCheck} from 'lucide-react';
import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {Logo} from '@/components/brand/logo';
import {LanguageSwitcher} from '@/components/site/language-switcher';
import type {AppLocale} from '@/i18n/routing';

export default async function CheckoutLayout({children}: {children: ReactNode}) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('Checkout');

  return (
    <div className="checkout-shell flex min-h-screen flex-col bg-[#09090b]">
      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#09090b]/85 backdrop-blur-xl">
        <div className="container-content flex h-16 items-center justify-between gap-4">
          <Logo locale={locale} />
          <div className="hidden items-center gap-2 text-[10px] font-medium text-zinc-500 sm:flex">
            <ShieldCheck className="size-4 text-emerald-400" />
            {t('secureCheckout')}
            <span className="mx-1 h-3 w-px bg-white/10" />
            <LockKeyhole className="size-3.5 text-zinc-600" />
            <span dir="ltr" className="font-mono">
              TLS 1.3
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[.06]">
        <div className="container-content flex flex-col items-center justify-between gap-3 py-5 text-[10px] text-zinc-600 sm:flex-row">
          <p>{locale === 'fa' ? 'پرداخت امن توسط شبکه شاپرک' : 'Secure payments powered by Shaparak'}</p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="transition hover:text-zinc-300">
              {locale === 'fa' ? 'قوانین فروش' : 'Sales terms'}
            </Link>
            <Link href="/privacy" className="transition hover:text-zinc-300">
              {locale === 'fa' ? 'حریم خصوصی' : 'Privacy'}
            </Link>
            <span className="font-mono text-zinc-700">© 1405 / 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
