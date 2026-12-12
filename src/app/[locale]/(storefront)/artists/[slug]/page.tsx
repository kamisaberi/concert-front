import Image from 'next/image';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Headphones,
  MapPin,
  Music2,
  Play,
  Ticket,
  Users,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ArtistCard} from '@/components/site/artist-card';
import {EventCard} from '@/components/site/event-card';
import {FollowButton} from '@/components/artists/follow-button';
import {ShareButton} from '@/components/event/share-button';
import {
  artists as localArtists,
  getCity,
} from '@/data/catalog';
import {loadArtist, loadArtistDetail, loadArtists} from '@/lib/api-server';
import {formatFollowers, formatNumber, pick, pickList} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export function generateStaticParams() {
  return localArtists.flatMap((artist) =>
    (['fa', 'en'] as const).map((locale) => ({locale, slug: artist.slug})),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  const artist = await loadArtist(slug);
  if (!artist) return {};
  return {
    title: pick(artist.name, locale),
    description: pickList(artist.bio, locale)[0],
    alternates: {
      canonical: `/${locale}/artists/${artist.slug}`,
      languages: {
        fa: `/fa/artists/${artist.slug}`,
        en: `/en/artists/${artist.slug}`,
      },
    },
    openGraph: {
      title: pick(artist.name, locale),
      images: [{url: artist.image}],
    },
  };
}

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const [detail, allArtists] = await Promise.all([
    loadArtistDetail(slug),
    loadArtists(),
  ]);
  if (!detail) notFound();
  const {artist, events: upcoming} = detail;
  const t = await getTranslations({locale, namespace: 'Artists'});
  const common = await getTranslations({locale, namespace: 'Common'});
  const city = getCity(artist.city);
  const bio = pickList(artist.bio, locale);
  const related = allArtists
    .filter((item) => item.slug !== artist.slug)
    .sort((a, b) => {
      const scoreA = (a.city === artist.city ? 2 : 0) + a.genres[locale].filter((genre) => artist.genres[locale].includes(genre)).length;
      const scoreB = (b.city === artist.city ? 2 : 0) + b.genres[locale].filter((genre) => artist.genres[locale].includes(genre)).length;
      return scoreB - scoreA;
    })
    .slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pick(artist.name, locale),
    jobTitle: pick(artist.role, locale),
    image: `https://aryotik.com${artist.image}`,
    url: `https://aryotik.com/${locale}/artists/${artist.slug}`,
    description: bio[0],
    homeLocation: {name: pick(city.name, locale)},
    genre: artist.genres[locale],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />

      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.1),transparent_55%)]" />
        <div className="container-page relative py-8">
          <nav className="flex items-center gap-2 text-[10px] text-muted-2">
            <Link href="/" className="transition hover:text-white">{common('home')}</Link>
            <span className="text-zinc-700">/</span>
            <Link href="/artists" className="transition hover:text-white">{common('artists')}</Link>
            <span className="text-zinc-700">/</span>
            <span className="text-zinc-400">{pick(artist.name, locale)}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-base border border-rose-400/20 bg-rose-500/10 text-rose-300">
                  <Music2 className="size-3" />
                  {pick(artist.role, locale)}
                </span>
                {artist.verified && (
                  <span className="badge-base border border-sky-400/25 bg-sky-500/10 text-sky-300">
                    <BadgeCheck className="size-3" />
                    {common('verified')}
                  </span>
                )}
              </div>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">
                {pick(artist.name, locale)}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-muted">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-rose-300/80" />
                  {t('basedIn', {city: pick(city.name, locale)})}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5 text-rose-300/80" />
                  {t('followers', {count: formatFollowers(Number(artist.followers), locale)})}
                </span>
                <span className="flex items-center gap-1.5">
                  <Ticket className="size-3.5 text-rose-300/80" />
                  {formatNumber(upcoming.length, locale)} {locale === 'fa' ? 'اجرای پیش‌رو' : 'upcoming shows'}
                </span>
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {artist.genres[locale].map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-[10px] text-zinc-400"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <p className="mt-6 max-w-xl text-sm leading-7 text-muted">{bio[0]}</p>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                <FollowButton name={pick(artist.name, locale)} />
                {upcoming[0] && (
                  <Link
                    href={`/events/${upcoming[0].slug}`}
                    className="btn-base btn-outline !h-10 !text-[11px]"
                  >
                    <Ticket className="size-4" />
                    {common('bookNow')}
                  </Link>
                )}
                <span className="[&>button]:!size-10">
                  <ShareButton />
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-rose-500/15 via-transparent to-violet-500/10 blur-2xl" />
              <div className="mk-media relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10">
                <Image
                  src={artist.image}
                  alt={pick(artist.name, locale)}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.16em] text-white/40">
                      {t('knownFor')}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-white">
                      {upcoming[0] ? pick(upcoming[0].title, locale) : pick(artist.role, locale)}
                    </p>
                  </div>
                  <a
                    href="#listen"
                    aria-label={t('listen')}
                    className="flex size-11 items-center justify-center rounded-full bg-white text-zinc-950 shadow-float transition hover:scale-105"
                  >
                    <Play className="size-4 fill-current" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="min-w-0 space-y-9">
          <section>
            <p className="eyebrow">{t('about')}</p>
            <div className="mt-4 space-y-3 text-[13px] leading-8 text-muted">
              {bio.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </section>

          <blockquote className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6">
            <span className="absolute -end-3 -top-8 font-display text-[120px] leading-none text-white/[.04]">
              ”
            </span>
            <p className="relative font-display text-lg font-medium leading-8 text-zinc-200">
              {t('quote')}
            </p>
            <footer className="relative mt-3 text-[10px] text-muted-2">
              — {pick(artist.name, locale)}
            </footer>
          </blockquote>

          {upcoming.length > 0 ? (
            <section>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">{locale === 'fa' ? 'روی صحنه' : 'On stage'}</p>
                  <h2 className="mt-2 font-display text-xl font-bold text-ink">{t('upcomingShows')}</h2>
                </div>
                <span className="text-[10px] text-muted-2">
                  {formatNumber(upcoming.length, locale)} {locale === 'fa' ? 'اجرا' : 'shows'}
                </span>
              </div>
              <div className="space-y-3">
                {upcoming.map((event) => (
                  <EventCard key={event.slug} event={event} locale={locale} variant="wide" />
                ))}
              </div>
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center">
              <p className="text-[11px] text-muted">{t('noShows')}</p>
              <p className="mt-1 text-[9px] text-muted-2">{t('followHint')}</p>
            </div>
          )}

          <section>
            <p className="eyebrow">{t('gallery')}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {artist.gallery.map((image, index) => (
                <div
                  key={image + index}
                  className={`relative overflow-hidden rounded-xl ${
                    artist.gallery.length === 1
                      ? 'col-span-3 aspect-[21/9]'
                      : index === 0
                        ? 'col-span-2 aspect-[16/9]'
                        : index === artist.gallery.length - 1 && artist.gallery.length % 2 === 1
                          ? 'col-span-3 aspect-[21/9]'
                          : 'aspect-square'
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${pick(artist.name, locale)} ${index + 1}`}
                    fill
                    className="object-cover transition duration-500 hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="eyebrow">{t('related')}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-ink">
                  {locale === 'fa' ? 'صداهای نزدیک' : 'Sounds nearby'}
                </h2>
              </div>
              <Link href="/artists" className="inline-flex items-center gap-1 text-[10px] text-muted hover:text-ink">
                {t('allArtists')}
                {locale === 'fa' ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {related.map((item) => (
                <ArtistCard key={item.slug} artist={item} locale={locale} />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div id="listen" className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
              {t('listen')}
            </p>
            <div className="mt-3 space-y-2">
              {['Spotify', 'YouTube Music', 'Apple Music'].map((service) => (
                <a
                  key={service}
                  href="#"
                  className="flex items-center justify-between rounded-xl border border-line-soft bg-surface-2 px-3 py-2.5 text-[10px] text-zinc-300 transition hover:border-white/20"
                >
                  <span className="flex items-center gap-2">
                    <Headphones className="size-3.5 text-rose-300/80" />
                    {service}
                  </span>
                  <ArrowUpRight className="size-3 text-zinc-600" />
                </a>
              ))}
            </div>
            <div className="mt-4 border-t border-line-soft pt-3">
              <p className="text-[9px] leading-5 text-muted-2">{t('followHint')}</p>
              <div className="mt-2">
                <FollowButton name={pick(artist.name, locale)} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
              {locale === 'fa' ? 'در یک نگاه' : 'At a glance'}
            </p>
            <dl className="mt-3 space-y-2.5 text-[10px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{locale === 'fa' ? 'شهر' : 'Based in'}</dt>
                <dd className="text-zinc-300">{pick(city.name, locale)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{locale === 'fa' ? 'دنبال‌کننده' : 'Followers'}</dt>
                <dd className="text-zinc-300">{formatNumber(Number(artist.followers), locale)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{t('knownFor')}</dt>
                <dd className="max-w-[150px] truncate text-end text-zinc-300">
                  {artist.genres[locale][0]}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-violet-500/15 bg-gradient-to-br from-violet-500/[.08] to-transparent p-4">
            <p className="text-[10px] font-semibold text-violet-200">
              {locale === 'fa' ? 'برای مطبوعات' : 'For press'}
            </p>
            <p className="mt-1 text-[9px] leading-5 text-muted">
              {locale === 'fa'
                ? 'بیوگرافی، عکس‌های رسمی و هماهنگی مصاحبه.'
                : 'Official bios, press images and interview requests.'}
            </p>
            <Link href="/contact" className="mt-3 inline-flex items-center gap-1 text-[10px] text-violet-300 hover:text-violet-200">
              {t('press')}
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
