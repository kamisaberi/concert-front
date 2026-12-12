import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccountProfileClient} from '@/components/account/account-profile-client';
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
    title: t('profileTitle'),
    description: t('profileSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/account/profile`,
      languages: {fa: '/fa/account/profile', en: '/en/account/profile'},
    },
  };
}

export default async function AccountProfilePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <AccountProfileClient />;
}
