import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccountTicketsClient} from '@/components/account/account-tickets-client';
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
    title: t('ticketsTitle'),
    description: t('ticketsSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/account/tickets`,
      languages: {fa: '/fa/account/tickets', en: '/en/account/tickets'},
    },
  };
}

export default async function AccountTicketsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <AccountTicketsClient />;
}
