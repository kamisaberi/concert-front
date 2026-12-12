'use client';

import {DirectionProvider} from '@radix-ui/react-direction';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {TooltipProvider} from '@radix-ui/react-tooltip';
import {useEffect, useState, type ReactNode} from 'react';
import {Toaster} from 'sonner';
import {useAuthStore} from '@/lib/auth-store';
import {useBookingStore} from '@/lib/booking-store';
import {useFavoritesStore} from '@/lib/favorites-store';
import {useOrderStore} from '@/lib/order-store';
import {applyThemeToDocument, useThemeStore} from '@/lib/theme-store';

export function Providers({
  children,
  locale,
  dir,
}: {
  children: ReactNode;
  locale: string;
  dir: 'rtl' | 'ltr';
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    void useAuthStore.persist.rehydrate();
    void useBookingStore.persist.rehydrate();
    void useFavoritesStore.persist.rehydrate();
    void useOrderStore.persist.rehydrate();

    applyThemeToDocument(useThemeStore.getState().theme);
    const unsubscribe = useThemeStore.subscribe((state) =>
      applyThemeToDocument(state.theme),
    );
    void useThemeStore.persist.rehydrate();

    return unsubscribe;
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <DirectionProvider dir={dir}>
        <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
        <Toaster
          position="top-center"
          theme={theme}
          closeButton
          toastOptions={{
            style:
              theme === 'light'
                ? {
                    background: '#ffffff',
                    border: '1px solid #e4e6ea',
                    color: '#14141a',
                  }
                : {
                    background: '#141419',
                    border: '1px solid #27272A',
                    color: '#FAFAFA',
                  },
          }}
        />
      </DirectionProvider>
    </QueryClientProvider>
  );
}
