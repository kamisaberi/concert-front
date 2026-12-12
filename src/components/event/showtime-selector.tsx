'use client';

import {useMemo, useState} from 'react';
import {ArrowLeft, ArrowRight, CalendarDays, Check, Clock, Ticket} from 'lucide-react';
import {useLocale} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {formatMonthDay, formatNumber, formatToman, formatWeekday, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {EventItem} from '@/lib/types';

export function ShowtimeSelector({event}: {event: EventItem}) {
  const locale = useLocale() as AppLocale;
  const dates = useMemo(
    () => [...new Set(event.showtimes.map((item) => item.date))],
    [event.showtimes],
  );
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const availableForDate = event.showtimes.filter((item) => item.date === selectedDate);
  const [selectedTime, setSelectedTime] = useState<string>(
    availableForDate.find((item) => !item.soldOut)?.id ?? availableForDate[0]?.id ?? '',
  );

  function chooseDate(date: string) {
    setSelectedDate(date);
    const first = event.showtimes.find((item) => item.date === date && !item.soldOut);
    setSelectedTime(first?.id ?? event.showtimes.find((item) => item.date === date)?.id ?? '');
  }

  const showtime = event.showtimes.find((item) => item.id === selectedTime);
  const totalRemaining = event.tiers.reduce((sum, tier) => sum + tier.remaining, 0);
  const lowStock = totalRemaining < 40;
  const onSale = event.status === 'on-sale';
  const disabled = !onSale || !showtime || showtime.soldOut;
  const href = `/events/${event.slug}/book?showtime=${showtime?.id ?? event.showtimes[0]?.id}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="border-b border-line-soft px-5 pb-4 pt-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
              {locale === 'fa' ? 'انتخاب سانس' : 'Choose a show'}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted">
              <CalendarDays className="size-3.5 text-rose-300" />
              {locale === 'fa' ? 'درها ۴۵ دقیقه قبل باز می‌شوند' : 'Doors open 45 min early'}
            </p>
          </div>
          <span
            className={cn(
              'badge-base',
              lowStock
                ? 'border border-amber-500/20 bg-amber-400/10 text-amber-300'
                : 'border border-emerald-500/20 bg-emerald-400/10 text-emerald-300',
            )}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {lowStock
              ? locale === 'fa'
                ? 'آخرین بلیت‌ها'
                : 'Last tickets'
              : locale === 'fa'
                ? 'در حال فروش'
                : 'On sale'}
          </span>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {dates.map((date) => (
            <button
              key={date}
              type="button"
              onClick={() => chooseDate(date)}
              className={cn(
                'flex min-w-[72px] flex-col items-center rounded-xl border px-3 py-2 transition',
                selectedDate === date
                  ? 'border-rose-400/40 bg-rose-500/10 text-white'
                  : 'border-line bg-surface-2 text-muted hover:border-white/20',
              )}
            >
              <span className="text-[9px] font-medium text-current opacity-60">
                {formatWeekday(date, locale)}
              </span>
              <span className="mt-1 text-xs font-bold">{formatMonthDay(date, locale)}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {availableForDate.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={item.soldOut}
              onClick={() => setSelectedTime(item.id)}
              className={cn(
                'relative flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition',
                selectedTime === item.id
                  ? 'border-rose-500 bg-rose-500 text-white'
                  : item.soldOut
                    ? 'cursor-not-allowed border-line bg-surface-2 text-muted-2 line-through opacity-50'
                    : 'border-line bg-surface-2 text-zinc-300 hover:border-white/25',
              )}
            >
              <Clock className="size-3" />
              {item.time}
              {item.soldOut && (
                <span className="text-[8px] no-underline opacity-70">
                  {locale === 'fa' ? 'تکمیل' : 'Sold out'}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 px-5 py-4">
        {event.tiers.map((tier) => (
          <div key={tier.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="size-2 rounded-full"
                style={{
                  backgroundColor:
                    tier.color === 'cip'
                      ? '#a855f7'
                      : tier.color === 'vip'
                        ? '#f59e0b'
                        : '#14b8a6',
                }}
              />
              <span className="text-[11px] text-zinc-300">{pick(tier.name, locale)}</span>
              {tier.remaining < 15 && (
                <span className="text-[9px] text-amber-400">
                  {locale === 'fa' ? `${formatNumber(tier.remaining, locale)} مانده` : `${tier.remaining} left`}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold text-ink">
              {formatToman(tier.price, locale, {compact: true})}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-line-soft p-4">
        <Link
          href={disabled ? `/events/${event.slug}` : href}
          aria-disabled={disabled}
          onClick={(clickEvent) => disabled && clickEvent.preventDefault()}
          className={cn(
            'btn-base btn-primary h-12 w-full !rounded-xl',
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <Ticket className="size-4" />
          {event.status === 'coming-soon'
            ? locale === 'fa'
              ? 'اطلاع‌رسانی بلیت‌فروشی'
              : 'Notify me when on sale'
            : event.status === 'sold-out'
              ? locale === 'fa'
                ? 'تکمیل ظرفیت'
                : 'Sold out'
              : event.mode === 'general'
                ? locale === 'fa'
                  ? 'انتخاب بلیت'
                  : 'Choose tickets'
                : locale === 'fa'
                  ? 'انتخاب صندلی'
                  : 'Select seats'}
          {!disabled &&
            (locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />)}
        </Link>
        <p className="mt-3 flex items-center justify-center gap-2 text-center text-[9px] leading-4 text-muted-2">
          <Check className="size-3 text-emerald-400" />
          {locale === 'fa'
            ? 'رزرو صندلی برای ۱۰ دقیقه — بدون کارمزد پنهان'
            : 'Seats held for 10 minutes — no hidden fees'}
        </p>
      </div>
    </div>
  );
}
