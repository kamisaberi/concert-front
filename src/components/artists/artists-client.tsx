'use client';

import {useMemo, useState} from 'react';
import {Music, Search, Users} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {cn} from '@/lib/cn';
import {ArtistCard} from '@/components/site/artist-card';
import {artists as localArtists, cities} from '@/data/catalog';
import {formatNumber, pick, pickList} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {Artist} from '@/lib/types';

export function ArtistsClient({artists = localArtists}: {artists?: Artist[]}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Artists');
  const common = useTranslations('Common');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('all');

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return artists.filter((artist) => {
      if (city !== 'all' && artist.city !== city) return false;
      if (!normalized) return true;
      return (
        pick(artist.name, locale).toLowerCase().includes(normalized) ||
        pick(artist.role, locale).toLowerCase().includes(normalized) ||
        pickList(artist.genres, locale).some((genre) => genre.toLowerCase().includes(normalized))
      );
    });
  }, [query, city, locale]);

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input-base ps-9"
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setCity('all')}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium transition',
              city === 'all'
                ? 'bg-white text-zinc-950'
                : 'border border-white/10 text-muted hover:border-white/25 hover:text-ink',
            )}
          >
            {common('allCities')}
          </button>
          {cities.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setCity(item.key)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium transition',
                city === item.key
                  ? 'bg-white text-zinc-950'
                  : 'border border-white/10 text-muted hover:border-white/25 hover:text-ink',
              )}
            >
              {pick(item.name, locale)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[10px]">
        <span className="text-muted-2">
          {t('artistsCount', {count: formatNumber(visible.length, locale)})}
        </span>
        <span className="flex items-center gap-1.5 text-zinc-600">
          <Users className="size-3" />
          {locale === 'fa' ? 'دنبال‌کننده‌ها به‌روزرسانی می‌شوند' : 'Followers update live'}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
          <Music className="size-8 text-zinc-700" />
          <p className="mt-3 text-sm font-semibold text-ink">{common('noResults')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCity('all');
            }}
            className="btn-base btn-outline mt-4 !h-9 !text-[10px]"
          >
            {common('resetFilters')}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
          {visible.map((artist) => (
            <ArtistCard key={artist.slug} artist={artist} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
