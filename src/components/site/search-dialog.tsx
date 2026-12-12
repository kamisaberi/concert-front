'use client';

import * as Dialog from '@radix-ui/react-dialog';
import Image from 'next/image';
import {CalendarDays, CornerDownLeft, MapPin, Search, TrendingUp, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useRouter} from 'next/navigation';
import {useLocale, useTranslations} from 'next-intl';
import {artists as localArtists, events as localEvents, getCity, getVenue} from '@/data/catalog';
import {apiFetch} from '@/lib/api';
import {mapArtist, mapEvent} from '@/lib/api-adapters';
import {formatMonthDay, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {Artist, EventItem} from '@/lib/types';

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Header');
  const router = useRouter();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 100);
    return () => window.clearTimeout(timer);
  }, [open]);

  const normalized = query.trim().toLowerCase();
  const [remote, setRemote] = useState<{
    query: string;
    events: EventItem[];
    artists: Artist[];
  } | null>(null);

  useEffect(() => {
    if (!normalized) {
      setRemote(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const [eventResponse, artistResponse] = await Promise.all([
          apiFetch<{items: any[]}>(
            `/public/events?search=${encodeURIComponent(query.trim())}&limit=6`,
            {signal: controller.signal},
          ),
          apiFetch<{items: any[]}>(
            `/public/artists?search=${encodeURIComponent(query.trim())}&limit=3`,
            {signal: controller.signal},
          ),
        ]);
        setRemote({
          query: normalized,
          events: (eventResponse.items ?? []).map(mapEvent),
          artists: (artistResponse.items ?? []).map(mapArtist),
        });
      } catch (error) {
        if ((error as {name?: string})?.name !== 'AbortError') setRemote(null);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [normalized, query]);

  const remoteMatches = remote && remote.query === normalized ? remote : null;

  const matchingEvents = useMemo(() => {
    if (!normalized) return localEvents.filter((event) => event.trending).slice(0, 5);
    if (remoteMatches) return remoteMatches.events;
    return localEvents
      .filter((event) => {
        const haystack = [
          event.title.fa,
          event.title.en,
          event.genre.fa,
          event.genre.en,
          event.tags.fa.join(' '),
          event.tags.en.join(' '),
          getCity(event.city).name.fa,
          getCity(event.city).name.en,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalized);
      })
      .slice(0, 6);
  }, [normalized, remoteMatches]);

  const matchingArtists = useMemo(() => {
    if (!normalized) return [];
    if (remoteMatches) return remoteMatches.artists;
    return localArtists
      .filter((artist) =>
        `${artist.name.fa} ${artist.name.en} ${artist.role.fa} ${artist.role.en}`
          .toLowerCase()
          .includes(normalized),
      )
      .slice(0, 3);
  }, [normalized, remoteMatches]);

  function go(path: string) {
    onOpenChange(false);
    setQuery('');
    router.push(path);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (matchingEvents[0]) {
      go(`/${locale}/events/${matchingEvents[0].slug}`);
    } else {
      go(`/${locale}/events?q=${encodeURIComponent(query)}`);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content className="mk-portal fixed left-1/2 top-[10vh] z-[90] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-2xl border border-white/12 bg-[#111114] shadow-float outline-none data-[state=open]:animate-scale-in">
          <Dialog.Title className="sr-only">{t('searchEvents')}</Dialog.Title>
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-white/10 px-5">
            <Search className="size-5 shrink-0 text-rose-300" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={locale === 'fa' ? 'کنسرت، هنرمند یا سالن…' : 'Search events, artists or venues…'}
              className="h-16 min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-zinc-500"
              aria-label={t('searchEvents')}
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={locale === 'fa' ? 'بستن جستجو' : 'Close search'}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:text-white"
              >
                <X className="size-4" />
              </button>
            </Dialog.Close>
          </form>

          <div className="max-h-[62vh] overflow-y-auto p-3">
            {matchingEvents.length === 0 && matchingArtists.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-white/5">
                  <Search className="size-5 text-zinc-500" />
                </span>
                <p className="text-sm font-semibold text-white">{t('noSearchResults')}</p>
                <p className="mt-1.5 text-xs text-zinc-500">
                  {locale === 'fa'
                    ? 'عبارت دیگری را امتحان کنید یا همه رویدادها را ببینید.'
                    : 'Try another phrase or browse all events.'}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
                    {query ? t('searchEvents') : t('trending')}
                  </p>
                  {!query && (
                    <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                      <TrendingUp className="size-3" />
                      {locale === 'fa' ? 'در حال جستجو در تهران' : 'Hot in Tehran'}
                    </span>
                  )}
                </div>
                {matchingEvents.map((event) => {
                  const venueName = event.venueName ?? getVenue(event.venueSlug)?.name;
                  return (
                    <button
                      key={event.slug}
                      type="button"
                      onClick={() => go(`/${locale}/events/${event.slug}`)}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-white/[.06]"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                        <Image src={event.image} alt="" fill className="object-cover" sizes="48px" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">
                          {pick(event.title, locale)}
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                          <CalendarDays className="size-3" />
                          {formatMonthDay(event.date, locale)}
                          {venueName && (
                            <>
                              <span>·</span>
                              <MapPin className="size-3" />
                              {pick(venueName, locale)}
                            </>
                          )}
                        </span>
                      </span>
                      <CornerDownLeft className="size-3.5 shrink-0 text-zinc-600 opacity-0 transition group-hover:opacity-100" />
                    </button>
                  );
                })}
                {matchingArtists.length > 0 && (
                  <>
                    <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
                      {locale === 'fa' ? 'هنرمندان' : 'Artists'}
                    </p>
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
                      {matchingArtists.map((artist) => (
                        <button
                          key={artist.slug}
                          type="button"
                          onClick={() => go(`/${locale}/artists/${artist.slug}`)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-start transition hover:bg-white/[.06]"
                        >
                          <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
                            <Image src={artist.image} alt="" fill className="object-cover" sizes="36px" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-white">
                              {pick(artist.name, locale)}
                            </span>
                            <span className="block truncate text-[10px] text-zinc-500">
                              {pick(artist.role, locale)}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {query && matchingEvents.length > 0 && (
                  <button
                    type="submit"
                    className="mt-2 flex w-full items-center justify-between rounded-xl border border-white/[.07] bg-white/[.03] px-4 py-3 text-xs text-zinc-400 transition hover:bg-white/[.06] hover:text-white"
                  >
                    <span>{t('seeAllResults')}</span>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                      <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5">↵</kbd>
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-white/[.07] px-5 py-2.5 text-[10px] text-zinc-600">
            <span>
              {locale === 'fa'
                ? 'جستجو در همه رویدادها و هنرمندان'
                : 'Search all events and artists'}
            </span>
            <span className="hidden items-center gap-2 sm:flex">
              <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans">esc</kbd>
              {locale === 'fa' ? 'برای بستن' : 'to close'}
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
