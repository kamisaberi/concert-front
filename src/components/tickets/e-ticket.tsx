import Image from 'next/image';
import {CalendarDays, Clock3, MapPin, ScanLine, Ticket} from 'lucide-react';
import {QRCodeSVG} from 'qrcode.react';
import {
  formatMonthDay,
  formatNumber,
  formatTime,
  formatWeekday,
  pick,
} from '@/lib/format';
import type {StoredOrder} from '@/lib/order-store';
import type {ReservationLine} from '@/lib/booking-store';
import type {AppLocale} from '@/i18n/routing';

export function ETicket({
  order,
  line,
  index,
  locale,
}: {
  order: StoredOrder;
  line: ReservationLine;
  index: number;
  locale: AppLocale;
}) {
  const ticketCode =
    line.ticketCode ??
    `${order.id.replace('ARY-', 'ARY-')}-${String(index + 1).padStart(2, '0')}`;
  const qrValue =
    line.qrPayload ?? `ARYOTIK|${ticketCode}|${order.eventSlug}|${order.showtimeId}`;
  const seatLabel =
    line.kind === 'seat'
      ? locale === 'fa'
        ? `ردیف ${line.row} · صندلی ${line.seat}`
        : `Row ${line.row} · Seat ${line.seat}`
      : `${formatNumber(line.quantity, locale)} ${locale === 'fa' ? 'بلیت' : 'tickets'}`;

  return (
    <article className="print-ticket overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft bg-gradient-to-r from-rose-500/[.12] via-transparent to-transparent px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-rose-500 text-[10px] font-black text-white">
            M
          </span>
          <span className="font-display text-[10px] font-bold tracking-wide text-ink">ARYOTIK</span>
        </div>
        <span className="font-mono text-[9px] text-muted-2" dir="ltr">
          {ticketCode}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto]">
        <div className="min-w-0 p-4">
          <div className="flex gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={order.image}
                alt={pick(order.eventTitle, locale)}
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-xs font-bold leading-5 text-ink">
                {pick(order.eventTitle, locale)}
              </h3>
              <p className="mt-1 truncate text-[9px] text-muted">{pick(order.venueName, locale)}</p>
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-rose-400/20 bg-rose-500/10 px-2 py-0.5 text-[8px] font-semibold text-rose-300">
                <Ticket className="size-2.5" />
                {pick(line.tierName, locale)}
              </p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line-soft pt-3 text-[9px]">
            <div>
              <dt className="text-muted-2">{locale === 'fa' ? 'تاریخ' : 'Date'}</dt>
              <dd className="mt-0.5 flex items-center gap-1 font-medium text-ink">
                <CalendarDays className="size-3 text-rose-300/70" />
                {formatWeekday(order.date, locale)}، {formatMonthDay(order.date, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-2">{locale === 'fa' ? 'ساعت' : 'Time'}</dt>
              <dd className="mt-0.5 flex items-center gap-1 font-medium text-ink">
                <Clock3 className="size-3 text-rose-300/70" />
                {formatTime(order.time, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-2">{locale === 'fa' ? 'صندلی' : 'Seat'}</dt>
              <dd className="mt-0.5 font-medium text-ink">{seatLabel}</dd>
            </div>
            <div>
              <dt className="text-muted-2">{locale === 'fa' ? 'دروازه' : 'Gate'}</dt>
              <dd className="mt-0.5 font-medium text-ink">{order.gate}</dd>
            </div>
          </dl>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line-soft pt-2.5 text-[8px] text-muted-2">
            <span className="truncate">
              {locale === 'fa' ? 'برای' : 'For'} {order.attendee.fullName}
            </span>
            <span className="flex items-center gap-1 font-medium text-rose-300">
              <MapPin className="size-2.5" />
              {locale === 'fa' ? 'ورودی اصلی' : 'Main entrance'}
            </span>
          </div>
        </div>

        <div className="relative flex w-[116px] shrink-0 flex-col items-center justify-center gap-2 border-s border-dashed border-line px-3 py-4">
          <span className="absolute -start-[5px] -top-[5px] size-2.5 rounded-full bg-canvas" />
          <span className="absolute -bottom-[5px] -start-[5px] size-2.5 rounded-full bg-canvas" />
          <div className="rounded-lg bg-white p-1.5">
            <QRCodeSVG value={qrValue} size={68} level="M" marginSize={0} />
          </div>
          <span className="flex items-center gap-1 text-[8px] font-medium text-muted-2">
            <ScanLine className="size-2.5" />
            {locale === 'fa' ? 'دم در اسکن کنید' : 'Scan at gate'}
          </span>
        </div>
      </div>
    </article>
  );
}
