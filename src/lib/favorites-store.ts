'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {favoriteEventSlugs} from '@/data/account';

interface FavoritesState {
  slugs: string[];
  toggle: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  clear: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      slugs: favoriteEventSlugs,
      toggle: (slug) =>
        set((state) => ({
          slugs: state.slugs.includes(slug)
            ? state.slugs.filter((item) => item !== slug)
            : [...state.slugs, slug],
        })),
      isFavorite: (slug) => get().slugs.includes(slug),
      clear: () => set({slugs: []}),
    }),
    {
      name: 'aryotik-favorites',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
