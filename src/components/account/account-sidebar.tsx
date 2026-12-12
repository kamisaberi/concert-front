'use client';

import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  ReceiptText,
  RotateCw,
  Sparkles,
  Ticket,
  UserRound,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link, usePathname, useRouter} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {demoUser} from '@/data/account';
import {pick} from '@/lib/format';
import {useAuthStore} from '@/lib/auth-store';
import type {AppLocale} from '@/i18n/routing';

const navItems = [
  {href: '/account', key: 'navOverview', icon: LayoutDashboard},
  {href: '/account/tickets', key: 'navTickets', icon: Ticket},
  {href: '/account/orders', key: 'navOrders', icon: ReceiptText},
  {href: '/account/favorites', key: 'navFavorites', icon: Heart},
  {href: '/account/profile', key: 'navProfile', icon: UserRound},
] as const;

export function AccountSidebar() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const isFa = locale === 'fa';

  const fullName = user
    ? `${user.firstName} ${user.lastName}`
    : pick(demoUser.fullName, locale);
  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
    : isFa
      ? 'س‌ا'
      : 'SA';

  function logout() {
    signOut();
    toast.success(isFa ? 'از حساب خارج شدید.' : 'You are signed out.');
    router.replace('/login');
  }

  const isActive = (href: string) =>
    href === '/account' ? pathname === '/account' : pathname.startsWith(href);

  return (
    <aside className="no-print lg:sticky lg:top-24">
      <div className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-white/15">
            <Image
              src={demoUser.avatar}
              alt={fullName}
              fill
              className="object-cover"
              sizes="48px"
            />
            <span className="absolute bottom-0 end-0 size-3 rounded-full border-2 border-surface bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{fullName}</p>
            <p className="mt-0.5 text-[9px] text-muted-2">{t('memberSince')}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[.06] px-3 py-2">
          <span className="flex items-center gap-1.5 text-[9px] font-semibold text-amber-300">
            <Sparkles className="size-3" />
            {t('goldMember')}
          </span>
          <span className="font-mono text-[9px] text-amber-200/70">
            {new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(
              user?.points ?? demoUser.points,
            )}{' '}
            {isFa ? 'امتیاز' : 'pts'}
          </span>
        </div>
      </div>

      <nav
        aria-label={t('title')}
        className="mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1.5 lg:flex-col lg:overflow-visible"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-medium transition lg:w-full',
                active
                  ? 'bg-rose-500/10 text-rose-300'
                  : 'text-muted hover:bg-white/[.04] hover:text-ink',
              )}
            >
              <Icon className={cn('size-4', active ? 'text-rose-300' : 'text-zinc-600')} />
              <span className="whitespace-nowrap">{t(item.key)}</span>
              {active && (
                <span className="ms-auto hidden text-rose-300/70 lg:block">
                  {isFa ? <ChevronLeft className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </span>
              )}
            </Link>
          );
        })}
        <span className="mx-1 hidden h-px bg-line lg:block" />
        <Link
          href="/support"
          className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-medium text-muted transition hover:bg-white/[.04] hover:text-ink lg:w-full"
        >
          <LifeBuoy className="size-4 text-zinc-600" />
          <span className="whitespace-nowrap">{t('navHelp')}</span>
        </Link>
      </nav>

      <div className="mt-3 hidden rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.08] to-transparent p-4 lg:block">
        <p className="text-[11px] font-semibold text-ink">{t('supportTitle')}</p>
        <p className="mt-1 text-[9px] leading-5 text-muted">{t('supportText')}</p>
        <Link href="/support" className="btn-base btn-outline mt-3 w-full !h-8 !text-[9px]">
          {t('supportCta')}
        </Link>
      </div>

      <button
        type="button"
        onClick={logout}
        className="mt-3 hidden w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-[10px] font-medium text-muted transition hover:border-rose-400/20 hover:text-rose-300 lg:flex"
      >
        <LogOut className="size-3.5 rtl:-scale-x-100" />
        {isFa ? 'خروج از حساب' : 'Sign out'}
      </button>
    </aside>
  );
}

/**
 * Friendly panel shown across the account area when there is no bearer token in
 * local storage. Keeps the account pages from crashing on unauthenticated use.
 */
export function AccountSignInPrompt() {
  const locale = useLocale() as AppLocale;
  const isFa = locale === 'fa';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-surface-2 text-zinc-600">
        <UserRound className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-bold text-ink">
        {isFa ? 'برای مشاهده این بخش وارد شوید' : 'Sign in to view this area'}
      </h2>
      <p className="mt-1.5 max-w-xs text-[10px] leading-6 text-muted">
        {isFa
          ? 'برای دیدن بلیت‌ها، سفارش‌ها و علاقه‌مندی‌هایتان ابتدا وارد حساب کاربری شوید.'
          : 'Sign in to see your tickets, orders and saved events.'}
      </p>
      <Link href="/login" className="btn-base btn-primary mt-5 !h-9 !text-[10px]">
        {isFa ? 'ورود به حساب' : 'Sign in'}
      </Link>
    </div>
  );
}

/** Shared error state with an optional retry action for API-backed pages. */
export function AccountErrorState({onRetry}: {onRetry?: () => void}) {
  const locale = useLocale() as AppLocale;
  const isFa = locale === 'fa';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-surface-2 text-rose-300/70">
        <AlertTriangle className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-bold text-ink">
        {isFa ? 'بارگذاری اطلاعات ناموفق بود' : 'Could not load your data'}
      </h2>
      <p className="mt-1.5 max-w-xs text-[10px] leading-6 text-muted">
        {isFa
          ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.'
          : "We couldn't reach the server. Please try again."}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-base btn-primary mt-5 !h-9 !text-[10px]">
          <RotateCw className="size-3.5" />
          {isFa ? 'تلاش دوباره' : 'Try again'}
        </button>
      )}
    </div>
  );
}
