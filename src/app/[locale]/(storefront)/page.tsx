import Image from 'next/image';
import type {Metadata} from 'next';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {HeroCarousel} from '@/components/home/hero-carousel';
import {QuickSearch} from '@/components/home/quick-search';
import {CategoryGrid} from '@/components/home/category-grid';
import {SectionHeader} from '@/components/site/section-header';
import {EventCard} from '@/components/site/event-card';
import {VenueCard} from '@/components/site/venue-card';
import {ArtistCard} from '@/components/site/artist-card';
import {Badge} from '@/components/ui/badge';
import {NewsletterForm} from '@/components/site/newsletter-form';
import {getCity, getLowestPrice} from '@/data/catalog';
import {loadEvents, loadHome} from '@/lib/api-server';
import {
  formatMonthDay,
  formatNumber,
  formatToman,
  pick,
} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale: locale as AppLocale, namespace: 'Meta'});
  return {
    title: t('homeTitle'),
    description: t('homeDescription'),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fa: '/fa',
        en: '/en',
        'x-default': '/fa',
      },
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations('Home');

  const [home, allEvents] = await Promise.all([
    loadHome(),
    loadEvents({limit: 60}),
  ]);
  const trending = home.trending.slice(0, 5);
  const premium = (home.vip[0] ?? home.featured[0] ?? allEvents[0])!;
  const premiumVenueName = premium.venueName;
  const cinemaEvents = home.cinema;
  const featuredCinema = cinemaEvents[0];
  const upcoming = (home.featured.length ? home.featured : allEvents).slice(0, 3);
  const featuredVenues = home.venues.slice(0, 4);
  const featuredArtists = home.artists.slice(0, 6);

  return (
    <div className="overflow-hidden">
      <HeroCarousel events={home.trending.length ? home.trending : home.featured} />
      <QuickSearch />

      <section className="container-page mt-16 sm:mt-20">
        <SectionHeader
          eyebrow={t('categoriesEyebrow')}
          title={t('categoriesTitle')}
          subtitle={t('categoriesSubtitle')}
        />
        <CategoryGrid locale={locale} events={allEvents} />
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <SectionHeader
          eyebrow={t('trendingEyebrow')}
          title={t('trendingTitle')}
          subtitle={t('trendingSubtitle')}
          href="/events"
          action={t('exploreAll')}
          locale={locale}
        />
        <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {trending.map((event, index) => (
            <EventCard
              key={event.slug}
              event={event}
              locale={locale}
              rank={index + 1}
              priority={index < 2}
              className="w-[68vw] shrink-0 snap-start sm:w-[38vw] md:w-[30vw] lg:w-auto"
            />
          ))}
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <div className="mk-media relative overflow-hidden rounded-[1.75rem] border border-amber-300/15 bg-[#0e0d10] sm:rounded-[2rem]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(245,158,11,.14),transparent_55%)]" />
          <div className="relative grid lg:grid-cols-[1.05fr_.95fr]">
            <div className="order-2 flex flex-col justify-center p-6 sm:p-10 lg:order-1 lg:p-14">
              <div className="flex flex-wrap items-center gap-2">
                <p className="eyebrow !text-amber-300">{t('spotlightEyebrow')}</p>
                <Badge tone="gold" className="ms-1">
                  <Sparkles className="size-2.5" />
                  {t('spotlightBadge')}
                </Badge>
              </div>
              <h2 className="section-heading mt-5 !text-white">
                {pick(premium.title, locale)}
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-7 text-zinc-400">
                {t('spotlightDescription')}
              </p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[
                  locale === 'fa' ? 'صندلی ردیف اول یا میز اختصاصی' : 'Front-row seat or private table',
                  locale === 'fa' ? 'ورودی جدا از صف عمومی' : 'Separate entrance, no queue',
                  locale === 'fa' ? 'پذیرایی و لابی ویژه' : 'Lounge access and hospitality',
                  locale === 'fa' ? 'همراه اختصاصی شب' : 'Dedicated host for the evening',
                ].map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5 text-[11px] text-zinc-300">
                    <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
                      <Check className="size-2.5" strokeWidth={3} />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href={`/events/${premium.slug}`}
                  className="btn-base h-11 !rounded-full !bg-amber-400 !px-5 text-[12px] text-zinc-950 hover:!bg-amber-300"
                >
                  {t('spotlightCta')}
                  {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </Link>
                <span className="text-[11px] text-zinc-500">
                  {locale === 'fa' ? 'از ' : 'From '}
                  <strong className="text-sm font-semibold text-white">
                    {formatToman(getLowestPrice(premium), locale)}
                  </strong>
                </span>
              </div>
              <div className="mt-7 flex items-center gap-3 border-t border-white/[.08] pt-5">
                <div className="flex -space-x-2 rtl:space-x-reverse">
                  {featuredArtists.slice(0, 3).map((artist) => (
                    <span
                      key={artist.slug}
                      className="relative size-7 overflow-hidden rounded-full border-2 border-[#0e0d10]"
                    >
                      <Image src={artist.image} alt="" fill className="object-cover" sizes="28px" />
                    </span>
                  ))}
                </div>
                <p className="text-[10px] leading-5 text-zinc-500">
                  {locale === 'fa'
                    ? '۴۸ مهمان ویژه تا این لحظه رزرو کرده‌اند'
                    : '48 guests have already reserved this night'}
                </p>
              </div>
            </div>

            <div className="relative order-1 min-h-[300px] overflow-hidden sm:min-h-[420px] lg:order-2 lg:min-h-[540px]">
              <Image
                src={premium.image}
                alt={pick(premium.title, locale)}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d10] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0e0d10] lg:via-transparent" />
              <div className="absolute inset-x-4 bottom-5 flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-black/35 p-3.5 backdrop-blur-xl sm:inset-x-6 sm:bottom-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <Ticket className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-white">
                      {pick(premium.title, locale)}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-white/50">
                      {formatMonthDay(premium.date, locale)} · {premiumVenueName ? pick(premiumVenueName, locale) : ''}
                    </p>
                  </div>
                </div>
                <Badge tone="gold" className="hidden shrink-0 sm:inline-flex">
                  {premium.tiers[1]?.remaining ?? premium.tiers[0].remaining}{' '}
                  {locale === 'fa' ? 'جا مانده' : 'left'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <SectionHeader
          eyebrow={t('cinemaEyebrow')}
          title={t('cinemaTitle')}
          subtitle={t('cinemaSubtitle')}
          href="/categories/movies"
          action={t('exploreAll')}
          locale={locale}
        />
        <div className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
          {featuredCinema && (
            <Link
              href={`/events/${featuredCinema.slug}`}
              className="mk-media group relative min-h-[380px] overflow-hidden rounded-2xl border border-white/[.07] sm:min-h-[440px]"
            >
              <Image
                src="/images/hero-cinema.jpg"
                alt=""
                fill
                className="object-cover transition duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/40 to-transparent" />
              <div className="absolute inset-x-0 top-0 flex justify-between p-5">
                <Badge tone="neutral" className="backdrop-blur-md">
                  {locale === 'fa' ? 'اکران ویژه' : 'Special screening'}
                </Badge>
                <span className="flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] text-white backdrop-blur">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {formatNumber(featuredCinema.rating, locale)}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <div className="mb-3 flex items-center gap-3 text-[11px] text-white/65">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" />
                    {formatMonthDay(featuredCinema.date, locale)}
                  </span>
                  <span>·</span>
                  <span>{pick(featuredCinema.genre, locale)}</span>
                  <span>·</span>
                  <span>{pick(featuredCinema.language, locale)}</span>
                </div>
                <h3 className="font-display text-3xl font-black text-white sm:text-4xl">
                  {pick(featuredCinema.title, locale)}
                </h3>
                <p className="mt-3 max-w-lg text-[12px] leading-6 text-white/55">
                  {pick(featuredCinema.subtitle, locale)}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {featuredCinema.showtimes.slice(0, 3).map((time) => (
                    <span
                      key={time.id}
                      className="rounded-lg border border-white/15 bg-white/[.08] px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur"
                    >
                      {time.time}
                    </span>
                  ))}
                  <span className="text-[10px] text-white/40">
                    {locale === 'fa' ? 'سانس‌های امروز' : 'Today’s screenings'}
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
                  {locale === 'fa' ? 'در حال اکران' : 'Now playing'}
                </p>
                <h3 className="mt-1 text-base font-bold text-ink">
                  {locale === 'fa' ? 'سانس‌های امشب' : 'Tonight’s screenings'}
                </h3>
              </div>
              <CalendarDays className="size-4 text-muted-2" />
            </div>
            <div className="mt-4 divide-y divide-line-soft">
              {cinemaEvents.slice(0, 3).map((event) => (
                <Link
                  key={event.slug}
                  href={`/events/${event.slug}`}
                  className="group flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={event.image}
                      alt={pick(event.title, locale)}
                      fill
                      className="object-cover transition group-hover:scale-105"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="line-clamp-1 text-[13px] font-semibold text-ink">
                      {pick(event.title, locale)}
                    </h4>
                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                      <Clock className="size-3" />
                      {formatNumber(event.duration, locale)}
                      {locale === 'fa' ? ' دقیقه' : ' min'} · {pick(event.genre, locale)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {event.showtimes.slice(0, 3).map((time) => (
                        <span
                          key={time.id}
                          className="rounded border border-line bg-surface-2 px-2 py-1 font-mono text-[9px] text-zinc-300"
                        >
                          {time.time}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold text-rose-300">
                    {formatToman(getLowestPrice(event), locale, {compact: true})}
                  </span>
                </Link>
              ))}
            </div>
            <Link
              href="/categories/movies"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-[11px] font-medium text-muted transition hover:border-white/20 hover:text-ink"
            >
              {locale === 'fa' ? 'همه فیلم‌ها و سانس‌ها' : 'All films & screenings'}
              {locale === 'fa' ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <SectionHeader
          eyebrow={t('venuesEyebrow')}
          title={t('venuesTitle')}
          subtitle={t('venuesSubtitle')}
          href="/venues"
          action={t('exploreAll')}
          locale={locale}
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featuredVenues.map((venue) => (
            <VenueCard key={venue.slug} venue={venue} locale={locale} />
          ))}
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <SectionHeader
          eyebrow={t('artistsEyebrow')}
          title={t('artistsTitle')}
          subtitle={t('artistsSubtitle')}
          href="/artists"
          action={t('exploreAll')}
          locale={locale}
        />
        <div className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {featuredArtists.map((artist) => (
            <ArtistCard
              key={artist.slug}
              artist={artist}
              locale={locale}
              className="w-[45vw] shrink-0 sm:w-[28vw] lg:w-auto"
            />
          ))}
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <div className="mk-media relative overflow-hidden rounded-[1.75rem] border border-white/[.08] bg-[#0d0d11] sm:rounded-[2rem]">
          <Image
            src="/images/experience-2.jpg"
            alt=""
            fill
            className="object-cover object-center opacity-[.14]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0e] via-[#0b0b0e]/85 to-transparent rtl:bg-gradient-to-l" />
          <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.1fr_.9fr] lg:p-14">
            <div>
              <p className="eyebrow">{t('partnerEyebrow')}</p>
              <h2 className="section-heading mt-4 max-w-md">{t('partnerTitle')}</h2>
              <p className="mt-3 max-w-md text-[13px] leading-7 text-muted">
                {t('partnerDescription')}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/partner" className="btn-base btn-primary h-11 !rounded-full !px-5">
                  {t('partnerCta')}
                  {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </Link>
                <Link href="/organizer" className="btn-base btn-outline h-11 !rounded-full !px-5">
                  {locale === 'fa' ? 'دیدن پنل برگزارکننده' : 'Tour the organizer panel'}
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5 self-center">
              {[
                {value: t('partnerStat1'), label: t('partnerStat1Label'), icon: TrendingUp},
                {value: t('partnerStat2'), label: t('partnerStat2Label'), icon: Ticket},
                {value: t('partnerStat3'), label: t('partnerStat3Label'), icon: Star},
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-white/[.04] p-3.5 backdrop-blur-md"
                  >
                    <Icon className="mb-5 size-4 text-rose-300/80" />
                    <p className="font-display text-xl font-bold text-white">{stat.value}</p>
                    <p className="mt-1 text-[9px] leading-4 text-zinc-500">{stat.label}</p>
                  </div>
                );
              })}
              <div className="col-span-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3.5 py-2.5 text-[10px] text-zinc-500">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                {locale === 'fa'
                  ? '۲۴۱ رویداد همین حالا در حال فروش است'
                  : '241 events are selling right now'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">{t('soonEyebrow')}</p>
            <h2 className="section-heading mt-3">{t('soonTitle')}</h2>
            <p className="mt-2 text-sm text-muted">{t('soonSubtitle')}</p>
          </div>
          <Link href="/events" className="text-xs text-muted transition hover:text-white">
            {t('exploreAll')}
          </Link>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {upcoming.map((event) => {
            return (
              <Link
                key={event.slug}
                href={`/events/${event.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition hover:border-white/20"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={event.image}
                    alt={pick(event.title, locale)}
                    fill
                    className="object-cover transition group-hover:scale-105"
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium text-rose-300">
                    {formatMonthDay(event.date, locale)}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-[13px] font-semibold text-white">
                    {pick(event.title, locale)}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-[10px] text-muted">
                    {event.venueName ? pick(event.venueName, locale) : ''} · {pick(getCity(event.city).name, locale)}
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-2 transition group-hover:text-white rtl:-rotate-90" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24">
        <div className="mk-media relative overflow-hidden rounded-[1.75rem] border border-rose-500/20 bg-[#170a0e] sm:rounded-[2rem]">
          <Image
            src="/images/auth.jpg"
            alt=""
            fill
            className="object-cover opacity-20"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160a0d] via-[#160a0d]/90 to-[#160a0d]/50 rtl:bg-gradient-to-l" />
          <div className="absolute -top-24 end-0 size-96 rounded-full bg-rose-600/15 blur-3xl" />
          <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_.9fr] lg:p-14">
            <div>
              <p className="eyebrow !text-rose-300">{t('newsletterEyebrow')}</p>
              <h2 className="section-heading mt-4 max-w-md !text-white">{t('newsletterTitle')}</h2>
              <p className="mt-3 max-w-md text-[13px] leading-7 text-rose-100/50">
                {t('newsletterDescription')}
              </p>
              <NewsletterForm className="mt-6" />
              <p className="mt-3 text-[10px] text-rose-100/35">{t('newsletterNote')}</p>
            </div>
            <div className="flex flex-col justify-center border-t border-white/10 pt-8 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
              <p className="font-display text-sm font-semibold text-white">
                {t('trustedTitle')}
              </p>
              <p className="mt-2 max-w-sm text-[11px] leading-6 text-rose-100/45">
                {t('trustedDescription')}
              </p>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[
                  {
                    title: locale === 'fa' ? 'شاپرک' : 'Shaparak',
                    sub: locale === 'fa' ? 'پرداخت امن' : 'Secure payment',
                    icon: '◈',
                  },
                  {
                    title: locale === 'fa' ? 'بلیت رسمی' : 'Official',
                    sub: locale === 'fa' ? 'تضمین اصالت' : 'Verified tickets',
                    icon: '✓',
                  },
                  {
                    title: locale === 'fa' ? 'پشتیبانی' : 'Support',
                    sub: locale === 'fa' ? '۹ صبح تا ۹ شب' : '9am–9pm',
                    icon: '☎',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-3.5 text-center"
                  >
                    <span className="mb-2 block text-base text-rose-300">{item.icon}</span>
                    <p className="text-[10px] font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-[9px] text-rose-100/35">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
