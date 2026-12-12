import Image from 'next/image';
import {ArrowUpRight, MapPin, Users} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {formatNumber, pick} from '@/lib/format';
import {getCity, getUpcomingForVenue} from '@/data/catalog';
import type {AppLocale} from '@/i18n/routing';
import type {Venue} from '@/lib/types';

export function VenueCard({
  venue,
  locale,
  variant = 'tall',
  className,
  priority = false,
}: {
  venue: Venue;
  locale: AppLocale;
  variant?: 'tall' | 'wide';
  className?: string;
  priority?: boolean;
}) {
  const city = getCity(venue.city);
  const count = venue.upcomingCount ?? getUpcomingForVenue(venue.slug).length;

  return (
    <Link
      href={`/venues/${venue.slug}`}
      className={cn(
        'mk-media group relative block overflow-hidden rounded-2xl bg-surface',
        variant === 'tall' ? 'aspect-[4/5]' : 'min-h-52',
        className,
      )}
    >
      <Image
        src={venue.image}
        alt={pick(venue.name, locale)}
        fill
        priority={priority}
        className="object-cover transition duration-700 group-hover:scale-105"
        sizes={variant === 'tall' ? '(max-width: 768px) 80vw, 30vw' : '(max-width: 768px) 100vw, 50vw'}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/5" />
      <div className="absolute inset-x-0 top-0 flex justify-between p-4">
        <span className="badge-base border border-white/10 bg-black/35 text-white/80 backdrop-blur">
          <MapPin className="size-3" />
          {pick(city.name, locale)}
        </span>
        <span className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
          {locale === 'fa' ? 'سالن برگزاری' : 'Venue'}
        </p>
        <h3 className="font-display text-xl font-bold text-white">
          {pick(venue.name, locale)}
        </h3>
        <div className="mt-3 flex items-center gap-4 text-[11px] text-white/65">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" />
            {locale === 'fa'
              ? `${formatNumber(venue.capacity, locale)} نفر`
              : `${formatNumber(venue.capacity, locale)} capacity`}
          </span>
          <span>
            {formatNumber(count, locale)} {locale === 'fa' ? 'رویداد پیش‌رو' : 'upcoming'}
          </span>
        </div>
      </div>
    </Link>
  );
}
