'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {Reservation, ReservationLine} from './booking-store';

export interface OrderAttendee {
  fullName: string;
  mobile: string;
  email: string;
}

export interface StoredOrder {
  id: string;
  reservationId: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  attendee: OrderAttendee;
  eventSlug: string;
  eventTitle: Reservation['eventTitle'];
  showtimeId: string;
  date: string;
  time: string;
  venueName: Reservation['venueName'];
  venueSlug: string;
  image: string;
  lines: ReservationLine[];
  subtotal: number;
  discount: number;
  serviceFee: number;
  total: number;
  promoCode?: string;
  paymentRef: string;
  method: 'shaparak';
  gate: string;
  createdAt: number;
  paidAt?: number;
}

interface OrderState {
  orders: StoredOrder[];
  createOrder: (
    order: Omit<StoredOrder, 'id' | 'paymentRef' | 'createdAt' | 'gate'> &
      Partial<Pick<StoredOrder, 'id' | 'paymentRef' | 'createdAt' | 'gate'>>,
  ) => StoredOrder;
  setStatus: (id: string, status: StoredOrder['status']) => void;
  getOrder: (id: string) => StoredOrder | undefined;
  clearOrders: () => void;
}

function randomDigits(length: number) {
  let value = '';
  for (let index = 0; index < length; index += 1) {
    value += Math.floor(Math.random() * 10);
  }
  return value;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      createOrder: (input) => {
        const now = Date.now();
        const {id, paymentRef, createdAt, gate, ...rest} = input;
        const order: StoredOrder = {
          ...rest,
          id: id ?? `ARY-${String(now).slice(-6)}`,
          paymentRef: paymentRef ?? `Shaparak-${randomDigits(7)}`,
          createdAt: createdAt ?? now,
          gate: gate ?? String.fromCharCode(65 + Math.floor(Math.random() * 3)),
        };
        set((state) => ({orders: [order, ...state.orders].slice(0, 30)}));
        return order;
      },
      setStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  status,
                  paidAt: status === 'paid' ? Date.now() : order.paidAt,
                }
              : order,
          ),
        })),
      getOrder: (id) => get().orders.find((order) => order.id === id),
      clearOrders: () => set({orders: []}),
    }),
    {
      name: 'aryotik-orders',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({orders: state.orders}),
    },
  ),
);

export const SERVICE_FEE_RATE = 0.03;

export function orderCount(order: StoredOrder | null | undefined): number {
  if (!order) return 0;
  return order.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export const promoCatalog = [
  {
    code: 'MELO20',
    kind: 'percent' as const,
    value: 20,
    maxDiscount: 2_000_000,
    minimum: 0,
  },
  {
    code: 'NOWRUZ',
    kind: 'fixed' as const,
    value: 300_000,
    maxDiscount: 300_000,
    minimum: 1_000_000,
  },
  {
    code: 'STUDENT10',
    kind: 'percent' as const,
    value: 10,
    maxDiscount: 900_000,
    minimum: 0,
  },
];

export interface PromoResult {
  valid: boolean;
  discount: number;
  label?: string;
}

export function evaluatePromo(code: string, subtotal: number): PromoResult {
  const normalized = code.trim().toUpperCase();
  const promo = promoCatalog.find((item) => item.code === normalized);
  if (!promo || subtotal < promo.minimum) return {valid: false, discount: 0};
  const raw =
    promo.kind === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : promo.value;
  return {
    valid: true,
    discount: Math.min(raw, promo.maxDiscount, subtotal),
    label: promo.code,
  };
}

export function orderTotals(subtotal: number, discount: number) {
  const discounted = Math.max(subtotal - discount, 0);
  const serviceFee = Math.round(discounted * SERVICE_FEE_RATE);
  return {
    subtotal,
    discount,
    serviceFee,
    total: discounted + serviceFee,
  };
}
