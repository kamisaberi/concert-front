import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {GatewayClient} from '@/components/checkout/gateway-client';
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
    title: t('paymentTitle'),
    robots: {index: false, follow: false},
  };
}

export default async function GatewayPage({
  searchParams,
}: {
  searchParams: Promise<{id?: string}>;
}) {
  const {id} = await searchParams;
  return <GatewayClient orderId={id} />;
}
