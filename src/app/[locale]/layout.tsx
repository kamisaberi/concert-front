import type {Metadata, Viewport} from 'next';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import type {ReactNode} from 'react';
import {routing, type AppLocale} from '@/i18n/routing';
import {dirFor} from '@/lib/locale';
import {inter, jakarta, jetbrains, vazirmatn} from '@/lib/fonts';
import {Providers} from '@/components/providers';
import '../globals.css';

const themeInitScript = `(function(){try{var raw=localStorage.getItem('aryotik-theme');var theme='light';if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.state&&parsed.state.theme){theme=parsed.state.theme;}}document.documentElement.dataset.theme=theme;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#f6f7f9',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = (hasLocale(routing.locales, rawLocale) ? rawLocale : 'fa') as AppLocale;
  const t = await getTranslations({locale, namespace: 'Meta'});

  return {
    metadataBase: new URL('https://aryotik.com'),
    title: {
      default: t('homeTitle'),
      template: locale === 'fa' ? '%s | آریوتیک' : '%s | Aryotik',
    },
    description: t('homeDescription'),
    applicationName: locale === 'fa' ? 'آریوتیک' : 'Aryotik',
    icons: {
      icon: '/icon.svg',
      shortcut: '/icon.svg',
    },
    openGraph: {
      type: 'website',
      siteName: locale === 'fa' ? 'آریوتیک' : 'Aryotik',
      title: t('homeTitle'),
      description: t('homeDescription'),
      locale: locale === 'fa' ? 'fa_IR' : 'en_US',
      alternateLocale: locale === 'fa' ? 'en_US' : 'fa_IR',
      images: [{url: '/images/og-default.jpg', width: 1200, height: 630}],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('homeTitle'),
      description: t('homeDescription'),
      images: ['/images/og-default.jpg'],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fa: '/fa',
        en: '/en',
        'x-default': '/fa',
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const dir = dirFor(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${vazirmatn.variable} ${inter.variable} ${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Executes during HTML parsing (no flash). The wrapper's innerHTML keeps React from reconciling the script tag on the client. */}
        <div
          suppressHydrationWarning
          dangerouslySetInnerHTML={{__html: `<script>${themeInitScript}</script>`}}
        />
        <NextIntlClientProvider>
          <Providers locale={locale} dir={dir}>
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
