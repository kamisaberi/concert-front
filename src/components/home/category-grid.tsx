import Image from 'next/image';
import {ArrowUpRight, Film, Laugh, Music2, PartyPopper, Sparkles, Theater} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {categories, events as localEvents} from '@/data/catalog';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {EventCategory, EventItem} from '@/lib/types';

const icons = {
  cinema: Film,
  concert: Music2,
  theater: Theater,
  celebrity: Sparkles,
  comedy: Laugh,
  festival: PartyPopper,
} satisfies Record<EventCategory, typeof Film>;

export function CategoryGrid({locale, events = localEvents}: {locale: AppLocale; events?: EventItem[]}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {categories.map((category, index) => {
        const Icon = icons[category.category];
        const count = events.filter((event) => event.category === category.category).length;
        return (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="mk-media group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[.07] bg-surface sm:aspect-[3/4] xl:aspect-[4/5]"
          >
            <Image
              src={category.image}
              alt={pick(category.name, locale)}
              fill
              className="object-cover opacity-55 transition duration-700 group-hover:scale-105 group-hover:opacity-75"
              sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 17vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/35 to-transparent" />
            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
              <span className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-black/25 text-white backdrop-blur-md transition group-hover:border-rose-400/30 group-hover:text-rose-300">
                <Icon className="size-4" />
              </span>
              <span className="font-display text-[10px] font-medium text-white/30">
                0{index + 1}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h3 className="font-display text-[15px] font-bold text-white">
                {pick(category.name, locale)}
              </h3>
              <p className="mt-1 line-clamp-1 text-[10px] text-white/50">
                {pick(category.description, locale)}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                <span className="text-[10px] text-white/45">
                  {formatNumber(count, locale)} {locale === 'fa' ? 'رویداد' : 'events'}
                </span>
                <ArrowUpRight className="size-3.5 text-white/40 transition group-hover:text-rose-300 rtl:-rotate-90" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
