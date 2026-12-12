import Image from 'next/image';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {
  Accessibility,
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  Clock,
  DoorOpen,
  ExternalLink,
  Languages,
  MapPin,
  Music2,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
  Video,
  VolumeX,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {Badge, EventStatusBadge} from '@/components/ui/badge';
import {FavoriteButton} from '@/components/ui/favorite-button';
import {ShareButton} from '@/components/event/share-button';
import {ShowtimeSelector} from '@/components/event/showtime-selector';
import {SectionHeader} from '@/components/site/section-header';
import {EventCard} from '@/components/site/event-card';
import {events, getCity, getLowestPrice} from '@/data/catalog';
import {loadArtist, loadEvent, loadEvents, loadVenue} from '@/lib/api-server';
import {
  formatDuration,
  formatMonthDay,
  formatNumber,
  formatToman,
  formatWeekday,
  pick,
} from '@/lib/format';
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
  if (!event) return {};
  const venue = event.venueSlug ? await loadVenue(event.venueSlug) : undefined;
  const title = pick(event.title, locale);
  const venueName = venue ? pick(venue.name, locale) : event.venueName ? pick(event.venueName, locale) : '';
  return {
    title,
    description: `${pick(event.subtitle, locale)} — ${formatMonthDay(event.date, locale)}، ${venueName}`,
    alternates: {
      canonical: `/${locale}/events/${event.slug}`,
      languages: {
        fa: `/fa/events/${event.slug}`,
        en: `/en/events/${event.slug}`,
      },
    },
    openGraph: {
      title,
      description: pick(event.subtitle, locale),
      images: [{url: event.banner, width: 1200, height: 630}],
      type: 'website',
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const event = await loadEvent(slug);
  if (!event) notFound();

  const t = await getTranslations('Event');
  const common = await getTranslations('Common');
  const [venue, artistResults, categoryEvents] = await Promise.all([
    event.venueSlug ? loadVenue(event.venueSlug) : Promise.resolve(undefined),
    Promise.all(event.artistSlugs.map((artistSlug) => loadArtist(artistSlug))),
    loadEvents({category: event.category, limit: 9}),
  ]);
  const lineup = artistResults.filter(
    (artist): artist is NonNullable<typeof artist> => Boolean(artist),
  );
  const city = getCity(event.city);
  const venueName = venue
    ? pick(venue.name, locale)
    : event.venueName
      ? pick(event.venueName, locale)
      : pick(city.name, locale);
  const related = categoryEvents
    .filter((item) => item.slug !== event.slug)
    .slice(0, 4);
  const gallery =
    event.gallery.length > 0 ? event.gallery : [event.image, event.banner, event.image];
  const lowest = getLowestPrice(event);
  const totalRemaining = event.tiers.reduce((sum, tier) => sum + tier.remaining, 0);
  const totalCapacity = event.tiers.reduce((sum, tier) => sum + tier.capacity, 0);
  const occupancy =
    totalCapacity > 0
      ? Math.max(0, Math.min(100, Math.round((1 - totalRemaining / totalCapacity) * 100)))
      : 0;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: pick(event.title, locale),
    description:
      event.description[locale].join(' ') || pick(event.subtitle, locale),
    startDate: `${event.date}T${event.showtimes[0]?.time ?? '20:00'}:00+03:30`,
    image: [event.banner],
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: venueName,
      address: {
        '@type': 'PostalAddress',
        addressLocality: pick(city.name, locale),
        streetAddress: venue ? pick(venue.address, locale) : '',
        addressCountry: 'IR',
      },
    },
    offers: {
      '@type': 'Offer',
      price: lowest,
      priceCurrency: 'IRR',
      availability:
        event.status === 'on-sale'
          ? 'https://schema.org/InStock'
          : event.status === 'sold-out'
            ? 'https://schema.org/SoldOut'
            : 'https://schema.org/PreOrder',
      url: `https://aryotik.com/${locale}/events/${event.slug}`,
    },
    organizer: {
      '@type': 'Organization',
      name: pick(event.organizer, locale),
    },
  };

  return (
    <div className="pb-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />

      <section className="mk-media relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={event.banner}
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,11,.96)_0%,rgba(9,9,11,.88)_38%,rgba(9,9,11,.55)_100%)] rtl:bg-[linear-gradient(-90deg,rgba(9,9,11,.96)_0%,rgba(9,9,11,.88)_38%,rgba(9,9,11,.55)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/40" />
          <div className="absolute inset-0 grain opacity-60" />
        </div>

        <div className="container-page relative pb-8 pt-5 sm:pt-6">
          <div className="flex items-center justify-between gap-4">
            <nav className="flex min-w-0 items-center gap-1.5 text-[10px] text-white/45">
              <Link href="/" className="transition hover:text-white">
                {locale === 'fa' ? 'خانه' : 'Home'}
              </Link>
              <ChevronLeft className="size-3 rtl:rotate-180" />
              <Link href="/events" className="transition hover:text-white">
                {locale === 'fa' ? 'رویدادها' : 'Events'}
              </Link>
              <ChevronLeft className="size-3 rtl:rotate-180" />
              <span className="truncate text-white/70">{pick(event.title, locale)}</span>
            </nav>
            <div className="flex items-center gap-2">
              <FavoriteButton slug={event.slug} locale={locale} />
              <ShareButton />
            </div>
          </div>

          <div className="mt-8 grid items-end gap-6 sm:grid-cols-[180px_1fr] lg:grid-cols-[230px_1fr] lg:gap-9">
            <div className="relative hidden aspect-[3/4] overflow-hidden rounded-2xl border border-white/15 shadow-float sm:block">
              <Image
                src={event.image}
                alt={pick(event.title, locale)}
                fill
                priority
                className="object-cover"
                sizes="230px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <span className="flex items-center justify-between rounded-lg border border-white/15 bg-black/35 px-2.5 py-1.5 text-[9px] text-white/80 backdrop-blur">
                  {locale === 'fa' ? 'بلیت رسمی' : 'Official ticket'}
                  <BadgeCheck className="size-3 text-emerald-400" />
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-base border border-white/15 bg-white/10 text-white backdrop-blur">
                  {event.category === 'cinema'
                    ? common('movies')
                    : event.category === 'theater'
                      ? common('theater')
                      : event.category === 'comedy'
                        ? common('comedy')
                        : event.category === 'festival'
                          ? common('festivals')
                          : event.category === 'celebrity'
                            ? common('celebrities')
                            : common('concerts')}
                </span>
                <EventStatusBadge event={event} locale={locale} />
                {event.premium && (
                  <Badge tone="gold">
                    <Sparkles className="size-2.5" />
                    {locale === 'fa' ? 'تجربه ویژه' : 'Premium'}
                  </Badge>
                )}
              </div>
              <h1 className="mt-4 max-w-3xl font-display text-3xl font-black leading-[1.15] tracking-[-0.035em] text-white sm:text-4xl lg:text-5xl">
                {pick(event.title, locale)}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/55">
                {pick(event.subtitle, locale)}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11px] text-white/55">
                <span className="flex items-center gap-1.5">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <strong className="font-semibold text-white">
                    {formatNumber(event.rating, locale)}
                  </strong>
                  <span>({formatNumber(event.reviewCount, locale)} {locale === 'fa' ? 'نظر' : 'reviews'})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-rose-300/80" />
                  {formatWeekday(event.date, locale)}، {formatMonthDay(event.date, locale)}
                </span>
                {venueName && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-rose-300/80" />
                    {venueName}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2 border-t border-white/10 pt-5 sm:grid-cols-4 lg:max-w-4xl">
            {[
              {
                icon: Ticket,
                label: locale === 'fa' ? 'شروع قیمت' : 'Starting at',
                value: formatToman(lowest, locale),
              },
              {
                icon: Clock,
                label: locale === 'fa' ? 'مدت' : 'Duration',
                value: formatDuration(event.duration, locale),
              },
              {
                icon: Users,
                label: locale === 'fa' ? 'رده سنی' : 'Age rating',
                value: `${formatNumber(event.ageRating, locale)}+`,
              },
              {
                icon: Music2,
                label: locale === 'fa' ? 'ژانر' : 'Genre',
                value: pick(event.genre, locale),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[.07] text-white/65">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[9px] text-white/40">{item.label}</span>
                    <span className="mt-0.5 block truncate text-[11px] font-medium text-white/90">
                      {item.value}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <section className="border-b border-line-soft py-9 sm:py-10">
              <h2 className="section-heading !text-2xl">{t('aboutEvent')}</h2>
              <div className="mt-4 space-y-4">
                {(event.description[locale].length > 0
                  ? event.description[locale]
                  : [pick(event.subtitle, locale)]
                ).map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-[13px] leading-8 text-zinc-400">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {event.tags[locale].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-[10px] text-zinc-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-2.5">
                {gallery.slice(0, 3).map((image, index) => (
                  <div
                    key={image}
                    className="mk-media relative aspect-[4/3] overflow-hidden rounded-xl border border-white/[.06]"
                  >
                    <Image
                      src={image}
                      alt={`${pick(event.title, locale)} — ${index + 1}`}
                      fill
                      className="object-cover transition duration-700 hover:scale-105"
                      sizes="(max-width: 768px) 33vw, 240px"
                    />
                    {index === 2 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <span className="flex items-center gap-1.5 text-[10px] font-medium text-white">
                          <Video className="size-3.5" />
                          {locale === 'fa' ? 'دیدن گالری' : 'View gallery'}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="border-b border-line-soft py-9">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-2">
                    {t('dateAndTime')}
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {event.showtimes.slice(0, 3).map((showtime) => (
                      <div key={showtime.id} className="flex items-center gap-2.5 text-[12px] text-zinc-300">
                        <CalendarDays className="size-3.5 text-rose-300" />
                        <span>{formatWeekday(showtime.date, locale)}، {formatMonthDay(showtime.date, locale)}</span>
                        <span className="font-mono text-[10px] text-zinc-500">{showtime.time}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 flex items-center gap-1.5 text-[10px] text-muted">
                    <DoorOpen className="size-3.5" />
                    {t('doorsOpen')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-2">
                    {locale === 'fa' ? 'جزئیات اجرا' : 'Performance details'}
                  </p>
                  <dl className="mt-3 space-y-2.5 text-[11px]">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t('language')}</dt>
                      <dd className="text-end text-zinc-300">{pick(event.language, locale)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t('duration')}</dt>
                      <dd className="text-zinc-300">{formatDuration(event.duration, locale)}</dd>
                    </div>
                    {event.director && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">{t('director')}</dt>
                        <dd className="text-zinc-300">{pick(event.director, locale)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t('organizer')}</dt>
                      <dd className="flex items-center gap-1 text-zinc-300">
                        {pick(event.organizer, locale)}
                        <BadgeCheck className="size-3 text-sky-400" />
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>

            {lineup.length > 0 && (
              <section className="border-b border-line-soft py-9">
                <div className="flex items-center justify-between">
                  <h2 className="section-heading !text-2xl">{t('lineup')}</h2>
                  <Link href="/artists" className="text-[10px] text-muted transition hover:text-white">
                    {locale === 'fa' ? 'همه هنرمندان' : 'All artists'}
                  </Link>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {lineup.map((artist) => (
                    <Link
                      key={artist.slug}
                      href={`/artists/${artist.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-white/20"
                    >
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-full">
                        <Image
                          src={artist.image}
                          alt={pick(artist.name, locale)}
                          fill
                          className="object-cover transition group-hover:scale-105"
                          sizes="56px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1 text-[13px] font-semibold text-ink">
                          {pick(artist.name, locale)}
                          {artist.verified && <BadgeCheck className="size-3.5 text-sky-400" />}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted">{pick(artist.role, locale)}</p>
                      </div>
                      <ChevronLeft className="size-4 text-muted-2 transition group-hover:text-white rtl:rotate-180" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {venue && (
              <section className="border-b border-line-soft py-9">
                <h2 className="section-heading !text-2xl">{t('venue')}</h2>
                <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface">
                  <div className="mk-media relative h-52">
                    <Image
                      src={venue.image}
                      alt={pick(venue.name, locale)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 700px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d10] via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="font-display text-xl font-bold text-white">{pick(venue.name, locale)}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-[10px] text-white/60">
                        <MapPin className="size-3" />
                        {pick(venue.address, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {venue.amenities.slice(0, 3).map((amenity) => (
                        <span key={amenity} className="rounded-full border border-line px-2.5 py-1 text-[9px] text-muted">
                          {amenity === 'parking'
                            ? locale === 'fa' ? 'پارکینگ' : 'Parking'
                            : amenity === 'foodDrink'
                              ? locale === 'fa' ? 'کافه' : 'Café'
                              : amenity === 'accessible'
                                ? locale === 'fa' ? 'دسترسی‌پذیر' : 'Accessible'
                                : amenity}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={venue.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-base btn-outline h-9 !rounded-lg !text-[10px]"
                      >
                        <ExternalLink className="size-3" />
                        {t('openInMaps')}
                      </a>
                      <Link href={`/venues/${venue.slug}`} className="btn-base btn-ghost h-9 !rounded-lg !text-[10px]">
                        {t('venueNote')}
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section className="py-9">
              <h2 className="section-heading !text-2xl">{t('rules')}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: Users,
                    title: locale === 'fa' ? `ورود ${formatNumber(event.ageRating, locale)}+` : `${event.ageRating}+ admission`,
                    text: locale === 'fa'
                      ? 'برای ورود، کارت شناسایی عکس‌دار همراه داشته باشید.'
                      : 'Bring a photo ID matching the ticket holder name.',
                  },
                  {
                    icon: VolumeX,
                    title: locale === 'fa' ? 'ضبط حرفه‌ای ممنوع' : 'No pro recording',
                    text: locale === 'fa'
                      ? 'دوربین حرفه‌ای و سه‌پایه مجاز نیست. موبایل آزاد است.'
                      : 'Professional cameras and tripods are not permitted. Phones are fine.',
                  },
                  {
                    icon: Accessibility,
                    title: locale === 'fa' ? 'دسترسی‌پذیری' : 'Accessibility',
                    text: locale === 'fa'
                      ? 'صندلی مخصوص ویلچر از طریق پشتیبانی قابل رزرو است.'
                      : 'Wheelchair spaces can be reserved through support.',
                  },
                  {
                    icon: ShieldCheck,
                    title: locale === 'fa' ? 'بلیت رسمی' : 'Official tickets only',
                    text: locale === 'fa'
                      ? 'بلیت‌های خریداری‌شده خارج از آریوتیک معتبر نیستند.'
                      : 'Tickets bought outside Aryotik will not be accepted.',
                  },
                ].map((rule) => {
                  const Icon = rule.icon;
                  return (
                    <div key={rule.title} className="rounded-xl border border-line bg-surface p-4">
                      <Icon className="mb-3 size-4 text-rose-300" />
                      <p className="text-[11px] font-semibold text-ink">{rule.title}</p>
                      <p className="mt-1.5 text-[10px] leading-5 text-muted">{rule.text}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24">
            <ShowtimeSelector event={event} />
            <div className="mt-3 space-y-2 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between text-[10px] text-muted">
                <span>{t('availabilityLabel')}</span>
                <span>
                  {formatNumber(totalRemaining, locale)} {locale === 'fa' ? 'بلیت مانده' : 'tickets left'}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                  style={{width: `${Math.min(100, occupancy)}%`}}
                />
              </div>
              <p className="text-[9px] text-muted-2">
                {formatNumber(occupancy, locale)}٪ {locale === 'fa' ? 'از ظرفیت فروش رفته' : 'of capacity sold'}
              </p>
            </div>
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-line bg-white/[.02] p-3.5 text-[9px] leading-5 text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-400" />
              {locale === 'fa'
                ? 'پرداخت امن با شاپرک، بلیت الکترونیکی فوری و پشتیبانی ۷ روز هفته.'
                : 'Secure Shaparak payment, instant e-tickets and support seven days a week.'}
            </div>
          </aside>
        </div>

        <section className="mt-10 border-t border-line-soft pt-12">
          <SectionHeader
            eyebrow={t('relatedTitle')}
            title={t('relatedSubtitle')}
            href="/events"
            action={common('viewAll')}
            locale={locale}
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((item) => (
              <EventCard key={item.slug} event={item} locale={locale} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
