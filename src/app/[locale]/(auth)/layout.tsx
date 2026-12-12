import type {ReactNode} from 'react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Logo} from '@/components/brand/logo';
import {LanguageSwitcher} from '@/components/site/language-switcher';
import {AuthVisual} from '@/components/auth/auth-visual';
import type {AppLocale} from '@/i18n/routing';

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Auth'});
  const isFa = locale === 'fa';

  return (
    <div className="storefront-shell relative flex min-h-screen flex-col overflow-hidden bg-canvas">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.12),transparent_55%)]" />
      <div className="pointer-events-none absolute -bottom-40 end-0 size-[480px] rounded-full bg-rose-500/[.04] blur-3xl" />

      <header className="container-page relative z-10 flex h-20 items-center justify-between">
        <Logo locale={locale} />
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-medium text-muted transition hover:text-ink sm:flex"
          >
            {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
            {t('backHome')}
          </Link>
          <LanguageSwitcher compact />
        </div>
      </header>

      <main className="container-page relative z-10 grid flex-1 items-stretch gap-8 pb-6 pt-2 lg:grid-cols-[1.02fr_.98fr]">
        <div className="mx-auto flex w-full max-w-[460px] flex-col justify-center px-1 py-4 sm:px-4">
          {children}
        </div>
        <AuthVisual locale={locale} />
      </main>

      <footer className="container-page relative z-10 flex flex-col items-center justify-between gap-2 border-t border-line-soft py-5 text-[9px] text-zinc-600 sm:flex-row">
        <p>{isFa ? '© ۱۴۰۵ آریوتیک — نسخه نمایشی' : '© 2026 Aryotik — demo build'}</p>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="transition hover:text-zinc-400">
            {isFa ? 'قوانین' : 'Terms'}
          </Link>
          <Link href="/privacy" className="transition hover:text-zinc-400">
            {isFa ? 'حریم خصوصی' : 'Privacy'}
          </Link>
          <Link href="/support" className="transition hover:text-zinc-400">
            {isFa ? 'پشتیبانی' : 'Support'}
          </Link>
        </div>
      </footer>
    </div>
  );
}
