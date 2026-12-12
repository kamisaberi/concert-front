import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {LegalPage} from '@/components/static/legal-page';
import {refundSections} from '@/data/static-content';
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
    title: t('refundTitle'),
    alternates: {
      canonical: `/${locale}/refunds`,
      languages: {fa: '/fa/refunds', en: '/en/refunds'},
    },
  };
}

export default async function RefundsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Static'});

  return (
    <LegalPage
      eyebrow={t('refundEyebrow')}
      title={t('refundTitle')}
      updated={t('termsUpdated')}
      intro={
        locale === 'fa'
          ? 'شفافیت مالی بخشی از اعتماد است. این صفحه توضیح می‌دهد در هر سناریو چه اتفاقی برای پرداخت شما می‌افتد.'
          : 'Financial clarity is part of trust. This page explains what happens to your payment in each scenario.'
      }
      sections={refundSections}
    />
  );
}
