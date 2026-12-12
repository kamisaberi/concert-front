import Image from 'next/image';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Car,
  Coffee,
  ExternalLink,
  MapPin,
  Music2,
  Phone,
  Shirt,
  Ticket,
  TrainFront,
  Users,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {EventCard} from '@/components/site/event-card';
import {getCity, venues as localVenues} from '@/data/catalog';
import {loadVenue, loadVenueDetail} from '@/lib/api-server';
import {formatNumber, pick, pickList} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

const amenityMeta = {
  parking: {icon: Car, key: 'parking'},
  foodDrink: {icon: Coffee, key: 'foodDrink'},
  accessible: {icon: Accessibility, key: 'accessible'},
  coatCheck: {icon: Shirt, key: 'coatCheck'},
  transit: {icon: TrainFront, key: 'transit'},
} as const;

export function generateStaticParams() {
  return localVenues.flatMap((venue) =>
    (['fa', 'en'] as const).map((locale) => ({locale, slug: venue.slug})),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  const venue = await loadVenue(slug);
  if (!venue) return {};
  return {
    title: pick(venue.name, locale),
    description: pickList(venue.about, locale)[0],
    alternates: {
      canonical: `/${locale}/venues/${venue.slug}`,
      languages: {
        fa: `/fa/venues/${venue.slug}`,
        en: `/en/venues/${venue.slug}`,
      },
    },
    openGraph: {
      title: pick(venue.name, locale),
      images: [{url: venue.image}],
    },
  };
}

export default async function VenueDetailPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const detail = await loadVenueDetail(slug);
  if (!detail) notFound();
  const {venue, events: upcoming} = detail;
  const t = await getTranslations({locale, namespace: 'Venues'});
  const common = await getTranslations({locale, namespace: 'Common'});
  const city = getCity(venue.city);
  const about = pickList(venue.about, locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'PerformingArtsTheater',
    name: pick(venue.name, locale),
    address: pick(venue.address, locale),
    telephone: venue.phone,
    maximumAttendeeCapacity: venue.capacity,
    image: `https://aryotik.com${venue.image}`,
    url: `https://aryotik.com/${locale}/venues/${venue.slug}`,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />

      <section className="mk-media relative h-[380px] overflow-hidden sm:h-[440px]">
        <Image
          src={venue.image}
          alt={pick(venue.name, locale)}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/50 to-[#09090b]/25" />
        <div className="container-page relative flex h-full flex-col justify-end pb-9">
          <nav className="absolute inset-x-0 top-6 flex items-center gap-2 text-[10px] text-white/50">
            <Link href="/" className="transition hover:text-white">{common('home')}</Link>
            <span>/</span>
            <Link href="/venues" className="transition hover:text-white">{common('venues')}</Link>
            <span>/</span>
            <span className="text-white/80">{pick(venue.name, locale)}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-base border border-white/15 bg-white/10 text-white/80 backdrop-blur">
              <MapPin className="size-3" />
              {pick(city.name, locale)}
            </span>
            <span className="badge-base border border-white/10 bg-black/30 text-white/65 backdrop-blur">
              <Users className="size-3" />
              {t('capacityValue', {count: formatNumber(venue.capacity, locale)})}
            </span>
            {upcoming.length > 0 && (
              <span className="badge-base border border-rose-400/25 bg-rose-500/15 text-rose-200 backdrop-blur">
                <Music2 className="size-3" />
                {t('upcomingCount', {count: formatNumber(upcoming.length, locale)})}
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {pick(venue.name, locale)}
          </h1>
          <p className="mt-2 flex max-w-2xl items-start gap-2 text-xs leading-6 text-white/60">
            <MapPin className="mt-1 size-3.5 shrink-0" />
            {pick(venue.address, locale)}
          </p>
        </div>
      </section>

      <div className="container-page -mt-6 relative z-10 grid gap-6 pb-8 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <p className="eyebrow">{t('aboutVenue')}</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">
              {locale === 'fa' ? 'فضایی که نمایش را کامل می‌کند' : 'A space that completes the show'}
            </h2>
            <div className="mt-4 space-y-3 text-[12px] leading-7 text-muted">
              {about.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {venue.amenities.map((amenity) => {
                const meta = amenityMeta[amenity as keyof typeof amenityMeta];
                if (!meta) return null;
                const Icon = meta.icon;
                return (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 rounded-xl border border-line-soft bg-surface-2 px-3 py-2.5 text-[10px] text-zinc-300"
                  >
                    <Icon className="size-4 text-rose-300/80" />
                    {t(meta.key)}
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="eyebrow">{locale === 'fa' ? 'گالری' : 'Gallery'}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-ink">
                  {locale === 'fa' ? 'قدم بزنید داخل' : 'Step inside'}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {venue.gallery.map((image, index) => (
                <div
                  key={image + index}
                  className={`relative overflow-hidden rounded-xl ${index === 0 ? 'col-span-2 row-span-2 aspect-[4/3]' : 'aspect-square'}`}
                >
                  <Image
                    src={image}
                    alt={`${pick(venue.name, locale)} ${index + 1}`}
                    fill
                    className="object-cover transition duration-500 hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </section>

          {upcoming.length > 0 && (
            <section>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">{t('whatsOn')}</p>
                  <h2 className="mt-2 font-display text-xl font-bold text-ink">
                    {t('upcomingEvents')}
                  </h2>
                </div>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted transition hover:text-ink"
                >
                  {common('viewAll')}
                  {locale === 'fa' ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
                </Link>
              </div>
              <div className="space-y-3">
                {upcoming.map((event) => (
                  <EventCard key={event.slug} event={event} locale={locale} variant="wide" />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="mb-3">
              <p className="eyebrow">{t('location')}</p>
              <h2 className="mt-2 font-display text-xl font-bold text-ink">{t('gettingThere')}</h2>
            </div>
            <div className="mk-media relative h-64 overflow-hidden rounded-2xl border border-line bg-[#101014]">
              <div className="absolute inset-0 opacity-40">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_48%,rgba(255,255,255,.06)_49%,rgba(255,255,255,.06)_51%,transparent_52%),linear-gradient(0deg,transparent_48%,rgba(255,255,255,.05)_49%,rgba(255,255,255,.05)_51%,transparent_52%)] bg-[length:72px_72px]" />
                <div className="absolute -left-20 top-1/3 h-px w-[140%] -rotate-6 bg-rose-500/20" />
                <div className="absolute -left-20 top-2/3 h-px w-[140%] rotate-3 bg-white/10" />
                <div className="absolute left-1/3 top-0 h-full w-px bg-white/10" />
                <div className="absolute left-2/3 top-0 h-full w-px bg-white/10" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <span className="relative flex size-12 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/20" />
                    <span className="relative flex size-9 items-center justify-center rounded-full bg-rose-500 text-white shadow-glow">
                      <MapPin className="size-4" />
                    </span>
                  </span>
                  <span className="mt-2 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-[9px] text-white/70 backdrop-blur">
                    {pick(venue.name, locale)}
                  </span>
                </div>
              </div>
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-3 end-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-[9px] text-white/70 backdrop-blur transition hover:text-white"
              >
                <ExternalLink className="size-3" />
                {t('openMaps')}
              </a>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[.04] px-3 py-2.5 text-[10px] leading-5 text-amber-200/60">
              <Accessibility className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
              {t('directionNote')}
            </p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">{locale === 'fa' ? 'برنامه‌ریزی بازدید' : 'Plan your visit'}</h2>
            <dl className="mt-4 space-y-3 text-[10px]">
              <div className="flex gap-2.5">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-rose-300/80" />
                <div>
                  <dt className="text-muted-2">{t('addressLabel')}</dt>
                  <dd className="mt-1 leading-5 text-zinc-300">{pick(venue.address, locale)}</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <Phone className="mt-0.5 size-3.5 shrink-0 text-rose-300/80" />
                <div>
                  <dt className="text-muted-2">{t('phoneLabel')}</dt>
                  <dd className="mt-1 text-zinc-300" dir="ltr">{venue.phone}</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <Users className="mt-0.5 size-3.5 shrink-0 text-rose-300/80" />
                <div>
                  <dt className="text-muted-2">{t('capacity')}</dt>
                  <dd className="mt-1 text-zinc-300">
                    {t('capacityValue', {count: formatNumber(venue.capacity, locale)})}
                  </dd>
                </div>
              </div>
            </dl>
            {upcoming.length > 0 && (
              <Link
                href={`/events/${upcoming[0].slug}`}
                className="btn-base btn-primary mt-5 w-full !text-[11px]"
              >
                <Ticket className="size-4" />
                {common('bookNow')}
              </Link>
            )}
            <a
              href={venue.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-base btn-outline mt-2 w-full !text-[10px]"
            >
              <MapPin className="size-3.5" />
              {t('openMaps')}
            </a>
          </div>

          <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.08] to-transparent p-4">
            <p className="text-[10px] font-semibold text-rose-200">
              {locale === 'fa' ? 'این سالن را می‌شناسید؟' : 'Know this venue?'}
            </p>
            <p className="mt-1 text-[9px] leading-5 text-muted">
              {locale === 'fa'
                ? 'برای همکاری در میزبانی رویدادهای بیشتر با تیم ما صحبت کنید.'
                : 'Talk to our team about hosting more events here.'}
            </p>
            <Link
              href="/partner"
              className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-rose-300 hover:text-rose-200"
            >
              {locale === 'fa' ? 'همکاری با آریوتیک' : 'Partner with Aryotik'}
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
