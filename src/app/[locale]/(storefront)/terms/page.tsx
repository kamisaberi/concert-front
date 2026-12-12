import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {LegalPage} from '@/components/static/legal-page';
import {termsSections} from '@/data/static-content';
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
    title: t('termsTitle'),
    alternates: {
      canonical: `/${locale}/terms`,
      languages: {fa: '/fa/terms', en: '/en/terms'},
    },
  };
}

export default async function TermsPage({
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
      eyebrow={t('termsEyebrow')}
      title={t('termsTitle')}
      updated={t('termsUpdated')}
      intro={
        locale === 'fa'
          ? 'این قوانین رابطه میان شما، آریوتیک و برگزارکننده را روشن می‌کند. لطفاً پیش از خرید بلیت آن را بخوانید.'
          : 'These terms set out the relationship between you, Aryotik and the organizer. Please read them before buying a ticket.'
      }
      sections={termsSections}
    />
  );
}
