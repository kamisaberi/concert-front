import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccountOverview} from '@/components/account/account-overview';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Account'});
  return {
    title: t('title'),
    description: t('subtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/account`,
      languages: {fa: '/fa/account', en: '/en/account'},
    },
  };
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <AccountOverview />;
}
