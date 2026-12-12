'use client';

import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';

export type SiteTheme = 'dark' | 'light';

interface ThemeState {
  theme: SiteTheme;
  setTheme: (theme: SiteTheme) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({theme}),
      toggleTheme: () =>
        set((state) => ({theme: state.theme === 'dark' ? 'light' : 'dark'})),
    }),
    {
      name: 'aryotik-theme',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/** Reflect the active theme onto <html data-theme="…"> for CSS + hydration. */
export function applyThemeToDocument(theme: SiteTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
}
