'use client';

import {useMemo, useState} from 'react';
import Image from 'next/image';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Copy,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Ticket,
  Users,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {ProgressBar, StatusPill} from '@/components/dashboard/dashboard-ui';
import {organizerEvents} from '@/data/dashboard';
import {formatDate, formatNumber, formatToman, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {OrganizerEvent} from '@/lib/types';
import type {AppLocale} from '@/i18n/routing';

const tabs = ['all', 'live', 'draft', 'pending', 'ended'] as const;
type Tab = (typeof tabs)[number];

const tabKey: Record<Tab, string> = {
  all: 'tabAll',
  live: 'tabLive',
  draft: 'tabDraft',
  pending: 'tabPending',
  ended: 'tabEnded',
};

const statusLabel: Record<OrganizerEvent['status'], {fa: string; en: string}> = {
  live: {fa: 'فعال', en: 'Live'},
  draft: {fa: 'پیش‌نویس', en: 'Draft'},
  pending: {fa: 'در انتظار تأیید', en: 'Pending'},
  ended: {fa: 'پایان‌یافته', en: 'Ended'},
};

export function OrganizerEventsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Organizer');
  const isFa = locale === 'fa';
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    return {
      all: organizerEvents.length,
      live: organizerEvents.filter((event) => event.status === 'live').length,
      draft: organizerEvents.filter((event) => event.status === 'draft').length,
      pending: organizerEvents.filter((event) => event.status === 'pending').length,
      ended: organizerEvents.filter((event) => event.status === 'ended').length,
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return organizerEvents.filter((event) => {
      if (tab !== 'all' && event.status !== tab) return false;
      if (!query) return true;
      return `${event.title.fa} ${event.title.en} ${event.venue.fa} ${event.venue.en}`
        .toLowerCase()
        .includes(query);
    });
  }, [tab, search]);

  const totalSold = organizerEvents.reduce((sum, event) => sum + event.sold, 0);
  const totalGross = organizerEvents.reduce((sum, event) => sum + event.gross, 0);

  function archiveEvent(event: OrganizerEvent) {
    toast.success(
      isFa
        ? `«${pick(event.title, locale)}» بایگانی شد (نمایشی).`
        : `“${pick(event.title, locale)}” was archived (demo).`,
    );
  }

  function duplicateEvent(event: OrganizerEvent) {
    toast.success(
      isFa
        ? `«${pick(event.title, locale)}» کپی شد (نمایشی).`
        : `“${pick(event.title, locale)}” was duplicated (demo).`,
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{isFa ? 'کل رویدادها' : 'Total events'}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatNumber(organizerEvents.length, locale)}</p>
          <p className="mt-0.5 text-[8px] text-muted-2">
            {isFa
              ? `${formatNumber(counts.live, locale)} فعال · ${formatNumber(counts.pending, locale)} در انتظار`
              : `${counts.live} live · ${counts.pending} pending`}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{isFa ? 'بلیت فروخته‌شده' : 'Tickets sold'}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatNumber(totalSold, locale)}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[8px] text-emerald-600">
            <Ticket className="size-2.5" />
            {isFa ? 'در همه رویدادها' : 'across all events'}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{isFa ? 'فروش کل' : 'Gross sales'}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatToman(totalGross, locale, {compact: true})}</p>
          <p className="mt-0.5 text-[8px] text-muted-2">{isFa ? 'قبل از کسر کمیسیون' : 'before commission'}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{isFa ? 'ظرفیت کل' : 'Total capacity'}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">
            {formatNumber(organizerEvents.reduce((sum, event) => sum + event.capacity, 0), locale)}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[8px] text-muted-2">
            <Users className="size-2.5" />
            {isFa ? 'صندلی در ۶ نمایش' : 'seats across 6 shows'}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-col gap-3 border-b border-line p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            {tabs.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-medium transition',
                  tab === item ? 'bg-rose-500/10 text-rose-600' : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
              >
                {t(tabKey[item])}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[7px]',
                    tab === item ? 'bg-rose-500/15 text-rose-600' : 'bg-surface-2 text-muted-2',
                  )}
                >
                  {formatNumber(counts[item], locale)}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('searchEvents')}
                className="admin-input w-full !py-1.5 !ps-8 !text-[10px]"
                aria-label={t('searchEvents')}
              />
            </label>
            <Link href="/organizer/events/new" className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
              <Plus className="size-3.5" />
              {t('createEvent')}
            </Link>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-surface-2 text-muted-2">
              <CalendarDays className="size-5" />
            </span>
            <p className="mt-3 text-[11px] font-semibold text-ink">{t('emptyEvents')}</p>
            <p className="mt-1 text-[9px] text-muted">{t('emptyEventsText')}</p>
            <Link href="/organizer/events/new" className="btn-base btn-primary mt-4 !h-8 !px-3 !text-[9px]">
              <Plus className="size-3.5" />
              {t('createNew')}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[880px] !text-[10px]">
              <thead>
                <tr>
                  <th>{t('eventCol')}</th>
                  <th>{t('dateCol')}</th>
                  <th>{t('venueCol')}</th>
                  <th>{t('tiersLabel')}</th>
                  <th>{t('soldCol')}</th>
                  <th>{t('revenueCol')}</th>
                  <th>{t('statusCol')}</th>
                  <th aria-label={t('actionsCol')} />
                </tr>
              </thead>
              <tbody>
                {filtered.map((event) => {
                  const occupancy = event.capacity > 0 ? Math.round((event.sold / event.capacity) * 100) : 0;
                  return (
                    <tr key={event.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md border border-line">
                            <Image src={event.image} alt={pick(event.title, locale)} fill className="object-cover" sizes="36px" />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-ink">{pick(event.title, locale)}</p>
                            <p className="mt-0.5 font-mono text-[8px] text-muted-2" dir="ltr">
                              {event.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-muted">{formatDate(event.date, locale, 'medium')}</td>
                      <td className="max-w-[170px] truncate text-muted">{pick(event.venue, locale)}</td>
                      <td className="text-muted">{formatNumber(event.tiers, locale)}</td>
                      <td>
                        <div className="w-32">
                          <div className="mb-1 flex items-center justify-between text-[8px]">
                            <span className="text-muted">{formatNumber(event.sold, locale)}</span>
                            <span className="text-muted-2">{formatNumber(event.capacity, locale)}</span>
                          </div>
                          <ProgressBar
                            value={occupancy}
                            tone={event.status === 'pending' ? 'amber' : event.status === 'ended' ? 'sky' : occupancy > 75 ? 'emerald' : 'rose'}
                          />
                          <p className="mt-1 font-mono text-[7px] text-muted-2">{formatNumber(occupancy, locale)}%</p>
                        </div>
                      </td>
                      <td className="whitespace-nowrap font-semibold text-ink">
                        {event.gross > 0 ? formatToman(event.gross, locale, {compact: true}) : '—'}
                      </td>
                      <td>
                        <StatusPill
                          label={statusLabel[event.status][locale]}
                          status={event.status}
                        />
                      </td>
                      <td className="text-end">
                        <div className="flex items-center justify-end gap-1">
                          {event.status === 'live' && (
                            <Link
                              href={`/organizer/events/${event.slug}/analytics`}
                              className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-rose-500"
                              aria-label={t('viewAnalytics')}
                              title={t('viewAnalytics')}
                            >
                              <BarChart3 className="size-3.5" />
                            </Link>
                          )}
                          <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild>
                              <button
                                type="button"
                                className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink"
                                aria-label={isFa ? 'اقدام‌ها' : 'Actions'}
                              >
                                <MoreHorizontal className="size-3.5" />
                              </button>
                            </DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                              <DropdownMenu.Content
                                align="end"
                                sideOffset={6}
                                className="z-[70] w-44 rounded-xl border border-slate-200 bg-white p-1 text-slate-900 shadow-xl data-[state=open]:animate-scale-in"
                              >
                                <DropdownMenu.Item asChild>
                                  <Link
                                    href={`/organizer/events/new?edit=${event.slug}`}
                                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100"
                                  >
                                    <Pencil className="size-3.5 text-slate-400" />
                                    {t('editEvent')}
                                  </Link>
                                </DropdownMenu.Item>
                                {event.status === 'live' && (
                                  <DropdownMenu.Item asChild>
                                    <Link
                                      href={`/organizer/events/${event.slug}/analytics`}
                                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100"
                                    >
                                      <ArrowUpRight className="size-3.5 text-slate-400" />
                                      {t('viewAnalytics')}
                                    </Link>
                                  </DropdownMenu.Item>
                                )}
                                <DropdownMenu.Item
                                  onSelect={() => duplicateEvent(event)}
                                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100"
                                >
                                  <Copy className="size-3.5 text-slate-400" />
                                  {t('duplicate')}
                                </DropdownMenu.Item>
                                <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
                                <DropdownMenu.Item
                                  onSelect={() => archiveEvent(event)}
                                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] text-rose-600 outline-none data-[highlighted]:bg-rose-50"
                                >
                                  <Archive className="size-3.5" />
                                  {t('archive')}
                                </DropdownMenu.Item>
                              </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                          </DropdownMenu.Root>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
