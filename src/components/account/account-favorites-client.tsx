'use client';

import {useEffect, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Heart, Sparkles, Trash2} from 'lucide-react';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {EventCard} from '@/components/site/event-card';
import {events, getTrendingEvents} from '@/data/catalog';
import {useFavoritesStore} from '@/lib/favorites-store';
import {accessToken, apiFetchAuthed} from '@/lib/api';
import {mapEvent} from '@/lib/api-adapters';
import type {EventItem} from '@/lib/types';
import type {AppLocale} from '@/i18n/routing';

export function AccountFavoritesClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const isFa = locale === 'fa';
  const slugs = useFavoritesStore((state) => state.slugs);
  const clear = useFavoritesStore((state) => state.clear);
  const [remoteEvents, setRemoteEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    if (!accessToken()) return;
    let cancelled = false;
    void apiFetchAuthed<{items: any[]}>('/users/favorites?limit=100')
      .then((data) => {
        if (!cancelled) setRemoteEvents((data.items ?? []).map(mapEvent));
      })
      .catch(() => {
        if (!cancelled) setRemoteEvents([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const saved = slugs
    .map(
      (slug) =>
        events.find((event) => event.slug === slug) ??
        remoteEvents.find((event) => event.slug === slug),
    )
    .filter((event): event is NonNullable<typeof event> => Boolean(event));
  const recommendations = getTrendingEvents(8)
    .filter((event) => !slugs.includes(event.slug))
    .slice(0, 3);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <Heart className="size-3.5" />
            {t('saved')}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,3.2vw,2.3rem)] font-extrabold tracking-tight text-ink">
            {t('favoritesTitle')}
          </h1>
          <p className="mt-1.5 text-[11px] text-muted">{t('favoritesSubtitle')}</p>
        </div>
        {saved.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clear();
              toast.success(isFa ? 'همه علاقه‌مندی‌ها پاک شد.' : 'All saved events cleared.');
            }}
            className="btn-base btn-outline !h-9 self-start !text-[10px] sm:self-auto"
          >
            <Trash2 className="size-3.5" />
            {isFa ? 'پاک کردن همه' : 'Clear all'}
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-surface-2 text-zinc-600">
            <Heart className="size-6" />
          </span>
          <h2 className="mt-4 text-sm font-bold text-ink">{t('favoritesEmpty')}</h2>
          <p className="mt-1.5 max-w-xs text-[10px] leading-6 text-muted">{t('favoritesEmptyText')}</p>
          <Link href="/events" className="btn-base btn-primary mt-5 !h-9 !text-[10px]">
            {t('browseEvents')}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-500/15 bg-rose-500/[.05] px-4 py-2.5">
            <Sparkles className="size-3.5 text-rose-300" />
            <p className="text-[9px] text-rose-200/70">
              {isFa
                ? `شما ${saved.length} شب را ذخیره کرده‌اید. وقتی بلیت‌ها کم‌شوند، اینجا می‌بینید.`
                : `You've saved ${saved.length} nights. We'll keep an eye on availability for you.`}
            </p>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {saved.map((event, index) => (
              <EventCard
                key={event.slug}
                event={event}
                locale={locale}
                priority={index < 2}
              />
            ))}
          </div>
        </>
      )}

      {recommendations.length > 0 && (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">{isFa ? 'شاید خوشتان بیاید' : 'You might also like'}</p>
              <h2 className="mt-2 font-display text-xl font-bold text-ink">
                {isFa ? 'شب‌های نزدیک به سلیقه شما' : 'Nights close to your taste'}
              </h2>
            </div>
            <Link href="/events" className="text-[9px] font-semibold text-rose-300 hover:text-rose-200">
              {t('browseEvents')}
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((event) => (
              <EventCard key={event.slug} event={event} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
