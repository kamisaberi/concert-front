import Image from 'next/image';
import {CalendarDays, MapPin, Star, Ticket} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {
  formatMonthDay,
  formatNumber,
  formatToman,
  formatWeekday,
  pick,
} from '@/lib/format';
import {getCity, getLowestPrice, getVenue} from '@/data/catalog';
import type {AppLocale} from '@/i18n/routing';
import type {EventItem} from '@/lib/types';
import {FavoriteButton} from '@/components/ui/favorite-button';

const categoryLabels: Record<EventItem['category'], {fa: string; en: string}> = {
  concert: {fa: 'کنسرت', en: 'Concert'},
  theater: {fa: 'تئاتر', en: 'Theater'},
  cinema: {fa: 'سینما', en: 'Cinema'},
  celebrity: {fa: 'تجربه ویژه', en: 'Experience'},
  comedy: {fa: 'کمدی', en: 'Comedy'},
  festival: {fa: 'جشنواره', en: 'Festival'},
};

export function DateBadge({
  date,
  locale,
  tone = 'dark',
}: {
  date: string;
  locale: AppLocale;
  tone?: 'dark' | 'light';
}) {
  return (
    <div
      className={cn(
        'flex min-w-[52px] flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center backdrop-blur-xl',
        tone === 'dark'
          ? 'border-white/15 bg-black/55 text-white'
          : 'border-line bg-surface text-ink',
      )}
    >
      <span className="font-display text-[10px] font-semibold uppercase tracking-[0.08em] opacity-60">
        {formatWeekday(date, locale)}
      </span>
      <span className="mt-0.5 font-display text-lg font-bold leading-none">
        {formatMonthDay(date, locale)}
      </span>
    </div>
  );
}

export function EventCard({
  event,
  locale,
  variant = 'poster',
  rank,
  className,
  priority = false,
}: {
  event: EventItem;
  locale: AppLocale;
  variant?: 'poster' | 'wide' | 'minimal';
  rank?: number;
  className?: string;
  priority?: boolean;
}) {
  const venue = getVenue(event.venueSlug);
  const venueName = event.venueName ?? venue?.name;
  const city = getCity(event.city);
  const lowest = getLowestPrice(event);
  const category = categoryLabels[event.category][locale];
  const isAvailable = event.status === 'on-sale';

  if (variant === 'wide') {
    return (
      <Link
        href={`/events/${event.slug}`}
        className={cn(
          'group surface-panel relative flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-card sm:flex-row',
          className,
        )}
      >
        <div className="mk-media relative aspect-[16/10] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-52">
          <Image
            src={event.image}
            alt={pick(event.title, locale)}
            fill
            priority={priority}
            className="object-cover transition duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 220px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
          <div className="absolute start-3 bottom-3">
            <DateBadge date={event.date} locale={locale} />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-rose-300/90">
              <span>{category}</span>
              <span className="size-1 rounded-full bg-zinc-600" />
              <span className="flex items-center gap-1 text-muted">
                <MapPin className="size-3" />
                {pick(city.name, locale)}
              </span>
            </div>
            <h3 className="mt-2 line-clamp-1 text-base font-bold text-ink transition group-hover:text-rose-300">
              {pick(event.title, locale)}
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-muted">
              {venueName ? pick(venueName, locale) : ''}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-muted">
              {locale === 'fa' ? 'از ' : 'From '}
              <strong className="text-sm font-semibold text-ink">
                {formatToman(lowest, locale)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300">
              <Ticket className="size-3.5" />
              {locale === 'fa' ? 'خرید بلیت' : 'Book now'}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'minimal') {
    return (
      <Link
        href={`/events/${event.slug}`}
        className={cn(
          'group flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/[.05]',
          className,
        )}
      >
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
          <Image
            src={event.image}
            alt={pick(event.title, locale)}
            fill
            className="object-cover"
            sizes="56px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-1 text-sm font-semibold text-ink">
            {pick(event.title, locale)}
          </h4>
          <p className="mt-1 text-[11px] text-muted">
            {formatMonthDay(event.date, locale)} · {pick(city.name, locale)}
          </p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-rose-300">
          {event.status === 'coming-soon'
            ? locale === 'fa'
              ? 'به‌زودی'
              : 'Soon'
            : formatToman(lowest, locale, {compact: true})}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/events/${event.slug}`}
      className={cn(
        'group relative block min-w-0 transition duration-300 hover:-translate-y-1',
        className,
      )}
    >
      <div className="mk-media relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface-2">
        <Image
          src={event.image}
          alt={pick(event.title, locale)}
          fill
          priority={priority}
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          sizes="(max-width: 640px) 65vw, (max-width: 1024px) 33vw, 22vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-black/5 to-black/25" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col gap-2">
            <span className="badge-base w-fit bg-black/45 text-white backdrop-blur-md">
              {category}
            </span>
            {event.premium && (
              <span className="badge-base w-fit bg-amber-400/90 text-zinc-950">
                <Star className="size-2.5 fill-current" />
                {locale === 'fa' ? 'ویژه' : 'Premium'}
              </span>
            )}
          </div>
          <FavoriteButton slug={event.slug} locale={locale} />
        </div>
        {typeof rank === 'number' && (
          <span className="absolute -start-1 bottom-16 font-display text-[5.5rem] font-black leading-none text-white/10">
            {formatNumber(rank, locale)}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <DateBadge date={event.date} locale={locale} />
                <div className="text-[11px] leading-5 text-white/70">
                  <p className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    {venueName ? pick(venueName, locale) : pick(city.name, locale)}
                  </p>
                  <p className="font-medium text-white/90">
                    {event.showtimes[0]?.time
                      ? locale === 'fa'
                        ? `سانس ${event.showtimes[0].time}`
                        : `${event.showtimes[0].time} show`
                      : ''}
                  </p>
                </div>
              </div>
              <h3 className="line-clamp-2 text-[15px] font-bold leading-6 text-white">
                {pick(event.title, locale)}
              </h3>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="flex items-center gap-1.5 text-xs text-white/60">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium text-white/90">
                {formatNumber(event.rating, locale)}
              </span>
              <span>({formatNumber(event.reviewCount, locale)})</span>
            </span>
            <span className="text-xs font-semibold text-white">
              {isAvailable ? (
                <>
                  <span className="text-[10px] font-normal text-white/50">
                    {locale === 'fa' ? 'از ' : 'from '}
                  </span>
                  {formatToman(lowest, locale, {compact: true})}
                </>
              ) : (
                <span className="text-white/70">
                  {event.status === 'coming-soon'
                    ? locale === 'fa'
                      ? 'به‌زودی'
                      : 'Coming soon'
                    : locale === 'fa'
                      ? 'اطلاعات بلیت'
                      : 'Ticket info'}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function EventRow({
  event,
  locale,
}: {
  event: EventItem;
  locale: AppLocale;
}) {
  const venue = getVenue(event.venueSlug);
  const venueName = event.venueName ?? venue?.name;
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex items-center gap-4 border-b border-line-soft py-4 last:border-0"
    >
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
        <Image
          src={event.image}
          alt={pick(event.title, locale)}
          fill
          className="object-cover transition group-hover:scale-105"
          sizes="64px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="line-clamp-1 text-sm font-semibold text-ink">
          {pick(event.title, locale)}
        </h4>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
          <CalendarDays className="size-3" />
          {formatMonthDay(event.date, locale)}
          <span>·</span>
          {venueName ? pick(venueName, locale) : ''}
        </p>
      </div>
      <span className="hidden shrink-0 text-xs font-semibold text-muted sm:block">
        {formatToman(getLowestPrice(event), locale, {compact: true})}
      </span>
    </Link>
  );
}
