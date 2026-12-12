import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {ResultClient} from '@/components/checkout/result-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Payment'});
  return {
    title: t('orderNumber'),
    robots: {index: false, follow: false},
  };
}

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<{status?: string; order?: string; reason?: string}>;
}) {
  const {status: rawStatus, order, reason} = await searchParams;
  const status =
    rawStatus === 'pending' || rawStatus === 'failed' ? rawStatus : 'success';
  return <ResultClient orderId={order} status={status} reason={reason} />;
}
