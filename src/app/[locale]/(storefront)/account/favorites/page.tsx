import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccountFavoritesClient} from '@/components/account/account-favorites-client';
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
    title: t('favoritesTitle'),
    description: t('favoritesSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/account/favorites`,
      languages: {fa: '/fa/account/favorites', en: '/en/account/favorites'},
    },
  };
}

export default async function AccountFavoritesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <AccountFavoritesClient />;
}
