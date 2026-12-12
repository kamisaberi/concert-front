import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccountOrdersClient} from '@/components/account/account-orders-client';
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
    title: t('ordersTitle'),
    description: t('ordersSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/account/orders`,
      languages: {fa: '/fa/account/orders', en: '/en/account/orders'},
    },
  };
}

export default async function AccountOrdersPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <AccountOrdersClient />;
}
