import type {EventItem, TicketTier} from './types';

export interface LayoutSeat {
  id: string;
  row: string;
  number: number;
  tierId: string;
  tierColor: 'regular' | 'vip' | 'cip';
  price: number;
  status: 'available' | 'occupied' | 'blocked';
  accessible?: boolean;
}

export interface LayoutRow {
  label: string;
  seats: LayoutSeat[];
}

export interface SeatLayout {
  rows: LayoutRow[];
  tiers: TicketTier[];
  stageLabel: 'stage' | 'screen';
}

const ROW_LABELS = 'ABCDEFGHJKLMNP'.split('');

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 100000;
  }
  return hash;
}

/**
 * Builds a deterministic, event-specific auditorium. The layout is only for the
 * demo; a real implementation receives rows/sections from the ticketing API.
 */
export function buildSeatLayout(
  event: EventItem,
  options?: {excludeTierIds?: string[]},
): SeatLayout {
  const tiers = event.tiers.filter(
    (tier) => !(options?.excludeTierIds ?? []).includes(tier.id),
  );
  const seed = hashString(event.slug);
  const isCinema = event.category === 'cinema';
  const rowCount = isCinema ? 9 : event.mode === 'hybrid' ? 10 : 11;
  const baseSeats = isCinema ? 16 : 18;
  const cipTier = event.tiers.find((tier) => tier.color === 'cip');
  const vipTier = event.tiers.find((tier) => tier.color === 'vip');
  const regularTier = event.tiers.find((tier) => tier.color === 'regular');
  const fallbackTier = event.tiers[0];

  const tierForRow = (rowIndex: number): TicketTier => {
    if (rowIndex <= 1) return cipTier ?? vipTier ?? regularTier ?? fallbackTier;
    if (rowIndex <= 4) return vipTier ?? regularTier ?? fallbackTier;
    return regularTier ?? fallbackTier;
  };

  const rows = Array.from({length: rowCount}, (_, rowIndex) => {
    const tier = tierForRow(rowIndex);
    const label = ROW_LABELS[rowIndex] ?? `R${rowIndex + 1}`;
    const shrink = rowIndex > 6 ? Math.min(2, rowIndex - 6) : 0;
    const seatsPerRow = baseSeats - shrink;
    const seats: LayoutSeat[] = Array.from({length: seatsPerRow}, (_, seatIndex) => {
      const number = seatIndex + 1;
      const value = (seed + rowIndex * 37 + number * 17 + number * rowIndex) % 100;
      const occupied = value < 19 || (value > 87 && value < 91);
      const blocked = value === 99 || (rowIndex === 0 && number > seatsPerRow - 2);
      const accessible =
        rowIndex === rowCount - 1 && (number === 1 || number === seatsPerRow);

      return {
        id: `${label}-${number}`,
        row: label,
        number,
        tierId: tier.id,
        tierColor: tier.color,
        price: tier.price,
        status: occupied ? 'occupied' : blocked ? 'blocked' : 'available',
        accessible,
      };
    });

    return {label, seats};
  });

  return {
    rows,
    tiers,
    stageLabel: isCinema ? 'screen' : 'stage',
  };
}

export const TIER_HEX: Record<LayoutSeat['tierColor'], string> = {
  regular: '#2dd4bf',
  vip: '#f59e0b',
  cip: '#a855f7',
};

export function tierHex(tier: TicketTier): string {
  return TIER_HEX[tier.color];
}
