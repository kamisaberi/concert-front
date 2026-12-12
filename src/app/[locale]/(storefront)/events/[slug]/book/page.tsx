import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {BookingClient} from '@/components/booking/booking-client';
import {events, getEvent, getShowtime} from '@/data/catalog';
import type {AppLocale} from '@/i18n/routing';

export function generateStaticParams() {
  return events.flatMap((event) =>
    (['fa', 'en'] as const).map((locale) => ({locale, slug: event.slug})),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  const event = getEvent(slug);
  const t = await getTranslations({locale, namespace: 'Booking'});
  return {
    title: event ? `${t('title')} — ${event.title[locale]}` : t('title'),
    robots: {index: false, follow: false},
  };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: string; slug: string}>;
  searchParams: Promise<{showtime?: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const {showtime: showtimeId} = await searchParams;
  const locale = rawLocale as AppLocale;
  const event = getEvent(slug);
  if (!event) notFound();

  const showtime =
    (showtimeId ? getShowtime(event, showtimeId) : undefined) ??
    event.showtimes.find((item) => !item.soldOut) ??
    event.showtimes[0];
  if (!showtime) notFound();

  return <BookingClient event={event} showtime={showtime} />;
}
