import type {ReactNode} from 'react';
import {ArrowLeft, ArrowRight, FileText, ShieldCheck} from 'lucide-react';
import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PrintButton} from './print-button';
import type {LocalizedText} from '@/lib/types';
import type {AppLocale} from '@/i18n/routing';

export interface LegalSection {
  title: LocalizedText;
  body: LocalizedText;
}

export async function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
  children?: ReactNode;
}) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('Static');

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.09),transparent_55%)]" />
        <div className="container-page relative py-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="section-heading mt-4">{title}</h1>
          {intro && <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{intro}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-[9px] text-muted-2">
              <FileText className="size-3.5" />
              {updated}
            </span>
            <PrintButton label={t('print')} />
            <span className="flex items-center gap-1.5 text-[9px] text-emerald-300/70">
              <ShieldCheck className="size-3.5" />
              {t('trustText')}
            </span>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[220px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-2">
            {t('inThisPage')}
          </p>
          <nav className="mt-3 space-y-0.5">
            {sections.map((section, index) => (
              <a
                key={section.title.en}
                href={`#section-${index + 1}`}
                className="block rounded-lg px-2.5 py-1.5 text-[10px] leading-5 text-muted transition hover:bg-white/[.04] hover:text-ink"
              >
                {section.title[locale]}
              </a>
            ))}
          </nav>
          <div className="mt-5 rounded-xl border border-line bg-surface p-3.5">
            <p className="text-[10px] font-semibold text-ink">{t('questions')}</p>
            <p className="mt-1 text-[9px] leading-5 text-muted">
              {locale === 'fa'
                ? 'تیم ما هر روز از ۹ صبح تا ۹ شب پاسخ می‌دهد.'
                : 'Our team replies every day from 9am to 9pm.'}
            </p>
            <Link
              href="/contact"
              className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-medium text-rose-300 hover:text-rose-200"
            >
              {t('faqContact')}
              {locale === 'fa' ? <ArrowLeft className="size-3" /> : <ArrowRight className="size-3" />}
            </Link>
          </div>
        </aside>

        <article className="min-w-0 max-w-3xl">
          <div className="space-y-8">
            {sections.map((section, index) => (
              <section key={section.title.en} id={`section-${index + 1}`} className="scroll-mt-24">
                <h2 className="flex items-baseline gap-2.5 font-display text-lg font-bold text-ink">
                  <span className="font-mono text-[10px] font-normal text-rose-300/80">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {section.title[locale]}
                </h2>
                <p className="mt-2.5 text-[12px] leading-8 text-muted">{section.body[locale]}</p>
              </section>
            ))}
          </div>
          {children}
          <div className="mt-10 rounded-2xl border border-line bg-surface p-5">
            <p className="text-[11px] font-semibold text-ink">
              {locale === 'fa' ? 'سؤال دیگری دارید؟' : 'Still have a question?'}
            </p>
            <p className="mt-1 text-[10px] leading-6 text-muted">
              {locale === 'fa'
                ? 'با ذکر شماره سفارش با پشتیبانی تماس بگیرید تا سریع‌تر کمک کنیم.'
                : 'Contact support with your order number so we can help faster.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/contact" className="btn-base btn-primary !h-9 !text-[10px]">
                {t('faqContact')}
              </Link>
              <Link href="/faq" className="btn-base btn-outline !h-9 !text-[10px]">
                {locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'}
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
