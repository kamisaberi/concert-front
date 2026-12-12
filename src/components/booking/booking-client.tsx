'use client';

import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Info,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {useBookingStore} from '@/lib/booking-store';
import {accessToken, ApiError} from '@/lib/api';
import {
  buildBookingLayout,
  createReservation,
  isUnauthorized,
  reservationFromApi,
  type ApiAvailability,
} from '@/lib/booking-api';
import type {LayoutSeat} from '@/lib/seat-layout';
import {
  formatDuration,
  formatMonthDay,
  formatNumber,
  formatTime,
  formatToman,
  formatWeekday,
  pick,
  pickList,
} from '@/lib/format';
import {getVenue} from '@/data/catalog';
import type {AppLocale} from '@/i18n/routing';
import type {EventItem, Showtime, TicketTier} from '@/lib/types';
import {SeatMap} from './seat-map';
import {Badge} from '@/components/ui/badge';

function TierQuantityCard({
  tier,
  quantity,
  locale,
  onAdd,
  onRemove,
  totalCount,
  max,
}: {
  tier: TicketTier;
  quantity: number;
  locale: AppLocale;
  onAdd: () => void;
  onRemove: () => void;
  totalCount: number;
  max: number;
}) {
  const soldOut = tier.remaining === 0;
  return (
    <div
      className={cn(
        'rounded-xl border p-3.5 transition',
        quantity > 0 ? 'border-rose-400/40 bg-rose-500/[.05]' : 'border-line bg-surface',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{
                backgroundColor:
                  tier.color === 'cip' ? '#a855f7' : tier.color === 'vip' ? '#f59e0b' : '#14b8a6',
              }}
            />
            <p className="text-xs font-semibold text-ink">{pick(tier.name, locale)}</p>
          </div>
          <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-muted">{pick(tier.description, locale)}</p>
        </div>
        <div className="shrink-0 text-end">
          <p className="text-xs font-bold text-ink">{formatToman(tier.price, locale, {compact: true})}</p>
          <p className="mt-0.5 text-[9px] text-muted-2">
            {soldOut
              ? locale === 'fa'
                ? 'تکمیل'
                : 'Sold out'
              : locale === 'fa'
                ? `${formatNumber(tier.remaining, locale)} مانده`
                : `${tier.remaining} left`}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-white/[.07] pt-2.5">
        <span className="text-[9px] text-muted-2">
          {pickList(tier.perks, locale)[0]}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRemove}
            disabled={quantity === 0}
            aria-label={locale === 'fa' ? 'کم کردن تعداد' : 'Decrease quantity'}
            className="flex size-7 items-center justify-center rounded-lg border border-line text-muted transition hover:border-white/20 hover:text-white disabled:opacity-30"
          >
            <Minus className="size-3" />
          </button>
          <span className="w-5 text-center font-mono text-[11px] text-ink">
            {formatNumber(quantity, locale)}
          </span>
          <button
            type="button"
            onClick={onAdd}
            disabled={soldOut || quantity >= tier.remaining || totalCount >= max}
            aria-label={locale === 'fa' ? 'افزودن بلیت' : 'Add ticket'}
            className="flex size-7 items-center justify-center rounded-lg border border-line text-muted transition hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-30"
          >
            <Plus className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BookingClient({
  event,
  showtime,
  availability,
}: {
  event: EventItem;
  showtime: Showtime;
  availability?: ApiAvailability | null;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Booking');
  const common = useTranslations('Common');
  const router = useRouter();
  const setReservation = useBookingStore((state) => state.setReservation);
  const localVenue = getVenue(event.venueSlug);
  const venueName = event.venueName ?? localVenue?.name ?? {fa: '', en: ''};
  const [selectedSeats, setSelectedSeats] = useState<LayoutSeat[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const maxSeats = 8;

  const {layout: seatLayout, tiers: effectiveTiers, seatedTierIds} = useMemo(
    () => buildBookingLayout(availability, event),
    [availability, event],
  );

  const quantityTiers =
    event.mode === 'general'
      ? effectiveTiers
      : effectiveTiers.filter((tier) => !seatedTierIds.has(tier.id));

  const quantityTotal = Object.values(quantities).reduce((sum, value) => sum + value, 0);
  const totalCount = selectedSeats.length + quantityTotal;
  const seatSubtotal = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const quantitySubtotal = effectiveTiers.reduce(
    (sum, tier) => sum + tier.price * (quantities[tier.id] ?? 0),
    0,
  );
  const subtotal = seatSubtotal + quantitySubtotal;
  const serviceFee = Math.round(subtotal * 0.03);
  const total = subtotal + serviceFee;

  function toggleSeat(seat: LayoutSeat) {
    setSelectedSeats((current) => {
      if (current.some((item) => item.id === seat.id)) {
        return current.filter((item) => item.id !== seat.id);
      }
      if (current.length >= maxSeats) {
        toast.error(
          locale === 'fa'
            ? `حداکثر ${formatNumber(maxSeats, locale)} صندلی در هر خرید`
            : `Up to ${maxSeats} seats per order`,
        );
        return current;
      }
      return [...current, seat];
    });
  }

  function addTier(tier: TicketTier) {
    if (totalCount >= maxSeats) {
      toast.error(
        locale === 'fa'
          ? `حداکثر ${formatNumber(maxSeats, locale)} بلیت در هر خرید`
          : `Up to ${maxSeats} tickets per order`,
      );
      return;
    }
    setQuantities((current) => ({
      ...current,
      [tier.id]: Math.min((current[tier.id] ?? 0) + 1, tier.remaining),
    }));
  }

  function removeTier(tier: TicketTier) {
    setQuantities((current) => ({
      ...current,
      [tier.id]: Math.max((current[tier.id] ?? 0) - 1, 0),
    }));
  }

  function removeSeat(seatId: string) {
    setSelectedSeats((current) => current.filter((seat) => seat.id !== seatId));
  }

  async function continueToCheckout() {
    if (totalCount === 0) {
      toast.error(
        locale === 'fa'
          ? 'ابتدا حداقل یک بلیت انتخاب کنید'
          : 'Select at least one ticket to continue',
      );
      return;
    }
    if (submitting) return;

    const nextPath = `/events/${event.slug}/book?showtime=${showtime.id}`;
    if (!accessToken()) {
      toast.error(
        locale === 'fa'
          ? 'برای رزرو صندلی ابتدا وارد حساب خود شوید.'
          : 'Sign in to reserve your seats.',
      );
      router.push(`/${locale}/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }

    setSubmitting(true);
    try {
      const reservation = await createReservation({
        showtimeId: Number(showtime.id),
        seatIds: selectedSeats.map((seat) => Number(seat.id)),
        tierQuantities: quantityTiers
          .map((tier) => ({
            tier_id: Number(tier.id),
            qty: quantities[tier.id] ?? 0,
          }))
          .filter((item) => item.qty > 0),
      });
      setReservation(reservationFromApi(reservation, event, showtime, venueName));
      router.push(`/${locale}/checkout`);
    } catch (error) {
      if (isUnauthorized(error)) {
        toast.error(
          locale === 'fa'
            ? 'نشست شما منقضی شده است؛ دوباره وارد شوید.'
            : 'Your session expired. Please sign in again.',
        );
        router.push(`/${locale}/login?next=${encodeURIComponent(nextPath)}`);
      } else if (error instanceof ApiError && error.code === 'seat_taken') {
        toast.error(
          locale === 'fa'
            ? 'یکی از صندلی‌ها همین لحظه رزرو شد. لطفاً صندلی دیگری انتخاب کنید.'
            : 'One of those seats was just taken. Please pick another.',
        );
        router.refresh();
      } else {
        toast.error(
          locale === 'fa'
            ? 'رزرو صندلی انجام نشد. دوباره تلاش کنید.'
            : 'Could not reserve your seats. Please try again.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  }
  const categoryLabel =
    event.category === 'cinema'
      ? common('movies')
      : event.category === 'theater'
        ? common('theater')
        : event.category === 'comedy'
          ? common('comedy')
          : common('concerts');

  return (
    <div className="pb-28 lg:pb-8">
      <div className="border-b border-line-soft bg-[#0b0b0e]">
        <div className="container-page py-4">
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center gap-1.5 text-[10px] text-muted transition hover:text-white"
          >
            <ArrowLeft className="size-3.5 rtl:rotate-180" />
            {t('backToEvent')}
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px]">
            <span className="text-rose-300">{categoryLabel}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400">{pick(event.title, locale)}</span>
            <span className="text-zinc-600">/</span>
            <span className="font-medium text-zinc-300">
              {t('step')} {formatNumber(1, locale)} {locale === 'fa' ? 'از ۳' : 'of 3'}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={cn(
                  'h-0.5 flex-1 rounded-full',
                  step === 1 ? 'bg-rose-500' : 'bg-white/[.08]',
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="container-page mt-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <Image
              src={event.image}
              alt={pick(event.title, locale)}
              fill
              className="object-cover"
              sizes="80px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-lg font-bold text-ink">{pick(event.title, locale)}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-rose-300/80" />
                {formatWeekday(showtime.date, locale)}، {formatMonthDay(showtime.date, locale)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-rose-300/80" />
                {formatTime(showtime.time, locale)}
              </span>
              {(venueName.fa || venueName.en) && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-rose-300/80" />
                  {pick(venueName, locale)}
                </span>
              )}
            </div>
          </div>
          <Link
            href={`/events/${event.slug}`}
            className="btn-base btn-outline h-9 shrink-0 !rounded-lg !text-[10px]"
          >
            {locale === 'fa' ? 'تغییر سانس' : 'Change show'}
          </Link>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">{event.mode === 'general' ? t('generalMode') : t('seatedMode')}</p>
            <h2 className="section-heading mt-3 !text-2xl">{t('title')}</h2>
            <p className="mt-1.5 text-xs text-muted">{t('subtitle')}</p>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted">
            <span className="badge-base border border-white/10 bg-white/[.04]">
              <Users className="size-3" />
              {event.mode === 'general'
                ? t('generalMode')
                : event.mode === 'hybrid'
                  ? t('hybridMode')
                  : t('seatedMode')}
            </span>
            <span className="badge-base border border-emerald-500/20 bg-emerald-400/[.08] text-emerald-300">
              <Lock className="size-3" />
              {locale === 'fa' ? 'رزرو ۱۰ دقیقه‌ای' : '10-min hold'}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="min-w-0 space-y-6">
            {seatLayout && (
              <SeatMap
                layout={seatLayout}
                selected={selectedSeats.map((seat) => seat.id)}
                onToggle={toggleSeat}
                maxSeats={maxSeats}
              />
            )}

            {quantityTiers.length > 0 && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      {event.mode === 'general'
                        ? t('tierTitle')
                        : locale === 'fa'
                          ? 'بلیت ایستاده / عمومی'
                          : 'Standing & general admission'}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {event.mode === 'general' ? t('tierSubtitle') : t('emptyGeneralText')}
                    </p>
                  </div>
                  <Badge tone="neutral">
                    {formatNumber(quantityTiers[0]?.remaining ?? 0, locale)}{' '}
                    {locale === 'fa' ? 'بلیت' : 'left'}
                  </Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {quantityTiers.map((tier) => (
                    <TierQuantityCard
                      key={tier.id}
                      tier={tier}
                      quantity={quantities[tier.id] ?? 0}
                      locale={locale}
                      totalCount={totalCount}
                      max={maxSeats}
                      onAdd={() => addTier(tier)}
                      onRemove={() => removeTier(tier)}
                    />
                  ))}
                </div>
              </div>
            )}

            {seatLayout && event.mode !== 'general' && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-surface p-3.5 text-[10px] text-muted">
                <span className="flex items-center gap-1.5">
                  <Info className="size-3.5 text-sky-400" />
                  {locale === 'fa'
                    ? 'صندلی‌های آبی‌رنگ دارای دسترسی ویلچر هستند.'
                    : 'Seats with a blue ring are wheelchair accessible.'}
                </span>
                <span>
                  {locale === 'fa'
                    ? 'برای دیدن قیمت، نشانگر را روی صندلی ببرید.'
                    : 'Hover over a seat to see its price.'}
                </span>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line-soft px-4 py-3.5">
                <h3 className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Ticket className="size-4 text-rose-300" />
                  {t('selectedSeats')}
                </h3>
                <span className="text-[10px] text-muted">
                  {formatNumber(totalCount, locale)} / {formatNumber(maxSeats, locale)}
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto px-4 py-3">
                {totalCount === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-white/[.04]">
                      <Ticket className="size-4 text-zinc-600" />
                    </span>
                    <p className="text-[11px] font-medium text-zinc-400">{t('emptyTitle')}</p>
                    <p className="mt-1 max-w-[220px] text-[9px] leading-5 text-zinc-600">
                      {event.mode === 'general' ? t('emptyGeneralText') : t('emptyText')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedSeats.map((seat) => {
                      const tier = effectiveTiers.find((item) => item.id === seat.tierId);
                      return (
                        <div
                          key={seat.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-2.5 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="flex size-6 items-center justify-center rounded-md text-[9px] font-bold"
                              style={{
                                backgroundColor:
                                  seat.tierColor === 'cip'
                                    ? 'rgba(168,85,247,.15)'
                                    : seat.tierColor === 'vip'
                                      ? 'rgba(245,158,11,.15)'
                                      : 'rgba(20,184,166,.15)',
                                color:
                                  seat.tierColor === 'cip'
                                    ? '#d8b4fe'
                                    : seat.tierColor === 'vip'
                                      ? '#fcd34d'
                                      : '#5eead4',
                              }}
                            >
                              {seat.row}
                              {formatNumber(seat.number, locale)}
                            </span>
                            <div>
                              <p className="text-[10px] font-medium text-zinc-200">
                                {tier ? pick(tier.name, locale) : ''}
                              </p>
                              <p className="text-[9px] text-zinc-500">
                                {t('row')} {seat.row} · {t('seat')} {formatNumber(seat.number, locale)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-400">
                              {formatToman(seat.price, locale, {compact: true})}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSeat(seat.id)}
                              className="text-zinc-600 transition hover:text-rose-300"
                              aria-label={`${t('remove')} ${seat.id}`}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {quantityTiers.map((tier) => {
                      const quantity = quantities[tier.id] ?? 0;
                      if (!quantity) return null;
                      return (
                        <div
                          key={tier.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-2.5 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex size-6 items-center justify-center rounded-md bg-rose-500/15 text-[9px] font-bold text-rose-300">
                              ×{formatNumber(quantity, locale)}
                            </span>
                            <div>
                              <p className="text-[10px] font-medium text-zinc-200">{pick(tier.name, locale)}</p>
                              <p className="text-[9px] text-zinc-500">{t('generalMode')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-400">
                              {formatToman(tier.price * quantity, locale, {compact: true})}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQuantities((current) => ({...current, [tier.id]: 0}))}
                              className="text-zinc-600 transition hover:text-rose-300"
                              aria-label={`${t('remove')} ${pick(tier.name, locale)}`}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-line-soft px-4 py-3.5 text-[11px]">
                <div className="flex justify-between text-muted">
                  <span>{t('subtotal')}</span>
                  <span className="text-zinc-200">{formatToman(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{locale === 'fa' ? 'کارمزد خدمات (۳٪)' : 'Service fee (3%)'}</span>
                  <span className="text-zinc-200">{formatToman(serviceFee, locale)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-line-soft pt-2.5">
                  <span className="text-xs font-semibold text-ink">{common('total')}</span>
                  <span className="text-sm font-bold text-white">{formatToman(total, locale)}</span>
                </div>
                <p className="text-[9px] leading-4 text-muted-2">{t('feesNote')}</p>
              </div>

              <div className="p-4 pt-0">
                <button
                  type="button"
                  onClick={continueToCheckout}
                  disabled={totalCount === 0 || submitting}
                  className="btn-base btn-primary h-11 w-full !rounded-xl disabled:opacity-50"
                >
                  {submitting
                    ? locale === 'fa'
                      ? 'در حال رزرو…'
                      : 'Reserving…'
                    : t('reserveContinue')}
                  {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </button>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[9px] text-muted-2">
                  <ShieldCheck className="size-3 text-emerald-400" />
                  {t('reserveNote')}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-white/[.02] px-3.5 py-2.5 text-[9px] leading-4 text-muted">
              <Info className="size-3.5 shrink-0 text-sky-400" />
              {locale === 'fa'
                ? 'این یک نسخه نمایشی است؛ صندلی‌ها و پرداخت واقعی نیستند.'
                : 'Availability, seat locking and payment are connected to the live API.'}
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-3 bottom-[82px] z-40 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#151519]/95 p-3 shadow-float backdrop-blur-xl lg:hidden">
        <div>
          <p className="text-[9px] text-zinc-500">
            {formatNumber(totalCount, locale)} {locale === 'fa' ? 'بلیت' : 'tickets'} · {t('subtotal')}
          </p>
          <p className="mt-0.5 text-sm font-bold text-white">{formatToman(total, locale)}</p>
        </div>
        <button
          type="button"
          onClick={continueToCheckout}
          disabled={totalCount === 0 || submitting}
          className="btn-base btn-primary h-10 disabled:opacity-40"
        >
          {submitting ? (locale === 'fa' ? 'در حال رزرو…' : 'Reserving…') : t('checkout')}
          {locale === 'fa' ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
        </button>
      </div>
    </div>
  );
}
