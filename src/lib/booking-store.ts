'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {LocalizedText} from './types';

export interface ReservationLine {
  key: string;
  kind: 'seat' | 'tier';
  tierId: string;
  tierName: LocalizedText;
  price: number;
  quantity: number;
  seatCode?: string;
  row?: string;
  seat?: string;
  ticketCode?: string;
  qrPayload?: string;
}

export interface Reservation {
  /** Numeric reservation ID used by the FastAPI backend. */
  apiId?: number;
  reservationId: string;
  eventSlug: string;
  eventTitle: LocalizedText;
  showtimeId: string;
  date: string;
  time: string;
  venueName: LocalizedText;
  venueSlug: string;
  image: string;
  lines: ReservationLine[];
  subtotal?: number;
  discount?: number;
  serviceFee?: number;
  total?: number;
  promoCode?: string;
  createdAt: number;
  expiresAt: number;
  email?: string;
}

interface BookingState {
  reservation: Reservation | null;
  setReservation: (reservation: Reservation) => void;
  updateEmail: (email: string) => void;
  clearReservation: () => void;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      reservation: null,
      setReservation: (reservation) => set({reservation}),
      updateEmail: (email) =>
        set((state) => ({
          reservation: state.reservation
            ? {...state.reservation, email}
            : state.reservation,
        })),
      clearReservation: () => set({reservation: null}),
    }),
    {
      name: 'aryotik-reservation',
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      partialize: (state) => ({reservation: state.reservation}),
    },
  ),
);

export function reservationSubtotal(reservation: Reservation | null): number {
  if (!reservation) return 0;
  return reservation.lines.reduce(
    (total, line) => total + line.price * line.quantity,
    0,
  );
}

export function reservationCount(reservation: Reservation | null): number {
  if (!reservation) return 0;
  return reservation.lines.reduce((total, line) => total + line.quantity, 0);
}
