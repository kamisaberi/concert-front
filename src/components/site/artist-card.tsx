import Image from 'next/image';
import {BadgeCheck, Users} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {Artist} from '@/lib/types';
import {getCity, getUpcomingForArtist} from '@/data/catalog';

export function ArtistCard({
  artist,
  locale,
  variant = 'portrait',
  className,
}: {
  artist: Artist;
  locale: AppLocale;
  variant?: 'portrait' | 'row';
  className?: string;
}) {
  const upcoming = artist.upcomingCount ?? getUpcomingForArtist(artist.slug).length;
  const city = getCity(artist.city);

  if (variant === 'row') {
    return (
      <Link
        href={`/artists/${artist.slug}`}
        className={cn(
          'group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-white/20',
          className,
        )}
      >
        <div className="relative size-12 shrink-0 overflow-hidden rounded-full">
          <Image src={artist.image} alt={pick(artist.name, locale)} fill className="object-cover" sizes="48px" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-sm font-semibold text-ink">
            {pick(artist.name, locale)}
            {artist.verified && <BadgeCheck className="size-3.5 text-sky-400" />}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">{pick(artist.role, locale)}</p>
        </div>
        <span className="text-[10px] text-muted">
          {formatNumber(upcoming, locale)} {locale === 'fa' ? 'اجرا' : 'shows'}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/artists/${artist.slug}`}
      className={cn('group relative block', className)}
    >
      <div className="mk-media relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-surface-2">
        <Image
          src={artist.image}
          alt={pick(artist.name, locale)}
          fill
          className="object-cover grayscale-[35%] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 18vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="mb-2 flex items-center gap-1.5">
            {artist.verified && (
              <span className="badge-base border border-sky-400/30 bg-sky-500/15 text-sky-200">
                <BadgeCheck className="size-3" />
                {locale === 'fa' ? 'تأییدشده' : 'Verified'}
              </span>
            )}
            {upcoming > 0 && (
              <span className="badge-base border border-white/10 bg-black/40 text-white/75 backdrop-blur">
                {formatNumber(upcoming, locale)} {locale === 'fa' ? 'اجرا' : 'shows'}
              </span>
            )}
          </div>
          <h3 className="font-display text-base font-bold text-white">
            {pick(artist.name, locale)}
          </h3>
          <p className="mt-1 line-clamp-1 text-[11px] text-white/60">
            {pick(artist.role, locale)} · {pick(city.name, locale)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-[11px] text-muted">
          <Users className="size-3.5" />
          {formatNumber(Number(artist.followers), locale, {notation: 'compact'})}
        </span>
        <span className="text-[11px] font-medium text-rose-300 opacity-0 transition group-hover:opacity-100">
          {locale === 'fa' ? 'مشاهده پروفایل ←' : 'View profile →'}
        </span>
      </div>
    </Link>
  );
}
