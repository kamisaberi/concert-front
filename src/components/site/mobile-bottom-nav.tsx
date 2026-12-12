'use client';

import {Bookmark, CalendarRange, Home, Search, Ticket, UserRound} from 'lucide-react';
import {useLocale} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function MobileBottomNav({
  onSearch,
}: {
  onSearch: () => void;
}) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();

  const items = [
    {href: '/', icon: Home, label: locale === 'fa' ? 'خانه' : 'Home', exact: true},
    {href: '/events', icon: CalendarRange, label: locale === 'fa' ? 'رویدادها' : 'Events'},
    {href: '/account/tickets', icon: Ticket, label: locale === 'fa' ? 'بلیت‌ها' : 'Tickets'},
    {href: '/account/favorites', icon: Bookmark, label: locale === 'fa' ? 'ذخیره‌ها' : 'Saved'},
    {href: '/account', icon: UserRound, label: locale === 'fa' ? 'حساب' : 'Account'},
  ];

  return (
    <nav
      aria-label={locale === 'fa' ? 'منوی موبایل' : 'Mobile navigation'}
      className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-white/10 bg-[#111114]/90 px-1 py-1.5 shadow-[0_20px_50px_rgba(0,0,0,.55)] backdrop-blur-2xl lg:hidden"
      style={{paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))'}}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === '/'
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex min-w-12 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9px] font-medium transition',
              active ? 'text-rose-400' : 'text-zinc-500 hover:text-zinc-200',
            )}
          >
            <Icon className={cn('size-[18px]', active && 'fill-rose-500/15')} />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onSearch}
        aria-label={locale === 'fa' ? 'جستجو' : 'Search'}
        className="flex min-w-12 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9px] font-medium text-zinc-500 transition hover:text-zinc-200"
      >
        <Search className="size-[18px]" />
        <span>{locale === 'fa' ? 'جستجو' : 'Search'}</span>
      </button>
    </nav>
  );
}
