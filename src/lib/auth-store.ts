'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';

export interface AuthUser {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  city: string;
  createdAt: number;
}

interface AuthState {
  user: AuthUser | null;
  signIn: (user: Omit<AuthUser, 'createdAt'>) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({user: {...user, createdAt: Date.now()}}),
      signOut: () => set({user: null}),
    }),
    {
      name: 'aryotik-auth',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({user: state.user}),
    },
  ),
);

export const demoAuthUser = {
  firstName: 'Sara',
  firstNameFa: 'سارا',
  lastName: 'Ahmadi',
  lastNameFa: 'احمدی',
  mobile: '09121234567',
  email: 'sara.ahmadi@example.com',
  city: 'tehran',
};
