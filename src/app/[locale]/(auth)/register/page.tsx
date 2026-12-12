import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {RegisterClient} from '@/components/auth/register-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Auth'});
  return {
    title: t('createAccount'),
    description: t('loginSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/register`,
      languages: {fa: '/fa/register', en: '/en/register'},
    },
  };
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <RegisterClient />;
}
