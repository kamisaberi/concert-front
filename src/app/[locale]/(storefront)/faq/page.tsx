import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {FaqClient} from '@/components/static/faq-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Static'});
  return {
    title: t('faqTitle'),
    description: t('faqSubtitle'),
    alternates: {
      canonical: `/${locale}/faq`,
      languages: {fa: '/fa/faq', en: '/en/faq'},
    },
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Static'});

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,.1),transparent_55%)]" />
        <div className="container-page relative py-12 sm:py-14">
          <p className="eyebrow">{t('faqEyebrow')}</p>
          <h1 className="section-heading mt-4">{t('faqTitle')}</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{t('faqSubtitle')}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-400/[.06] px-3 py-1.5 text-[9px] text-emerald-300/90">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            {locale === 'fa' ? 'میانگین پاسخ‌گویی: زیر ۴ دقیقه' : 'Average first reply: under 4 minutes'}
          </p>
        </div>
      </section>

      <div className="container-page py-9">
        <FaqClient />
      </div>
    </div>
  );
}
