'use client';

import {useMemo, useState} from 'react';
import {CalendarDays, SlidersHorizontal} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {cn} from '@/lib/cn';
import {EventCard} from '@/components/site/event-card';
import {getLowestPrice} from '@/data/catalog';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {City, EventItem} from '@/lib/types';

type SortKey = 'date' | 'price' | 'rating';

export function CategoryBrowser({
  events,
  cities,
}: {
  events: EventItem[];
  cities: City[];
}) {
  const locale = useLocale() as AppLocale;
  const common = useTranslations('Common');
  const [city, setCity] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('date');

  const visible = useMemo(() => {
    const filtered = city === 'all' ? events : events.filter((event) => event.city === city);
    return [...filtered].sort((a, b) => {
      if (sort === 'price') return getLowestPrice(a) - getLowestPrice(b);
      if (sort === 'rating') return b.rating - a.rating;
      return a.date.localeCompare(b.date);
    });
  }, [events, city, sort]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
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

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[10px] text-muted-2 sm:flex">
            <SlidersHorizontal className="size-3.5" />
            {common('sort')}
          </span>
          <div className="flex items-center rounded-full border border-white/10 bg-surface-2 p-0.5">
            {(
              [
                {key: 'date' as const, label: locale === 'fa' ? 'تاریخ' : 'Date'},
                {key: 'price' as const, label: locale === 'fa' ? 'قیمت' : 'Price'},
                {key: 'rating' as const, label: locale === 'fa' ? 'امتیاز' : 'Rating'},
              ]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSort(item.key)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[9px] font-medium transition',
                  sort === item.key ? 'bg-white/10 text-ink' : 'text-muted-2 hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-[10px] text-muted-2">
          {formatNumber(visible.length, locale)}{' '}
          {locale === 'fa' ? 'رویداد' : visible.length === 1 ? 'event' : 'events'}
        </p>
        <p className="flex items-center gap-1.5 text-[9px] text-zinc-600">
          <CalendarDays className="size-3" />
          {locale === 'fa' ? 'به‌روزرسانی امروز' : 'Updated today'}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
          <span className="text-4xl">🎭</span>
          <p className="mt-3 text-sm font-semibold text-ink">{common('noResults')}</p>
          <p className="mt-1 text-[11px] text-muted">
            {locale === 'fa' ? 'شهر دیگری را امتحان کنید.' : 'Try another city.'}
          </p>
          <button
            type="button"
            onClick={() => setCity('all')}
            className="btn-base btn-outline mt-4 !h-9 !text-[10px]"
          >
            {common('resetFilters')}
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((event, index) => (
            <EventCard
              key={event.slug}
              event={event}
              locale={locale}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  );
}
