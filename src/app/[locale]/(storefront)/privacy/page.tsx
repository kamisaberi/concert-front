import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {LegalPage} from '@/components/static/legal-page';
import {privacySections} from '@/data/static-content';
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
    title: t('privacyTitle'),
    alternates: {
      canonical: `/${locale}/privacy`,
      languages: {fa: '/fa/privacy', en: '/en/privacy'},
    },
  };
}

export default async function PrivacyPage({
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
      eyebrow={locale === 'fa' ? 'اعتماد شما' : 'Your trust'}
      title={t('privacyTitle')}
      updated={t('termsUpdated')}
      intro={
        locale === 'fa'
          ? 'این سیاست توضیح می‌دهد چه داده‌ای جمع می‌کنیم، چرا به آن نیاز داریم و چطور از آن محافظت می‌کنیم.'
          : 'This policy explains what data we collect, why we need it and how we protect it.'
      }
      sections={privacySections}
    />
  );
}
