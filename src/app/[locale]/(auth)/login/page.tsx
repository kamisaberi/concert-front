import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {LoginClient} from '@/components/auth/login-client';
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
    title: t('loginTitle'),
    description: t('loginSubtitle'),
    robots: {index: false, follow: false},
    alternates: {
      canonical: `/${locale}/login`,
      languages: {fa: '/fa/login', en: '/en/login'},
    },
  };
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <LoginClient />;
}
