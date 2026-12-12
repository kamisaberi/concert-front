import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {ScannerClient} from '@/components/scanner/scanner-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Scanner'});
  return {
    title: t('scanTitle'),
    description: t('loginSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/scanner`,
      languages: {
        fa: '/fa/scanner',
        en: '/en/scanner',
        'x-default': '/fa/scanner',
      },
    },
  };
}

export default async function ScannerPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <ScannerClient />;
}
