'use client';

import {useMemo, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  QrCode,
  Search,
  Ticket,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {attendees as seedAttendees} from '@/data/dashboard';
import {formatNumber, formatToman, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

const tierTone: Record<string, string> = {
  Regular: 'bg-teal-500/10 text-teal-600',
  VIP: 'bg-amber-500/10 text-amber-600',
  CIP: 'bg-violet-500/10 text-violet-600',
};

export function OrganizerAttendeesClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Organizer');
  const isFa = locale === 'fa';

  const [rows, setRows] = useState(seedAttendees);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState('all');
  const [checkin, setCheckin] = useState<'all' | 'in' | 'out'>('all');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (tier !== 'all' && row.tier !== tier) return false;
      if (checkin === 'in' && !row.checkedIn) return false;
      if (checkin === 'out' && row.checkedIn) return false;
      if (!query) return true;
      return `${row.name.fa} ${row.name.en} ${row.mobile} ${row.code} ${row.email}`
        .toLowerCase()
        .includes(query);
    });
  }, [rows, search, tier, checkin]);

  const checkedInCount = rows.filter((row) => row.checkedIn).length;
  const revenue = rows.reduce((sum, row) => sum + row.price, 0);

  function toggleCheckin(id: string) {
    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row;
        const next = !row.checkedIn;
        toast.success(
          next
            ? isFa
              ? `${pick(row.name, locale)} وارد شد.`
              : `${pick(row.name, locale)} checked in.`
            : isFa
              ? `ورود ${pick(row.name, locale)} لغو شد.`
              : `${pick(row.name, locale)} check-in reverted.`,
        );
        return {...row, checkedIn: next, checkinTime: next ? '21:18' : null};
      }),
    );
  }

  function exportCsv() {
    const header = ['Ticket', 'Name', 'Mobile', 'Email', 'Tier', 'Seat', 'Checked in', 'Time'];
    const lines = filtered.map((row) =>
      [
        row.code,
        pick(row.name, 'en'),
        row.mobile,
        row.email,
        row.tier,
        row.seat,
        row.checkedIn ? 'yes' : 'no',
        row.checkinTime ?? '',
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(','),
    );
    const blob = new Blob([[header.join(','), ...lines].join('\n')], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aryotik-attendees-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(isFa ? 'فایل حاضران دانلود شد.' : 'Attendee CSV downloaded.');
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {label: t('attendeesTitle'), value: formatNumber(rows.length, locale), icon: Users, tone: 'bg-rose-500/10 text-rose-500'},
          {label: t('checkedIn'), value: formatNumber(checkedInCount, locale), icon: UserCheck, tone: 'bg-emerald-500/10 text-emerald-500'},
          {label: t('notCheckedIn'), value: formatNumber(rows.length - checkedInCount, locale), icon: UserX, tone: 'bg-amber-500/10 text-amber-500'},
          {label: t('revenueCol'), value: formatToman(revenue, locale, {compact: true}), icon: Ticket, tone: 'bg-sky-500/10 text-sky-500'},
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', item.tone)}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[8px] text-muted-2">{item.label}</p>
                <p className="mt-0.5 truncate text-[13px] font-bold text-ink">{item.value}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-col gap-2 border-b border-line p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <Search className="absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('searchAttendees')}
                className="admin-input w-full !py-1.5 !ps-8 !text-[10px]"
                aria-label={t('searchAttendees')}
              />
            </label>
            <select
              value={tier}
              onChange={(event) => setTier(event.target.value)}
              className="admin-input !py-1.5 !text-[9px]"
              aria-label={t('tierCol')}
            >
              <option value="all">{isFa ? 'همه رده‌ها' : 'All tiers'}</option>
              {['Regular', 'VIP', 'CIP'].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <div className="flex items-center rounded-lg border border-line p-0.5">
              {[
                {key: 'all' as const, label: isFa ? 'همه' : 'All'},
                {key: 'in' as const, label: isFa ? 'وارد شده' : 'Checked in'},
                {key: 'out' as const, label: isFa ? 'بدون ورود' : 'Not in'},
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCheckin(item.key)}
                  className={cn(
                    'rounded-md px-2 py-1 text-[8px] font-medium transition',
                    checkin === item.key ? 'bg-rose-500/10 text-rose-600' : 'text-muted hover:text-ink',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={exportCsv} className="btn-base btn-outline !h-8 !px-3 !text-[9px]">
            <Download className="size-3.5" />
            {t('exportAttendees')}
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-surface-2 text-muted-2">
              <Users className="size-5" />
            </span>
            <p className="mt-3 text-[11px] font-semibold text-ink">{isFa ? 'حاضری پیدا نشد' : 'No attendees found'}</p>
            <p className="mt-1 text-[9px] text-muted">
              {isFa ? 'جستجو یا فیلترها را تغییر دهید.' : 'Try changing the search or filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[860px] !text-[10px]">
              <thead>
                <tr>
                  <th>{t('attendeeName')}</th>
                  <th>{isFa ? 'موبایل' : 'Mobile'}</th>
                  <th>{t('tierCol')}</th>
                  <th>{t('seatCol')}</th>
                  <th>{t('ticketCode')}</th>
                  <th>{isFa ? 'مبلغ' : 'Amount'}</th>
                  <th>{t('checkinCol')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-[8px] font-bold text-rose-500">
                          {pick(row.name, locale).slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{pick(row.name, locale)}</p>
                          <p className="truncate text-[8px] text-muted-2" dir="ltr">{row.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-[9px] text-muted" dir="ltr">{row.mobile}</td>
                    <td>
                      <span className={cn('rounded-full px-2 py-0.5 text-[8px] font-semibold', tierTone[row.tier] ?? 'bg-surface-2 text-muted')}>
                        {row.tier}
                      </span>
                    </td>
                    <td className="font-mono text-muted">{row.seat}</td>
                    <td>
                      <span className="inline-flex items-center gap-1 font-mono text-[8px] text-muted" dir="ltr">
                        <QrCode className="size-3 text-muted-2" />
                        {row.code}
                      </span>
                    </td>
                    <td className="whitespace-nowrap font-semibold text-ink">{formatToman(row.price, locale, {compact: true})}</td>
                    <td>
                      <div className="flex flex-col gap-0.5">
                        <StatusPill
                          label={row.checkedIn ? t('checkedIn') : t('notCheckedIn')}
                          status={row.checkedIn ? 'active' : 'pending'}
                        />
                        <span className="font-mono text-[7px] text-muted-2">
                          {row.checkedIn ? row.checkinTime : '—'}
                        </span>
                      </div>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={() => toggleCheckin(row.id)}
                        className={cn(
                          'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[8px] font-medium transition',
                          row.checkedIn
                            ? 'border-line text-muted hover:border-amber-500/30 hover:text-amber-600'
                            : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15',
                        )}
                      >
                        {row.checkedIn ? <CheckCircle2 className="size-3" /> : <Check className="size-3" />}
                        {row.checkedIn ? (isFa ? 'ثبت‌شده' : 'Checked in') : isFa ? 'ثبت ورود' : 'Check in'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5 text-[8px] text-muted-2">
          <span>
            {isFa
              ? `${formatNumber(filtered.length, locale)} از ${formatNumber(rows.length, locale)} حاضر`
              : `${filtered.length} of ${rows.length} attendees`}
          </span>
          <span>{isFa ? 'آخرین همگام‌سازی: همین حالا' : 'Last synced: just now'}</span>
        </div>
      </section>
    </div>
  );
}
