import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {BookingClient} from '@/components/booking/booking-client';
import {events} from '@/data/catalog';
import {loadAvailability, loadEvent} from '@/lib/api-server';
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
  const event = await loadEvent(slug);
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
  const event = await loadEvent(slug);
  if (!event) notFound();

  const showtime =
    (showtimeId
      ? event.showtimes.find((item) => item.id === String(showtimeId))
      : undefined) ??
    event.showtimes.find((item) => !item.soldOut) ??
    event.showtimes[0];
  if (!showtime) notFound();

  const availability = await loadAvailability(showtime.id);

  return (
    <BookingClient
      key={showtime.id}
      event={event}
      showtime={showtime}
      availability={availability}
    />
  );
}
