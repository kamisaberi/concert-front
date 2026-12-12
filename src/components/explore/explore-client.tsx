'use client';

import {
  ChevronDown,
  Filter,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useSearchParams} from 'next/navigation';
import {EventCard} from '@/components/site/event-card';
import {categories, cities, events as localEvents, getLowestPrice} from '@/data/catalog';
import {cn} from '@/lib/cn';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {EventItem} from '@/lib/types';

type Sort = 'recommended' | 'soonest' | 'price-low' | 'popular';

function isInDateWindow(date: string, window: string) {
  if (!window) return true;
  const target = new Date(`${date}T12:00:00`);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  if (window === 'this-week') return days >= 0 && days <= 7;
  if (window === 'this-month') return days >= 0 && days <= 31;
  if (window === 'weekend') {
    const day = target.getDay();
    return days >= 0 && days <= 10 && (day === 4 || day === 5 || day === 6);
  }
  return true;
}

export function ExploreClient({events = localEvents}: {events?: EventItem[]}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Explore');
  const common = useTranslations('Common');
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [dateWindow, setDateWindow] = useState(searchParams.get('date') ?? '');
  const [sort, setSort] = useState<Sort>('recommended');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(4_000_000);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) setFiltersOpen(true);
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = events.filter((event) => {
      if (category && event.category !== category) return false;
      if (city && event.city !== city) return false;
      if (onlyAvailable && event.status !== 'on-sale') return false;
      if (!isInDateWindow(event.date, dateWindow)) return false;
      if (getLowestPrice(event) > maxPrice) return false;
      if (!normalized) return true;
      const haystack = [
        event.title.fa,
        event.title.en,
        event.subtitle.fa,
        event.subtitle.en,
        event.genre.fa,
        event.genre.en,
        ...event.tags.fa,
        ...event.tags.en,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });

    return result.sort((a, b) => {
      if (sort === 'soonest') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sort === 'price-low') return getLowestPrice(a) - getLowestPrice(b);
      if (sort === 'popular') return b.reviewCount - a.reviewCount;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.rating - a.rating;
    });
  }, [category, city, dateWindow, onlyAvailable, maxPrice, query, sort]);

  const activeFilters =
    (category ? 1 : 0) +
    (city ? 1 : 0) +
    (dateWindow ? 1 : 0) +
    (onlyAvailable ? 1 : 0) +
    (maxPrice < 4_000_000 ? 1 : 0);

  function reset() {
    setCategory('');
    setCity('');
    setDateWindow('');
    setOnlyAvailable(false);
    setMaxPrice(4_000_000);
    setQuery('');
  }

  return (
    <div className="container-page pb-10">
      <div className="mt-10 grid gap-7 lg:grid-cols-[248px_1fr] lg:gap-10">
        <aside className={cn('lg:block', filtersOpen ? 'block' : 'hidden')}>
          <div className="sticky top-24 space-y-5 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <SlidersHorizontal className="size-3.5 text-rose-300" />
                {t('filters')}
                {activeFilters > 0 && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                    {formatNumber(activeFilters, locale)}
                  </span>
                )}
              </p>
              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="text-[10px] text-muted transition hover:text-rose-300"
                >
                  {t('clearAll')}
                </button>
              )}
            </div>

            <div className="h-px bg-line-soft" />

            <div>
              <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                {t('category')}
              </p>
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[11px] transition',
                    !category ? 'bg-white/[.06] font-semibold text-white' : 'text-muted hover:text-ink',
                  )}
                >
                  {t('allCategories')}
                  <span className="text-[9px] text-muted-2">{events.length}</span>
                </button>
                {categories.map((item) => {
                  const count = events.filter((event) => event.category === item.category).length;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setCategory(item.category)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[11px] transition',
                        category === item.category
                          ? 'bg-white/[.06] font-semibold text-white'
                          : 'text-muted hover:text-ink',
                      )}
                    >
                      {pick(item.name, locale)}
                      <span className="text-[9px] text-muted-2">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-line-soft" />

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                {t('city')}
              </label>
              <div className="relative">
                <select
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="input-base !py-2.5 !text-[11px] appearance-none"
                >
                  <option value="">{t('anyCity')}</option>
                  {cities.map((item) => (
                    <option key={item.key} value={item.key}>
                      {pick(item.name, locale)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                {t('date')}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  {value: '', label: t('anyDate')},
                  {value: 'this-week', label: t('thisWeek')},
                  {value: 'weekend', label: t('weekend')},
                  {value: 'this-month', label: t('thisMonth')},
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setDateWindow(item.value)}
                    className={cn(
                      'rounded-lg border px-2 py-2 text-[10px] transition',
                      dateWindow === item.value
                        ? 'border-rose-400/40 bg-rose-500/10 font-medium text-rose-200'
                        : 'border-line text-muted hover:border-white/20 hover:text-ink',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                  {locale === 'fa' ? 'حداکثر قیمت' : 'Max price'}
                </label>
                <span className="font-mono text-[10px] text-zinc-400">
                  {formatNumber(maxPrice / 1000, locale)}K
                </span>
              </div>
              <input
                type="range"
                min={200_000}
                max={4_000_000}
                step={100_000}
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-rose-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyAvailable((value) => !value)}
              className="flex w-full items-center justify-between rounded-lg pt-1 text-[11px] text-muted"
            >
              <span>{locale === 'fa' ? 'فقط رویدادهای موجود' : 'Available only'}</span>
              <span
                className={cn(
                  'relative h-5 w-9 rounded-full border transition',
                  onlyAvailable ? 'border-rose-400/40 bg-rose-500' : 'border-white/15 bg-white/10',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 size-3.5 rounded-full bg-white transition-all',
                    onlyAvailable ? 'start-[18px]' : 'start-0.5',
                  )}
                />
              </span>
            </button>
          </div>
        </aside>

        <div>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <label className="relative flex-1">
                <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-2" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="input-base h-11 !py-0 ps-10 pe-9 !text-xs"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t('clearAll')}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </label>
              <button
                type="button"
                onClick={() => setFiltersOpen((value) => !value)}
                className="icon-btn lg:hidden"
                aria-label={t('filters')}
              >
                <Filter className="size-4" />
              </button>
              <div className="relative hidden sm:block">
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as Sort)}
                  className="input-base h-11 appearance-none !py-0 pe-9 ps-3 !text-[11px]"
                  aria-label={t('sortBy')}
                >
                  <option value="recommended">{t('sortRecommended')}</option>
                  <option value="soonest">{t('sortSoonest')}</option>
                  <option value="price-low">{t('sortPriceLow')}</option>
                  <option value="popular">{t('sortPopular')}</option>
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-[10px] transition',
                    !category
                      ? 'border-white/20 bg-white/[.08] font-medium text-white'
                      : 'border-line text-muted hover:border-white/20',
                  )}
                >
                  {t('allCategories')}
                </button>
                {categories.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setCategory(item.category)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-[10px] transition',
                      category === item.category
                        ? 'border-rose-400/40 bg-rose-500/10 font-medium text-rose-200'
                        : 'border-line text-muted hover:border-white/20',
                    )}
                  >
                    {pick(item.name, locale)}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-2">
                <strong className="font-semibold text-ink">{formatNumber(filtered.length, locale)}</strong>{' '}
                {filtered.length === 1 ? t('result') : t('results')}
              </p>
            </div>
          </div>

          {activeFilters > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {category && (
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className="flex items-center gap-1.5 rounded-full bg-white/[.05] px-3 py-1.5 text-[10px] text-zinc-300"
                >
                  {pick(categories.find((item) => item.category === category)!.name, locale)}
                  <X className="size-3" />
                </button>
              )}
              {city && (
                <button
                  type="button"
                  onClick={() => setCity('')}
                  className="flex items-center gap-1.5 rounded-full bg-white/[.05] px-3 py-1.5 text-[10px] text-zinc-300"
                >
                  {pick(cities.find((item) => item.key === city)!.name, locale)}
                  <X className="size-3" />
                </button>
              )}
              {dateWindow && (
                <button
                  type="button"
                  onClick={() => setDateWindow('')}
                  className="flex items-center gap-1.5 rounded-full bg-white/[.05] px-3 py-1.5 text-[10px] text-zinc-300"
                >
                  {dateWindow === 'this-week'
                    ? t('thisWeek')
                    : dateWindow === 'weekend'
                      ? t('weekend')
                      : t('thisMonth')}
                  <X className="size-3" />
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="text-[10px] text-rose-300 underline-offset-4 hover:underline"
              >
                {t('clearAll')}
              </button>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
              {filtered.map((event, index) => (
                <EventCard
                  key={event.slug}
                  event={event}
                  locale={locale}
                  priority={index < 3}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-24 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-white/[.04]">
                <Sparkles className="size-5 text-zinc-500" />
              </span>
              <h3 className="text-lg font-bold text-ink">{t('emptyTitle')}</h3>
              <p className="mt-1.5 max-w-xs text-xs leading-6 text-muted">{t('emptyText')}</p>
              <button type="button" onClick={reset} className="btn-base btn-outline mt-5 h-10">
                {t('clearFilters')}
              </button>
            </div>
          )}

          {filtered.length > 0 && (
            <div className="mt-10 flex flex-col items-center gap-3 border-t border-line-soft pt-8">
              <p className="text-[10px] text-muted-2">
                {locale === 'fa'
                  ? `نمایش همه ${formatNumber(filtered.length, locale)} رویداد`
                  : `Showing all ${formatNumber(filtered.length, locale)} events`}
              </p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={page !== 1}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg border text-[11px] transition',
                      page === 1
                        ? 'border-rose-500/50 bg-rose-500 text-white'
                        : 'border-line text-muted-2 opacity-40',
                    )}
                  >
                    {formatNumber(page, locale)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
