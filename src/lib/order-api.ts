/**
 * Order/ticket API helpers shared by checkout result and account pages.
 */
import {apiFetchAuthed} from '@/lib/api';
import {splitDateTime, text} from '@/lib/api-adapters';
import type {ReservationLine} from '@/lib/booking-store';
import type {StoredOrder} from '@/lib/order-store';
import type {LocalizedText} from '@/lib/types';

type Json = Record<string, any>;

export interface ApiTicket {
  id: number;
  ticket_code: string;
  order_id: number;
  status: string;
  event_id: number;
  event_slug: string | null;
  event_title: {fa: string; en: string} | null;
  event_image: string | null;
  showtime_id: number;
  date: string | null;
  venue: {fa: string; en: string} | null;
  tier_name: {fa: string; en: string} | null;
  tier_color: string | null;
  seat_label: string | null;
  attendee_name: string;
  qr_payload: string;
  is_checked_in: boolean;
  checked_in_at: string | null;
}

export interface ApiOrder {
  id: number;
  order_id: string;
  status: string;
  user_id: number;
  event_id: number;
  event_slug: string | null;
  event_title: {fa: string; en: string} | null;
  showtime_id: number;
  date: string | null;
  venue: {fa: string; en: string} | null;
  attendee: {full_name: string; phone: string; email: string | null};
  subtotal_toman: number;
  discount_toman: number;
  service_fee_toman: number;
  total_toman: number;
  total_paid_toman: number;
  promo_code: string | null;
  payment_method: string;
  shaparak_ref_id: string | null;
  ticket_count: number;
  gate: string;
  created_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  refund_reason: string | null;
  tickets?: ApiTicket[];
}

export interface Paginated<T> {
  items: T[];
  pagination: {
    total_count: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

export function splitSeatLabel(label?: string | null): {row?: string; seat?: string} {
  if (!label) return {};
  const match = /^([A-Za-z]+)[\s_-]*(\d+)$/.exec(label.trim());
  if (!match) return {};
  return {row: match[1], seat: match[2]};
}

export function mapOrderStatus(status: string): StoredOrder['status'] {
  if (status === 'paid') return 'paid';
  if (status === 'refunded') return 'refunded';
  if (status === 'pending') return 'pending';
  return 'failed';
}

export function fetchMyOrders(limit = 50, status?: string): Promise<Paginated<ApiOrder>> {
  const query = new URLSearchParams({limit: String(limit)});
  if (status) query.set('status', status);
  return apiFetchAuthed<Paginated<ApiOrder>>(`/orders/me?${query.toString()}`);
}

export function fetchMyTickets(filter: 'all' | 'upcoming' | 'past' = 'all') {
  return apiFetchAuthed<{items: ApiTicket[]; count: number}>(
    `/tickets/me?filter=${filter}`,
  );
}

export function fetchOrderByCode(code: string): Promise<ApiOrder> {
  return apiFetchAuthed<ApiOrder>(`/orders/me/by-code/${encodeURIComponent(code)}`);
}

/** Build the local display order used by checkout result / account UIs. */
export function orderToStoredOrder(order: ApiOrder): StoredOrder {
  const tickets = order.tickets ?? [];
  const {date, time} = splitDateTime(order.date);
  const image =
    tickets.find((ticket) => ticket.event_image)?.event_image ??
    '/images/poster-show.jpg';
  const linePrice =
    tickets.length > 0
      ? Math.round(Number(order.subtotal_toman ?? 0) / tickets.length)
      : 0;
  const lines: ReservationLine[] = tickets.map((ticket) => {
    const {row, seat} = splitSeatLabel(ticket.seat_label);
    return {
      key: `api-ticket-${ticket.id}`,
      kind: ticket.seat_label ? 'seat' : 'tier',
      tierId: String(ticket.id),
      tierName: ticket.tier_name ? text(ticket.tier_name) : {fa: '', en: ''},
      price: linePrice,
      quantity: 1,
      seatCode: ticket.seat_label ?? undefined,
      row,
      seat,
      ticketCode: ticket.ticket_code,
      qrPayload: ticket.qr_payload,
    };
  });

  return {
    id: order.order_id,
    reservationId: String(order.id),
    status: mapOrderStatus(order.status),
    attendee: {
      fullName: order.attendee?.full_name ?? '',
      mobile: order.attendee?.phone ?? '',
      email: order.attendee?.email ?? '',
    },
    eventSlug: order.event_slug ?? '',
    eventTitle: order.event_title ? text(order.event_title) : {fa: '', en: ''},
    showtimeId: String(order.showtime_id),
    date,
    time,
    venueName: order.venue ? text(order.venue) : {fa: '', en: ''},
    venueSlug: '',
    image,
    lines,
    subtotal: Number(order.subtotal_toman ?? 0),
    discount: Number(order.discount_toman ?? 0),
    serviceFee: Number(order.service_fee_toman ?? 0),
    total: Number(order.total_toman ?? 0),
    promoCode: order.promo_code ?? undefined,
    paymentRef: order.shaparak_ref_id ?? '',
    method: 'shaparak',
    gate: order.gate ?? 'A',
    createdAt: Date.parse(order.created_at) || Date.now(),
    paidAt: order.paid_at ? Date.parse(order.paid_at) : undefined,
  };
}

export function localized(value: unknown, fallback = ''): LocalizedText {
  if (value && typeof value === 'object') return text(value);
  return {fa: fallback, en: fallback};
}
