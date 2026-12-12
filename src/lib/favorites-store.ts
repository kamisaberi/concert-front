'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {favoriteEventSlugs} from '@/data/account';
import {accessToken, apiFetch, apiFetchAuthed} from '@/lib/api';

interface FavoritesState {
  slugs: string[];
  slugToId: Record<string, number>;
  hydrated: boolean;
  toggle: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  clear: () => void;
  hydrate: () => Promise<void>;
}

let hydration: Promise<void> | null = null;

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      slugs: favoriteEventSlugs,
      slugToId: {},
      hydrated: false,
      toggle: (slug) => {
        const wasFavorite = get().slugs.includes(slug);
        set((state) => ({
          slugs: wasFavorite
            ? state.slugs.filter((item) => item !== slug)
            : [...state.slugs, slug],
        }));

        // Anonymous visitors keep a local-only list; signed-in users sync.
        if (!accessToken()) return;
        void (async () => {
          try {
            let eventId = get().slugToId[slug];
            if (!eventId) {
              const raw = await apiFetch<{id: number}>(`/public/events/${slug}`);
              eventId = Number(raw.id);
            }
            await apiFetchAuthed(`/users/favorites/${eventId}`, {method: 'POST'});
            set((state) => ({
              slugToId: {...state.slugToId, [slug]: eventId},
            }));
          } catch {
            // Keep the optimistic local state; a later hydrate will reconcile.
          }
        })();
      },
      isFavorite: (slug) => get().slugs.includes(slug),
      clear: () => set({slugs: []}),
      hydrate: () => {
        if (get().hydrated || !accessToken()) return Promise.resolve();
        if (hydration) return hydration;
        hydration = (async () => {
          try {
            const data = await apiFetchAuthed<{items: any[]}>(
              '/users/favorites?limit=100',
            );
            const items = data.items ?? [];
            set({
              slugs: items.map((item) => String(item.slug)),
              slugToId: Object.fromEntries(
                items.map((item) => [String(item.slug), Number(item.id)]),
              ),
              hydrated: true,
            });
          } catch {
            set({hydrated: true});
          } finally {
            hydration = null;
          }
        })();
        return hydration;
      },
    }),
    {
      name: 'aryotik-favorites',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({slugs: state.slugs}),
    },
  ),
);
