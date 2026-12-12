'use client';

import {Heart} from 'lucide-react';
import {useEffect, useState} from 'react';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import {useFavoritesStore} from '@/lib/favorites-store';
import type {AppLocale} from '@/i18n/routing';

export function FavoriteButton({
  slug,
  locale,
  className,
  withLabel = false,
}: {
  slug: string;
  locale: AppLocale;
  className?: string;
  withLabel?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const favorite = useFavoritesStore((state) => state.slugs.includes(slug));
  const toggle = useFavoritesStore((state) => state.toggle);
  const hydrate = useFavoritesStore((state) => state.hydrate);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    toggle(slug);
    const next = !favorite;
    toast.success(
      next
        ? locale === 'fa'
          ? 'به علاقه‌مندی‌ها اضافه شد'
          : 'Saved to favorites'
        : locale === 'fa'
          ? 'از علاقه‌مندی‌ها حذف شد'
          : 'Removed from favorites',
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={mounted ? favorite : false}
      aria-label={
        locale === 'fa'
          ? favorite
            ? 'حذف از علاقه‌مندی‌ها'
            : 'افزودن به علاقه‌مندی‌ها'
          : favorite
            ? 'Remove from favorites'
            : 'Add to favorites'
      }
      className={cn(
        'mk-media group/fav inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-black/35 text-white backdrop-blur-md transition hover:border-rose-400/40 hover:bg-black/55',
        withLabel ? 'px-4 py-2.5 text-xs font-semibold' : 'size-9',
        className,
      )}
    >
      <Heart
        className={cn(
          'size-4 transition',
          mounted && favorite
            ? 'fill-brand text-brand'
            : 'text-white/85 group-hover/fav:text-rose-300',
        )}
      />
      {withLabel && (
        <span>
          {locale === 'fa'
            ? favorite
              ? 'ذخیره شد'
              : 'ذخیره'
            : favorite
              ? 'Saved'
              : 'Save'}
        </span>
      )}
    </button>
  );
}
