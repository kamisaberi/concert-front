/**
 * Booking and checkout API helpers.
 *
 * The backend returns numeric IDs and Toman totals; the UI works with the
 * application's `Reservation` shape. Everything conversion-related lives here
 * so booking/checkout components only deal with one representation.
 */
import {apiFetchAuthed, ApiError} from '@/lib/api';
import {text} from '@/lib/api-adapters';
import type {Reservation, ReservationLine} from '@/lib/booking-store';
import {buildSeatLayout, type LayoutRow, type LayoutSeat, type SeatLayout} from '@/lib/seat-layout';
import type {EventItem, LocalizedText, Showtime, TicketTier} from '@/lib/types';

type Json = Record<string, any>;

export interface ApiAvailabilityTier {
  id: number;
  code: string;
  color: string;
  name: {fa: string; en: string};
  price_toman: number;
  capacity: number;
  sold: number;
  locked: number;
  remaining: number;
}

export interface ApiAvailabilitySeat {
  seat_id: number;
  row: string;
  number: number;
  section?: string | null;
  tier_id: number;
  tier_code?: string | null;
  status: string;
  accessible: boolean;
  price_toman: number;
}

export interface ApiAvailability {
  showtime_id: number;
  event_id: number;
  event_slug: string;
  seating_mode: string;
  stage_label: 'stage' | 'screen';
  seat_map_layout: {rows: {label: string; seats: Json[]}[]};
  tiers: ApiAvailabilityTier[];
  seats: ApiAvailabilitySeat[];
  server_time: string;
}

export interface ApiReservationItem {
  id: number;
  kind: 'seat' | 'tier';
  tier_id: number;
  tier_name: {fa: string; en: string} | null;
  tier_color: string | null;
  seat_instance_id: number | null;
  seat_label: string | null;
  quantity: number;
  unit_price_toman: number;
  line_total_toman: number;
}

export interface ApiReservation {
  id: number;
  reservation_id: string;
  status: string;
  showtime_id: number;
  subtotal_toman: number;
  discount_toman: number;
  service_fee_toman: number;
  total_toman: number;
  final_amount_toman: number;
  promo_code: string | null;
  items: ApiReservationItem[];
  expires_at: string;
  created_at: string;
  remaining_seconds?: number;
}

export interface PromoApplyResult {
  is_valid: boolean;
  discount_amount_toman: number;
  new_final_amount_toman: number;
  message: string;
  subtotal_toman?: number;
  service_fee_toman?: number;
}

export interface CheckoutInitiateResult {
  order_id: number;
  order_code: string;
  payment_gateway_url: string;
  shaparak_token: string;
  amount_toman: number;
  reservation_expires_at: string;
}

function tierColor(value: unknown): TicketTier['color'] {
  return value === 'vip' || value === 'cip' ? value : 'regular';
}

function mergeTier(apiTier: ApiAvailabilityTier, eventTier?: TicketTier): TicketTier {
  return {
    id: String(apiTier.id),
    name: text(apiTier.name),
    description: eventTier?.description ?? {fa: '', en: ''},
    price: Number(apiTier.price_toman ?? 0),
    capacity: Number(apiTier.capacity ?? 0),
    remaining: Number(apiTier.remaining ?? 0),
    perks: eventTier?.perks ?? {fa: [], en: []},
    color: tierColor(apiTier.color),
  };
}

function parseSeatLabel(label?: string | null): {row?: string; seat?: string} {
  if (!label) return {};
  const match = /^([A-Za-z]+)[\s_-]*(\d+)$/.exec(label.trim());
  if (!match) return {};
  return {row: match[1], seat: match[2]};
}

/**
 * Converts API availability into the seat-map model. If the API call failed we
 * keep the previous deterministic demo layout so the page remains usable.
 */
export function buildBookingLayout(
  availability: ApiAvailability | null | undefined,
  event: EventItem,
): {layout: SeatLayout | null; tiers: TicketTier[]; seatedTierIds: Set<string>} {
  if (!availability) {
    const excluded =
      event.mode === 'hybrid'
        ? [event.tiers.find((tier) => tier.color === 'regular')?.id].filter(
            Boolean,
          ) as string[]
        : [];
    const layout = event.mode === 'general' ? null : buildSeatLayout(event, {excludeTierIds: excluded});
    return {
      layout,
      tiers: event.tiers,
      seatedTierIds: new Set(layout?.tiers.map((tier) => tier.id) ?? []),
    };
  }

  const eventTierById = new Map(event.tiers.map((tier) => [tier.id, tier]));
  const tiers = availability.tiers.map((tier) =>
    mergeTier(tier, eventTierById.get(String(tier.id))),
  );
  const tierById = new Map(tiers.map((tier) => [tier.id, tier]));

  if (event.mode === 'general' || !availability.seats?.length) {
    return {layout: null, tiers, seatedTierIds: new Set()};
  }

  const grouped = new Map<string, LayoutSeat[]>();
  for (const seat of availability.seats) {
    const tier = tierById.get(String(seat.tier_id));
    const row = grouped.get(seat.row) ?? [];
    row.push({
      id: String(seat.seat_id),
      row: seat.row,
      number: Number(seat.number),
      tierId: String(seat.tier_id),
      tierColor: tier?.color ?? 'regular',
      price: Number(seat.price_toman ?? tier?.price ?? 0),
      status:
        seat.status === 'available'
          ? 'available'
          : seat.status === 'blocked'
            ? 'blocked'
            : 'occupied',
      accessible: Boolean(seat.accessible),
    });
    grouped.set(seat.row, row);
  }

  const rows: LayoutRow[] = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'en', {numeric: true}))
    .map(([label, seats]) => ({
      label,
      seats: seats.sort((a, b) => a.number - b.number),
    }));
  const seatedTierIds = new Set(rows.flatMap((row) => row.seats.map((seat) => seat.tierId)));
  const layout: SeatLayout = {
    rows,
    tiers: tiers.filter((tier) => seatedTierIds.has(tier.id)),
    stageLabel: availability.stage_label === 'screen' ? 'screen' : 'stage',
  };

  return {layout, tiers, seatedTierIds};
}

export function reservationFromApi(
  data: ApiReservation,
  event: EventItem,
  showtime: Showtime,
  venueName: LocalizedText,
): Reservation {
  const lines: ReservationLine[] = (data.items ?? []).map((item) => {
    const {row, seat} = parseSeatLabel(item.seat_label);
    return {
      key: `reservation-item-${item.id}`,
      kind: item.kind,
      tierId: String(item.tier_id),
      tierName: item.tier_name ? text(item.tier_name) : {fa: '', en: ''},
      price: Number(item.unit_price_toman ?? 0),
      quantity: Number(item.quantity ?? 1),
      seatCode: item.seat_label ?? undefined,
      row,
      seat,
    };
  });

  return {
    apiId: data.id,
    reservationId: data.reservation_id,
    eventSlug: event.slug,
    eventTitle: event.title,
    showtimeId: String(showtime.id),
    date: showtime.date,
    time: showtime.time,
    venueName,
    venueSlug: event.venueSlug,
    image: event.image,
    lines,
    subtotal: Number(data.subtotal_toman ?? 0),
    discount: Number(data.discount_toman ?? 0),
    serviceFee: Number(data.service_fee_toman ?? 0),
    total: Number(data.total_toman ?? 0),
    promoCode: data.promo_code ?? undefined,
    createdAt: Date.parse(data.created_at) || Date.now(),
    expiresAt: Date.parse(data.expires_at) || Date.now() + 10 * 60 * 1000,
  };
}

export async function createReservation(input: {
  showtimeId: number;
  seatIds: number[];
  tierQuantities: {tier_id: number; qty: number}[];
}): Promise<ApiReservation> {
  return apiFetchAuthed<ApiReservation>('/booking/reservations', {
    method: 'POST',
    body: {
      showtime_id: input.showtimeId,
      seat_ids: input.seatIds,
      tier_quantities: input.tierQuantities,
    },
  });
}

export async function applyPromo(
  reservationId: number,
  promoCode: string,
): Promise<PromoApplyResult> {
  return apiFetchAuthed<PromoApplyResult>(
    `/booking/reservations/${reservationId}/promo`,
    {method: 'POST', body: {promo_code: promoCode}},
  );
}

export async function clearPromo(reservationId: number): Promise<void> {
  await apiFetchAuthed(`/booking/reservations/${reservationId}/promo`, {
    method: 'DELETE',
  });
}

export async function initiateCheckout(input: {
  reservationId: number;
  attendeeName: string;
  attendeePhone: string;
  attendeeEmail: string;
}): Promise<CheckoutInitiateResult> {
  return apiFetchAuthed<CheckoutInitiateResult>('/checkout/initiate-shaparak', {
    method: 'POST',
    body: {
      reservation_id: input.reservationId,
      attendee_name: input.attendeeName,
      attendee_phone: input.attendeePhone,
      attendee_email: input.attendeeEmail,
      accepted_terms: true,
    },
  });
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function availabilityRemaining(availability: ApiAvailability | null): number {
  if (!availability) return 0;
  return (availability.tiers ?? []).reduce(
    (sum, tier) => sum + Number(tier.remaining ?? 0),
    0,
  );
}
