'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {authApi, readTokens, writeTokens, type ApiUser} from '@/lib/api';

export interface AuthUser {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  city: string;
  createdAt: number;
  id?: number;
  role?: string;
  points?: number;
}

/**
 * Map the backend `ApiUser` shape onto the app-wide `AuthUser` shape so the
 * rest of the UI keeps compiling. `full_name` is split on the first space.
 */
export function mapApiUser(user: ApiUser): AuthUser {
  const fullName = (user.full_name ?? '').trim();
  const [firstName = '', ...rest] = fullName.length > 0 ? fullName.split(/\s+/) : [];
  const lastName = rest.join(' ');
  const createdAt = user.created_at ? new Date(user.created_at).getTime() : NaN;

  return {
    firstName,
    lastName,
    mobile: user.phone ?? '',
    email: user.email ?? '',
    city: user.city ?? '',
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
    id: user.id,
    role: user.role,
    points: user.points,
  };
}

interface AuthState {
  user: AuthUser | null;
  signIn: (user: Omit<AuthUser, 'createdAt'>) => void;
  signOut: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({user: {...user, createdAt: Date.now()}}),
      signOut: () => {
        writeTokens(null);
        set({user: null});
      },
      hydrate: async () => {
        if (!readTokens()) return;
        try {
          const apiUser = await authApi.me();
          set({user: mapApiUser(apiUser)});
        } catch {
          writeTokens(null);
          set({user: null});
        }
      },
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
