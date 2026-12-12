import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {CheckoutClient} from '@/components/checkout/checkout-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Checkout'});
  return {
    title: t('checkoutTitle'),
    robots: {index: false, follow: false},
  };
}

export default function CheckoutPage() {
  return <CheckoutClient />;
}
