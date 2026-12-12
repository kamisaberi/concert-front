'use client';

import {useEffect, useMemo, useState} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {useLocale, useTranslations} from 'next-intl';
import {QRCodeSVG} from 'qrcode.react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  Download,
  MapPin,
  Printer,
  ScanLine,
  Send,
  Ticket,
  X,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {accountTickets} from '@/data/account';
import {getEvent, getVenue} from '@/data/catalog';
import {
  formatDate,
  formatMonthDay,
  formatToman,
  formatTime,
  pick,
} from '@/lib/format';
import {useOrderStore} from '@/lib/order-store';
import {accessToken} from '@/lib/api';
import {splitDateTime, text} from '@/lib/api-adapters';
import {
  fetchMyOrders,
  fetchMyTickets,
  splitSeatLabel,
  type ApiOrder,
  type ApiTicket,
} from '@/lib/order-api';
import type {LocalizedText} from '@/lib/types';
import type {AppLocale} from '@/i18n/routing';

interface UnifiedTicket {
  key: string;
  id: string;
  orderId: string;
  eventSlug: string;
  eventTitle?: LocalizedText;
  eventImage?: string;
  eventBanner?: string;
  date: string;
  time: string;
  venueSlug: string;
  venueName?: LocalizedText;
  section: string;
  row?: string;
  seat?: string;
  tier: string;
  status: 'upcoming' | 'past' | 'cancelled';
  gate: string;
  qrValue: string;
  quantity: number;
  purchased: boolean;
  total?: number;
}

type Filter = 'upcoming' | 'past' | 'all';

function downloadIcs(ticket: UnifiedTicket, title: string, venue: string) {
  const start = `${ticket.date.replace(/-/g, '')}T${ticket.time.replace(':', '')}00`;
  const endHour = String(Math.min(23, Number(ticket.time.slice(0, 2)) + 2)).padStart(2, '0');
  const end = `${ticket.date.replace(/-/g, '')}T${endHour}${ticket.time.slice(3, 5)}00`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Aryotik//Tickets//FA',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Tehran',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0330',
    'TZOFFSETTO:+0330',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${ticket.id}@aryotik.com`,
    `DTSTAMP:${start}Z`,
    `DTSTART;TZID=Asia/Tehran:${start}`,
    `DTEND;TZID=Asia/Tehran:${end}`,
    `SUMMARY:${title}`,
    `LOCATION:${venue}`,
    `DESCRIPTION:Aryotik ticket ${ticket.id} — row ${ticket.row ?? '-'} seat ${ticket.seat ?? '-'} gate ${ticket.gate}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `aryotik-${ticket.id}.ics`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AccountTicketsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const isFa = locale === 'fa';
  const storedOrders = useOrderStore((state) => state.orders);
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [active, setActive] = useState<UnifiedTicket | null>(null);
  const [printTicket, setPrintTicket] = useState<UnifiedTicket | null>(null);
  const [apiTickets, setApiTickets] = useState<ApiTicket[]>([]);
  const [apiOrders, setApiOrders] = useState<ApiOrder[]>([]);
  const [hasToken, setHasToken] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  useEffect(() => {
    if (!accessToken()) return;
    setHasToken(true);
    setApiLoading(true);
    let cancelled = false;
    void Promise.all([fetchMyTickets('all'), fetchMyOrders(100)])
      .then(([ticketData, orderData]) => {
        if (cancelled) return;
        setApiTickets(ticketData.items);
        setApiOrders(orderData.items);
      })
      .catch(() => {
        if (!cancelled) {
          setApiTickets([]);
          setApiOrders([]);
        }
      })
      .finally(() => {
        if (!cancelled) setApiLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const tickets = useMemo<UnifiedTicket[]>(() => {
    if (hasToken) {
      const ordersById = new Map(apiOrders.map((order) => [order.id, order]));
      return apiTickets
        .map((ticket) => {
          const {date, time} = splitDateTime(ticket.date);
          const {row, seat} = splitSeatLabel(ticket.seat_label);
          const order = ordersById.get(ticket.order_id);
          const eventTitle = ticket.event_title
            ? text(ticket.event_title)
            : order?.event_title
              ? text(order.event_title)
              : undefined;
          const venueName = ticket.venue
            ? text(ticket.venue)
            : order?.venue
              ? text(order.venue)
              : undefined;
          const past = ticket.date ? new Date(ticket.date).getTime() < Date.now() : false;
          return {
            key: `api-${ticket.id}`,
            id: ticket.ticket_code,
            orderId: order?.order_id ?? String(ticket.order_id),
            eventSlug: ticket.event_slug ?? '',
            eventTitle,
            eventImage: ticket.event_image ?? undefined,
            eventBanner: ticket.event_image ?? undefined,
            date,
            time,
            venueSlug: '',
            venueName,
            section: ticket.tier_name
              ? pick(text(ticket.tier_name), locale)
              : locale === 'fa'
                ? 'بلیت'
                : 'Ticket',
            row,
            seat,
            tier: ticket.tier_name
              ? pick(text(ticket.tier_name), locale)
              : locale === 'fa'
                ? 'بلیت'
                : 'Ticket',
            status: past ? ('past' as const) : ('upcoming' as const),
            gate: order?.gate ?? 'A',
            qrValue: ticket.qr_payload,
            quantity: 1,
            purchased: true,
            total: order ? order.total_toman : undefined,
          };
        })
        .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    }

    const demo: UnifiedTicket[] = accountTickets.map((ticket) => ({
      key: ticket.id,
      id: ticket.id,
      orderId: ticket.orderId,
      eventSlug: ticket.eventSlug,
      date: ticket.date,
      time: ticket.time,
      venueSlug: ticket.venue,
      section: ticket.section,
      row: ticket.row,
      seat: ticket.seat,
      tier: pick(ticket.tier, locale),
      status: ticket.status,
      gate: ticket.gate,
      qrValue: `ARYOTIK|${ticket.id}|${ticket.eventSlug}`,
      quantity: 1,
      purchased: false,
    }));

    const purchased: UnifiedTicket[] = storedOrders
      .filter((order) => order.status === 'paid')
      .flatMap((order) =>
        order.lines.map((line, index) => ({
          key: `${order.id}-${index}`,
          id: `${order.id}-${String(index + 1).padStart(2, '0')}`,
          orderId: order.id,
          eventSlug: order.eventSlug,
          eventTitle: order.eventTitle,
          eventImage: order.image,
          eventBanner: order.image,
          date: order.date,
          time: order.time,
          venueSlug: order.venueSlug,
          venueName: order.venueName,
          section: pick(line.tierName, locale),
          row: line.row,
          seat: line.seat,
          tier: pick(line.tierName, locale),
          status: 'upcoming' as const,
          gate: order.gate,
          qrValue: `ARYOTIK|${order.id}-${index + 1}|${order.eventSlug}|${order.showtimeId}`,
          quantity: line.quantity,
          purchased: true,
          total: order.total,
        })),
      );

    const all = [...purchased, ...demo];
    const upcoming = all
      .filter((ticket) => ticket.status === 'upcoming')
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    const past = all
      .filter((ticket) => ticket.status !== 'upcoming')
      .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    return [...upcoming, ...past];
  }, [apiOrders, apiTickets, hasToken, locale, storedOrders]);

  const filtered = tickets.filter((ticket) =>
    filter === 'all' ? true : filter === 'upcoming' ? ticket.status === 'upcoming' : ticket.status !== 'upcoming',
  );

  const counts = {
    upcoming: tickets.filter((ticket) => ticket.status === 'upcoming').length,
    past: tickets.filter((ticket) => ticket.status !== 'upcoming').length,
    all: tickets.length,
  };

  const activeEvent = active ? getEvent(active.eventSlug) : undefined;
  const activeVenue = active ? getVenue(active.venueSlug) : undefined;
  const activeTitle =
    activeEvent?.title ??
    active?.eventTitle ?? {fa: active?.eventSlug ?? '', en: active?.eventSlug ?? ''};
  const activeImage = activeEvent?.image ?? active?.eventImage ?? '/images/poster-show.jpg';
  const activeVenueName =
    activeVenue?.name ??
    active?.venueName ?? {fa: active?.venueSlug ?? '', en: active?.venueSlug ?? ''};

  function startPrint(ticket: UnifiedTicket) {
    setPrintTicket(ticket);
    window.setTimeout(() => window.print(), 120);
  }

  return (
    <div>
      <div className="print:hidden">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <Ticket className="size-3.5" />
            {t('navTickets')}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,3.2vw,2.3rem)] font-extrabold tracking-tight text-ink">
            {t('ticketsTitle')}
          </h1>
          <p className="mt-1.5 text-[11px] text-muted">{t('ticketsSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[9px] font-medium text-emerald-300">
            <span className="glow-dot size-1.5 rounded-full bg-emerald-400" />
            {t('ticketCount', {count: counts.upcoming})}
          </span>
          <Link href="/events" className="btn-base btn-outline !h-9 !text-[10px]">
            {t('browseEvents')}
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {([
          ['upcoming', t('ticketsUpcoming')],
          ['past', t('ticketsPast')],
          ['all', t('ticketsAll')],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold transition',
              filter === key ? 'bg-rose-500 text-white' : 'border border-line bg-surface text-muted hover:text-ink',
            )}
          >
            {label}
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 font-mono text-[8px]',
                filter === key ? 'bg-white/15 text-white' : 'bg-surface-3 text-muted-2',
              )}
            >
              {counts[key]}
            </span>
          </button>
        ))}
        <p className="ms-auto hidden items-center gap-1.5 text-[8px] text-zinc-600 sm:flex">
          <CheckCircle2 className="size-3 text-emerald-400/70" />
          {isFa ? 'بلیت‌های خریداری‌شده به‌صورت خودکار اینجا ظاهر می‌شوند.' : 'Purchased tickets appear here automatically.'}
        </p>
      </div>

      {apiLoading ? (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-line bg-white/[.03]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-surface-2 text-zinc-600">
            <Ticket className="size-6" />
          </span>
          <h2 className="mt-4 text-sm font-bold text-ink">{t('emptyTicketsTitle')}</h2>
          <p className="mt-1.5 max-w-xs text-[10px] leading-6 text-muted">{t('emptyTicketsText')}</p>
          <Link href="/events" className="btn-base btn-primary mt-5 !h-9 !text-[10px]">
            {t('browseEvents')}
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((ticket) => {
            const localEvent = getEvent(ticket.eventSlug);
            const localVenue = getVenue(ticket.venueSlug);
            const event = localEvent ?? {
              title: ticket.eventTitle ?? {fa: ticket.eventSlug, en: ticket.eventSlug},
              image: ticket.eventImage ?? '/images/poster-show.jpg',
              banner:
                ticket.eventBanner ??
                ticket.eventImage ??
                '/images/poster-show.jpg',
            };
            const venueName = localVenue
              ? pick(localVenue.name, locale)
              : ticket.venueName
                ? pick(ticket.venueName, locale)
                : ticket.venueSlug;
            const past = ticket.status !== 'upcoming';
            return (
              <article
                key={ticket.key}
                className={cn(
                  'print-card overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-white/20',
                  past && 'opacity-75 hover:opacity-100',
                )}
              >
                <div className="mk-media relative h-16 overflow-hidden">
                  <Image src={event.banner} alt="" fill className="object-cover" sizes="400px" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/60 to-transparent" />
                  <div className="absolute inset-x-3 bottom-2 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[8px] font-medium text-white/80 backdrop-blur">
                      {ticket.tier}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[8px] font-semibold backdrop-blur',
                        past
                          ? 'border border-white/10 bg-black/40 text-zinc-400'
                          : ticket.purchased
                            ? 'border border-emerald-400/25 bg-emerald-500/20 text-emerald-200'
                            : 'border border-rose-400/25 bg-rose-500/20 text-rose-200',
                      )}
                    >
                      {past ? (isFa ? 'گذشته' : 'Past') : ticket.purchased ? (isFa ? 'خرید تازه' : 'New') : t('ticketsUpcoming')}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 px-3.5 pb-3">
                  <div className="relative -mt-7 h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-lg">
                    <Image src={event.image} alt={pick(event.title, locale)} fill className="object-cover" sizes="80px" />
                  </div>
                  <div className="min-w-0 flex-1 pt-1">
                    <h2 className="truncate text-[12px] font-bold text-ink">{pick(event.title, locale)}</h2>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-muted">
                      <MapPin className="size-2.5 shrink-0" />
                      {venueName}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-zinc-300">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-2.5 text-rose-300/70" />
                        {formatMonthDay(ticket.date, locale)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock3 className="size-2.5 text-rose-300/70" />
                        {formatTime(ticket.time, locale)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-[1fr_auto] border-t border-dashed border-line">
                  <div className="p-3.5">
                    <dl className="grid grid-cols-3 gap-2 text-[8px]">
                      <div>
                        <dt className="text-muted-2">{t('section')}</dt>
                        <dd className="mt-0.5 truncate font-semibold text-ink">{ticket.section}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-2">{isFa ? 'ردیف / صندلی' : 'Row / seat'}</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                          {ticket.row ? `${ticket.row} / ${ticket.seat}` : `${ticket.quantity} ×`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-2">{t('gate')}</dt>
                        <dd className="mt-0.5 font-semibold text-ink">{ticket.gate}</dd>
                      </div>
                    </dl>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => setActive(ticket)} className="btn-base btn-primary !h-7 !px-2.5 !text-[9px]">
                        <ScanLine className="size-3" />
                        {t('viewQr')}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadIcs(ticket, pick(event.title, locale), venueName)}
                        className="btn-base btn-outline !h-7 !px-2.5 !text-[9px]"
                      >
                        <CalendarPlus className="size-3" />
                        {t('addCalendar')}
                      </button>
                      <button
                        type="button"
                        onClick={() => startPrint(ticket)}
                        className="btn-base btn-outline !h-7 !px-2.5 !text-[9px]"
                        aria-label={t('downloadPdf')}
                      >
                        <Download className="size-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex w-[86px] flex-col items-center justify-center gap-1.5 border-s border-dashed border-line p-2.5">
                    <div className="rounded-md bg-white p-1">
                      <QRCodeSVG value={ticket.qrValue} size={50} level="M" marginSize={0} />
                    </div>
                    <span className="font-mono text-[7px] text-muted-2" dir="ltr">
                      {ticket.id}
                    </span>
                    <span className="text-[7px] text-zinc-600">{isFa ? 'ورود با اسکن' : 'Scan at gate'}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-line bg-surface p-4">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
        <p className="text-[9px] leading-6 text-muted">{t('upcomingReminder')}</p>
      </div>

      <Dialog.Root open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="mk-portal fixed inset-x-3 top-1/2 z-[90] mx-auto max-h-[92vh] w-auto max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/10 bg-[#151519] p-5 shadow-float outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] uppercase tracking-[0.16em] text-rose-300">{t('scanTitle')}</p>
                <Dialog.Title className="mt-1 text-sm font-bold text-ink">{t('details')}</Dialog.Title>
              </div>
              <Dialog.Close asChild>
                <button type="button" aria-label={isFa ? 'بستن' : 'Close'} className="icon-btn !size-8">
                  <X className="size-4" />
                </button>
              </Dialog.Close>
            </div>

            {active && (
              <div className="mt-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg">
                    <Image src={activeImage} alt={pick(activeTitle, locale)} fill className="object-cover" sizes="48px" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold text-ink">{pick(activeTitle, locale)}</p>
                    <p className="mt-0.5 truncate text-[9px] text-muted">
                      {pick(activeVenueName, locale)}
                    </p>
                    <p className="mt-1 text-[9px] text-zinc-300">
                      {formatDate(active.date, locale, 'full')} · {formatTime(active.time, locale)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col items-center rounded-2xl border border-line bg-surface p-5">
                  <div className="rounded-xl bg-white p-3">
                    <QRCodeSVG value={active.qrValue} size={184} level="M" marginSize={1} />
                  </div>
                  <p className="mt-3 font-mono text-[11px] font-bold tracking-wider text-ink" dir="ltr">{active.id}</p>
                  <p className="mt-1 text-[8px] text-muted-2">
                    {isFa ? 'این کد را در ورودی نشان دهید. هر کد فقط یک‌بار معتبر است.' : 'Show this at the entrance. Each code is valid once.'}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-[9px]">
                  {[
                    {label: t('section'), value: active.section},
                    {label: t('rowSeat', {row: active.row ?? '—', seat: active.seat ?? '—'}), value: `×${active.quantity}`},
                    {label: t('gate'), value: active.gate},
                    {label: t('orderNumber'), value: active.orderId},
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-line bg-surface-2/60 p-2.5">
                      <p className="text-[8px] text-muted-2">{item.label}</p>
                      <p className="mt-0.5 truncate font-semibold text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      startPrint(active);
                      setActive(null);
                    }}
                    className="btn-base btn-primary flex-1 !h-9 !text-[10px]"
                  >
                    <Printer className="size-3.5" />
                    {t('downloadPdf')}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadIcs(active, pick(activeTitle, locale), pick(activeVenueName, locale))}
                    className="btn-base btn-outline !h-9 !text-[10px]"
                    aria-label={t('addCalendar')}
                  >
                    <CalendarPlus className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success(isFa ? 'لینک انتقال بلیت آماده شد (نمایشی).' : 'Ticket transfer link ready (demo).')}
                    className="btn-base btn-outline !h-9 !text-[10px]"
                    aria-label={t('transfer')}
                  >
                    <Send className="size-3.5 rtl:-scale-x-100" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[8px] text-zinc-600">
                  {isFa ? 'برای ذخیره PDF، در پنجره چاپ «Save as PDF» را انتخاب کنید.' : 'In the print dialog, choose “Save as PDF”.'}
                </p>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      </div>

      {printTicket && printTicket.eventSlug ? (() => {
        const localEvent = getEvent(printTicket.eventSlug);
        const localVenue = getVenue(printTicket.venueSlug);
        const event = localEvent ?? {
          title:
            printTicket.eventTitle ?? {
              fa: printTicket.eventSlug,
              en: printTicket.eventSlug,
            },
        };
        const venueName = localVenue
          ? pick(localVenue.name, locale)
          : printTicket.venueName
            ? pick(printTicket.venueName, locale)
            : printTicket.venueSlug;
        return (
          <div className="hidden text-black print:block" dir={isFa ? 'rtl' : 'ltr'}>
            <div className="mx-auto max-w-lg border border-zinc-300 p-8">
              <div className="flex items-center justify-between border-b border-zinc-300 pb-4">
                <div>
                  <p className="text-xl font-black">ARYOTIK</p>
                  <p className="text-xs text-zinc-500">{isFa ? 'بلیت الکترونیک' : 'Electronic ticket'}</p>
                </div>
                <p className="font-mono text-xs">{printTicket.id}</p>
              </div>
              <h1 className="mt-5 text-2xl font-bold">{pick(event.title, locale)}</h1>
              <p className="mt-1 text-sm text-zinc-600">{venueName}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <p><span className="text-zinc-500">{isFa ? 'تاریخ:' : 'Date:'}</span> {formatDate(printTicket.date, locale, 'full')}</p>
                <p><span className="text-zinc-500">{isFa ? 'ساعت:' : 'Time:'}</span> {formatTime(printTicket.time, locale)}</p>
                <p><span className="text-zinc-500">{isFa ? 'بخش:' : 'Section:'}</span> {printTicket.section}</p>
                <p><span className="text-zinc-500">{isFa ? 'ردیف / صندلی:' : 'Row / seat:'}</span> {printTicket.row ?? '—'} / {printTicket.seat ?? '—'}</p>
                <p><span className="text-zinc-500">{isFa ? 'دروازه:' : 'Gate:'}</span> {printTicket.gate}</p>
                <p><span className="text-zinc-500">{isFa ? 'مبلغ:' : 'Total:'}</span> {printTicket.total ? formatToman(printTicket.total, locale) : '—'}</p>
              </div>
              <div className="mt-6 flex items-center gap-5 border-t border-dashed border-zinc-300 pt-5">
                <QRCodeSVG value={printTicket.qrValue} size={128} level="M" marginSize={1} />
                <p className="text-xs leading-6 text-zinc-600">
                  {isFa
                    ? 'این بلیت را در ورودی به همراه داشته باشید. هر کد QR فقط یک‌بار اسکن می‌شود.'
                    : 'Bring this ticket to the entrance. Each QR code can only be scanned once.'}
                </p>
              </div>
            </div>
          </div>
        );
      })() : null}
    </div>
  );
}
