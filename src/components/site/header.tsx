'use client';

import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Bell,
  CalendarRange,
  ChevronDown,
  CircleHelp,
  Compass,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserRound,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {toast} from 'sonner';
import {Link, usePathname} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {platformAnnouncement} from '@/data/dashboard';
import {pick} from '@/lib/format';
import {useAuthStore} from '@/lib/auth-store';
import {Logo} from '@/components/brand/logo';
import type {AppLocale} from '@/i18n/routing';
import {SearchDialog} from './search-dialog';
import {CityMenu} from './city-menu';
import {LanguageSwitcher} from './language-switcher';
import {ThemeToggle} from './theme-toggle';
import {MobileBottomNav} from './mobile-bottom-nav';

const navItems = [
  {href: '/events', key: 'explore', icon: Compass},
  {href: '/categories/concerts', key: 'concerts', icon: Sparkles},
  {href: '/categories/movies', key: 'movies', icon: Ticket},
  {href: '/categories/theater', key: 'theater', icon: CalendarRange},
  {href: '/venues', key: 'venues', icon: null},
  {href: '/artists', key: 'artists', icon: null},
];

export function SiteHeader() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Common');
  const tHeader = useTranslations('Header');
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    if (!user) void hydrate();
  }, [hydrate, user]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function signOutDemo() {
    signOut();
    toast.success(locale === 'fa' ? 'از حساب خارج شدید.' : 'You have been signed out.');
    router.push(`/${locale}/login`);
  }

  const accountName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const accountContact = user ? user.email || user.mobile : '';
  const accountInitials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : '';
  const accountRole = user?.role
    ? ({
        admin: locale === 'fa' ? 'مدیر' : 'Admin',
        organizer: locale === 'fa' ? 'برگزارکننده' : 'Organizer',
        gate_staff: locale === 'fa' ? 'کارشناس گیت' : 'Gate staff',
        customer: locale === 'fa' ? 'کاربر' : 'Customer',
      } as Record<string, string>)[user.role] ?? user.role
    : '';

  const active = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <>
      {announcementVisible && (
        <div className="mk-media relative z-40 border-b border-rose-400/15 bg-[#2a0b14] text-[11px] text-rose-100/80">
          <div className="container-page flex h-9 items-center justify-between gap-4">
            <Link
              href={platformAnnouncement.link}
              className="group flex min-w-0 items-center gap-2 truncate"
            >
              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-rose-400/15">
                <Sparkles className="size-2.5 text-rose-300" />
              </span>
              <span className="truncate group-hover:text-white">
                {pick(platformAnnouncement.text, locale)}
              </span>
              <span className="hidden shrink-0 text-rose-300/80 underline decoration-rose-400/30 underline-offset-4 group-hover:text-rose-200 sm:inline">
                {locale === 'fa' ? 'ببینید' : 'Explore'}
              </span>
            </Link>
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href="/partner"
                className="hidden items-center gap-1 text-rose-200/70 transition hover:text-white sm:flex"
              >
                {tHeader('becomePartner')}
              </Link>
              <button
                type="button"
                onClick={() => setAnnouncementVisible(false)}
                aria-label={locale === 'fa' ? 'بستن اعلان' : 'Dismiss announcement'}
                className="text-rose-200/40 transition hover:text-rose-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header
        className={cn(
          'sticky top-0 z-50 border-b transition-all duration-300',
          scrolled
            ? 'border-white/[.07] bg-[#09090b]/88 shadow-[0_10px_30px_rgba(0,0,0,.25)] backdrop-blur-2xl'
            : 'border-transparent bg-[#09090b]/70 backdrop-blur-xl',
        )}
      >
        <div className="container-page flex h-[68px] items-center gap-3">
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={tHeader('openMenu')}
              className="icon-btn !size-9 lg:hidden"
            >
              <Menu className="size-[18px]" />
            </button>
            <Logo locale={locale} />
          </div>

          <nav className="mx-4 hidden h-full items-center gap-1 xl:flex" aria-label={locale === 'fa' ? 'منوی اصلی' : 'Main navigation'}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex h-full items-center gap-1.5 px-3 text-[12px] font-medium transition',
                  active(item.href) ? 'text-white' : 'text-zinc-400 hover:text-white',
                )}
              >
                {t(item.key)}
                {active(item.href) && (
                  <span className="absolute inset-x-3 bottom-0 h-px bg-gradient-to-r from-transparent via-rose-400 to-transparent" />
                )}
              </Link>
            ))}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="flex h-full items-center gap-1 px-3 text-[12px] font-medium text-zinc-400 transition hover:text-white"
                >
                  {locale === 'fa' ? 'بیشتر' : 'More'}
                  <ChevronDown className="size-3" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="start"
                  sideOffset={0}
                  className="mk-portal z-[70] w-44 rounded-b-xl border border-t-0 border-white/10 bg-[#151519] p-1.5 shadow-float data-[state=open]:animate-slide-down"
                >
                  {[
                    {href: '/categories/comedy', label: t('comedy')},
                    {href: '/categories/festivals', label: t('festivals')},
                    {href: '/about', label: locale === 'fa' ? 'درباره آریوتیک' : 'About Aryotik'},
                    {href: '/faq', label: locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'},
                    {href: '/partner', label: locale === 'fa' ? 'همکاری با ما' : 'Partner with us'},
                  ].map((item) => (
                    <DropdownMenu.Item key={item.href} asChild>
                      <Link
                        href={item.href}
                        className="block cursor-pointer rounded-lg px-2.5 py-2 text-xs text-zinc-400 outline-none transition data-[highlighted]:bg-white/[.07] data-[highlighted]:text-white"
                      >
                        {item.label}
                      </Link>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-full border border-line bg-surface px-3 text-[11px] text-muted transition hover:border-white/20 hover:text-ink md:flex"
              aria-label={tHeader('searchAria')}
            >
              <Search className="size-3.5" />
              <span>{locale === 'fa' ? 'جستجو…' : 'Search…'}</span>
              <kbd className="ms-2 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[9px] text-zinc-500">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="icon-btn md:hidden"
              aria-label={tHeader('searchAria')}
            >
              <Search className="size-4" />
            </button>

            <div className="hidden items-center gap-2 md:flex">
              <CityMenu />
              <ThemeToggle />
              <LanguageSwitcher compact />
            </div>

            <Link
              href="/partner"
              className="btn-base btn-soft hidden h-9 !rounded-full !px-4 !py-0 text-[11px] xl:inline-flex"
            >
              {locale === 'fa' ? 'فروش بلیت' : 'Sell tickets'}
            </Link>

            {user ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label={tHeader('accountMenu')}
                    className="mk-media hidden size-9 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-rose-500 to-rose-700 text-[11px] font-bold text-white uppercase shadow-lg shadow-rose-900/20 sm:flex"
                  >
                    {accountInitials}
                  </button>
                </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={10}
                  className="mk-portal z-[70] w-60 rounded-2xl border border-white/10 bg-[#151519] p-1.5 shadow-float data-[state=open]:animate-slide-down"
                >
                  <div className="border-b border-white/[.07] px-3 pb-3 pt-2.5">
                    <p className="text-sm font-semibold text-white">
                      {accountName}
                    </p>
                    <p dir="ltr" className="mt-0.5 truncate text-start text-[11px] text-zinc-500">
                      {accountContact}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-0.5 text-[9px] font-semibold text-amber-300">
                      <Sparkles className="size-2.5" />
                      {accountRole || (locale === 'fa' ? 'عضو آریوتیک پلاس' : 'Aryotik Plus member')}
                    </span>
                  </div>
                  <div className="py-1">
                    {[
                      {href: '/account', icon: UserRound, label: tHeader('viewProfile')},
                      {href: '/account/tickets', icon: Ticket, label: tHeader('viewTickets')},
                      {href: '/account/favorites', icon: Heart, label: tHeader('favorites')},
                      {href: '/support', icon: CircleHelp, label: locale === 'fa' ? 'پشتیبانی' : 'Support'},
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <DropdownMenu.Item key={item.href} asChild>
                          <Link
                            href={item.href}
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-300 outline-none transition data-[highlighted]:bg-white/[.07] data-[highlighted]:text-white"
                          >
                            <Icon className="size-3.5 text-zinc-500" />
                            {item.label}
                          </Link>
                        </DropdownMenu.Item>
                      );
                    })}
                  </div>
                  <div className="border-t border-white/[.07] py-1">
                    <DropdownMenu.Item asChild>
                      <Link
                        href="/organizer"
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-300 outline-none transition data-[highlighted]:bg-white/[.07] data-[highlighted]:text-white"
                      >
                        <LayoutDashboard className="size-3.5 text-zinc-500" />
                        {tHeader('organizerPanel')}
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link
                        href="/admin"
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-300 outline-none transition data-[highlighted]:bg-white/[.07] data-[highlighted]:text-white"
                      >
                        <ShieldCheck className="size-3.5 text-zinc-500" />
                        {tHeader('adminPanel')}
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={signOutDemo}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-300 outline-none transition data-[highlighted]:bg-rose-500/10"
                    >
                      <LogOut className="size-3.5" />
                      {locale === 'fa' ? 'خروج از حساب' : 'Sign out'}
                    </DropdownMenu.Item>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            ) : (
              <Link
                href="/login"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.04] px-3.5 text-[11px] font-medium text-zinc-300 transition hover:border-white/30 hover:text-white sm:flex"
              >
                <UserRound className="size-3.5" />
                {t('login')}
              </Link>
            )}
          </div>
        </div>
      </header>

      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="mk-portal fixed inset-y-0 start-0 z-[90] flex w-[min(88vw,380px)] flex-col overflow-y-auto border-e border-white/10 bg-[#0c0c0f] p-5 shadow-float outline-none data-[state=open]:animate-slide-enter">
            <Dialog.Title className="sr-only">{locale === 'fa' ? 'منوی سایت' : 'Site menu'}</Dialog.Title>
            <div className="flex items-center justify-between">
              <Logo locale={locale} />
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label={tHeader('closeMenu')}
                  className="icon-btn !size-9"
                >
                  <X className="size-4" />
                </button>
              </Dialog.Close>
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                window.setTimeout(() => setSearchOpen(true), 150);
              }}
              className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] px-4 py-3 text-sm text-zinc-400"
            >
              <Search className="size-4 text-rose-300" />
              {locale === 'fa' ? 'جستجو در رویدادها…' : 'Search events…'}
            </button>

            <div className="mt-6">
              <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {locale === 'fa' ? 'کاوش' : 'Discover'}
              </p>
              <div className="mt-2 space-y-0.5">
                {[
                  {href: '/events', label: locale === 'fa' ? 'همه رویدادها' : 'All events', icon: Compass},
                  {href: '/categories/concerts', label: t('concerts'), icon: Sparkles},
                  {href: '/categories/theater', label: t('theater'), icon: CalendarRange},
                  {href: '/categories/movies', label: t('movies'), icon: Ticket},
                  {href: '/categories/comedy', label: t('comedy'), icon: null},
                  {href: '/categories/festivals', label: t('festivals'), icon: null},
                  {href: '/venues', label: t('venues'), icon: null},
                  {href: '/artists', label: t('artists'), icon: null},
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-300 transition hover:bg-white/[.05] hover:text-white"
                    >
                      {Icon ? <Icon className="size-4 text-zinc-500" /> : <span className="size-4" />}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-white/[.07] pt-5">
              <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {locale === 'fa' ? 'حساب' : 'Account'}
              </p>
              <div className="mt-2">
                <Link href="/account" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-300">
                  <UserRound className="size-4 text-zinc-500" />
                  {t('account')}
                </Link>
                <Link href="/account/tickets" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-300">
                  <Ticket className="size-4 text-zinc-500" />
                  {t('myTickets')}
                </Link>
                <Link href="/organizer" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-300">
                  <LayoutDashboard className="size-4 text-zinc-500" />
                  {tHeader('organizerPanel')}
                </Link>
                <Link href="/scanner" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-300">
                  <ShieldCheck className="size-4 text-zinc-500" />
                  {locale === 'fa' ? 'اپلیکیشن اسکنر' : 'Scanner app'}
                </Link>
              </div>
            </div>

            <div className="mt-auto border-t border-white/[.07] pt-5">
              <div className="flex items-center justify-between gap-3">
                <CityMenu className="flex-1 justify-between" />
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
              <Link
                href="/partner"
                onClick={() => setMenuOpen(false)}
                className="btn-base btn-primary mt-3 w-full"
              >
                {tHeader('becomePartner')}
              </Link>
              <p className="mt-4 text-center text-[10px] text-zinc-600">
                {locale === 'fa' ? 'آریوتیک — نسخه نمایشی' : 'Aryotik — demo build'}
              </p>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileBottomNav onSearch={() => setSearchOpen(true)} />
    </>
  );
}
