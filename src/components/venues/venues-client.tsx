'use client';

import {useMemo, useState} from 'react';
import {Building2, MapPin, Search, Users} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {cn} from '@/lib/cn';
import {VenueCard} from '@/components/site/venue-card';
import {cities, venues as localVenues} from '@/data/catalog';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {Venue} from '@/lib/types';

export function VenuesClient({venues = localVenues}: {venues?: Venue[]}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Venues');
  const common = useTranslations('Common');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('all');

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return venues.filter((venue) => {
      if (city !== 'all' && venue.city !== city) return false;
      if (!normalized) return true;
      return (
        pick(venue.name, locale).toLowerCase().includes(normalized) ||
        pick(venue.address, locale).toLowerCase().includes(normalized) ||
        pick(cities.find((item) => item.key === venue.city)?.name ?? {fa: '', en: ''}, locale)
          .toLowerCase()
          .includes(normalized)
      );
    });
  }, [query, city, locale]);

  const totalCapacity = venues.reduce((sum, venue) => sum + venue.capacity, 0);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Building2,
            value: formatNumber(venues.length, locale),
            label: locale === 'fa' ? 'سالن شریک' : 'Partner venues',
          },
          {
            icon: Users,
            value: formatNumber(totalCapacity, locale),
            label: locale === 'fa' ? 'ظرفیت مجموع' : 'Combined capacity',
          },
          {
            icon: MapPin,
            value: formatNumber(cities.length, locale),
            label: locale === 'fa' ? 'شهر' : 'Cities',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                <Icon className="size-4" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-ink">{stat.value}</p>
                <p className="text-[10px] text-muted">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-row sm:items-center">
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
        <span className="shrink-0 text-[10px] text-muted-2">
          {t('venuesCount', {count: formatNumber(visible.length, locale)})}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
          <Building2 className="size-8 text-zinc-700" />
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
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((venue, index) => (
            <VenueCard key={venue.slug} venue={venue} locale={locale} priority={index < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
