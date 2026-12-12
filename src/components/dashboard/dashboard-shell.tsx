'use client';

import {useEffect, useMemo, useState, type ReactNode} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {useLocale} from 'next-intl';
import {
  Armchair,
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Command,
  FilePenLine,
  Globe2,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  TicketPercent,
  UserCog,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link, usePathname, useRouter} from '@/i18n/navigation';
import {Logo, LogoMark} from '@/components/brand/logo';
import {LanguageSwitcher} from '@/components/site/language-switcher';
import {cn} from '@/lib/cn';
import {adminUsers, organizerProfile, pendingSettlements, adminOrders} from '@/data/dashboard';
import {pick} from '@/lib/format';
import {useAuthStore} from '@/lib/auth-store';
import type {AppLocale} from '@/i18n/routing';

interface NavItem {
  href: string;
  labelFa: string;
  labelEn: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

const organizerNav: NavItem[] = [
  {href: '/organizer', labelFa: 'نمای کلی', labelEn: 'Overview', icon: LayoutDashboard, exact: true},
  {href: '/organizer/events', labelFa: 'رویدادها', labelEn: 'Events', icon: CalendarDays},
  {href: '/organizer/attendees', labelFa: 'حاضران', labelEn: 'Attendees', icon: Users},
  {href: '/organizer/promotions', labelFa: 'تخفیف‌ها', labelEn: 'Promotions', icon: TicketPercent},
  {href: '/organizer/finance', labelFa: 'مالی و تسویه', labelEn: 'Finance', icon: Wallet},
];

const adminNav: NavItem[] = [
  {href: '/admin', labelFa: 'نمای کلی', labelEn: 'Overview', icon: LayoutDashboard, exact: true},
  {href: '/admin/approvals', labelFa: 'صف بررسی', labelEn: 'Approvals', icon: ShieldCheck, badge: 7},
  {href: '/admin/orders', labelFa: 'سفارش‌ها', labelEn: 'Orders', icon: ReceiptText},
  {href: '/admin/users', labelFa: 'کاربران و نقش‌ها', labelEn: 'Users & roles', icon: UserCog},
  {href: '/admin/finance', labelFa: 'کمیسیون و تسویه', labelEn: 'Finance', icon: Wallet},
  {href: '/admin/cms', labelFa: 'مدیریت محتوا', labelEn: 'CMS', icon: FilePenLine},
  {href: '/admin/seat-map', labelFa: 'سازنده نقشه صندلی', labelEn: 'Seat builder', icon: Armchair},
  {href: '/admin/settings', labelFa: 'تنظیمات', labelEn: 'Settings', icon: Settings},
];

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('');
}

export function DashboardShell({children}: {children: ReactNode}) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const isFa = locale === 'fa';
  const signOut = useAuthStore((state) => state.signOut);
  const isAdmin = pathname.startsWith('/admin');
  const nav = isAdmin ? adminNav : organizerNav;
  const workspace = isAdmin ? (isFa ? 'مدیریت پلتفرم' : 'Platform admin') : isFa ? 'پنل برگزارکننده' : 'Organizer workspace';

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const stored = window.localStorage.getItem('aryotik-dashboard-theme');
    if (stored === 'dark' || stored === 'light') setTheme(stored);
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

  function toggleTheme() {
    setTheme((current) => {
      const next = current === 'light' ? 'dark' : 'light';
      window.localStorage.setItem('aryotik-dashboard-theme', next);
      return next;
    });
  }

  const activeItem = useMemo(
    () =>
      [...nav]
        .sort((a, b) => b.href.length - a.href.length)
        .find((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href))),
    [nav, pathname],
  );

  const filteredNav = nav.filter((item) => {
    if (!query.trim()) return true;
    const haystack = `${item.labelFa} ${item.labelEn}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  const adminProfile = adminUsers.find((user) => user.role === 'admin');
  const profileName = isAdmin
    ? pick(adminProfile?.name ?? {fa: 'آرمان راد', en: 'Arman Rad'}, locale)
    : pick(organizerProfile.fullName, locale);
  const profileRole = isAdmin
    ? isFa ? 'مدیر ارشد پلتفرم' : 'Platform administrator'
    : pick(organizerProfile.role, locale);
  const profileImage = isAdmin ? adminProfile?.avatar ?? organizerProfile.avatar : organizerProfile.avatar;

  const notifications = isAdmin
    ? [
        {
          title: isFa ? '۲ رویداد و ۳ همکار در انتظار بررسی' : '2 events and 3 partners awaiting review',
          text: isFa ? 'صف بررسی هر ۱۰ دقیقه به‌روزرسانی می‌شود.' : 'The review queue refreshes every 10 minutes.',
          href: '/admin/approvals',
          tone: 'text-amber-500',
        },
        {
          title: isFa ? '۳ تسویه در انتظار تأیید' : '3 settlements awaiting approval',
          text: isFa ? `${formatSettlementAmount(pendingSettlements, locale)} مجموع درخواست‌ها` : `${formatSettlementAmount(pendingSettlements, locale)} total requested`,
          href: '/admin/finance',
          tone: 'text-emerald-500',
        },
        {
          title: isFa ? 'پیامک‌ها با تأخیر ارسال می‌شوند' : 'SMS delivery is degraded',
          text: isFa ? 'تأخیر میانگین ۱٬۲۴۰ میلی‌ثانیه — تیم فنی در حال بررسی.' : 'Average latency 1,240ms — engineering is on it.',
          href: '/admin',
          tone: 'text-rose-500',
        },
      ]
    : [
        {
          title: isFa ? '۱ رویداد در انتظار تأیید است' : '1 event is awaiting approval',
          text: isFa ? 'گروه نوان — اجرای زنده' : 'Navan Band — Live',
          href: '/organizer/events',
          tone: 'text-amber-500',
        },
        {
          title: isFa ? 'تسویه بعدی آماده است' : 'Your next payout is ready',
          text: isFa ? '۱٬۸۴۰٬۰۰۰٬۰۰۰ تومان · ۱۸ آذر' : '1,840,000,000 Toman · Dec 18',
          href: '/organizer/finance',
          tone: 'text-emerald-500',
        },
        {
          title: isFa ? 'فروش امشب از هدف جلوتر است' : "Tonight's sales are ahead of target",
          text: isFa ? '۹۱۸ میلیون تومان در ۲۴ ساعت گذشته.' : '918M Toman in the last 24 hours.',
          href: '/organizer',
          tone: 'text-rose-500',
        },
      ];

  function logout() {
    signOut();
    toast.success(isFa ? 'از پنل خارج شدید (نمایشی).' : 'Signed out of the workspace (demo).');
    router.replace('/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-[68px] shrink-0 items-center justify-between gap-2 border-b border-line px-4">
        <Logo locale={locale} />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label={isFa ? 'بستن منو' : 'Close menu'}
          className="icon-btn !size-8 lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/70 px-3 py-2">
          <span
            className={cn(
              'flex size-6 items-center justify-center rounded-md',
              isAdmin ? 'bg-indigo-500/10 text-indigo-500' : 'bg-rose-500/10 text-rose-500',
            )}
          >
            {isAdmin ? <ShieldCheck className="size-3.5" /> : <Sparkles className="size-3.5" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold text-ink">{workspace}</p>
            <p className="text-[8px] text-muted-2">{isFa ? 'نسخه نمایشی' : 'Demo build'}</p>
          </div>
          <span className="ms-auto rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-600">
            {isFa ? 'فعال' : 'Live'}
          </span>
        </div>
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-3" aria-label={workspace}>
        <p className="px-2 pb-2 text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-2">
          {isFa ? 'فضای کاری' : 'Workspace'}
        </p>
        <div className="space-y-0.5">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = activeItem?.href === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium transition',
                  active
                    ? isAdmin
                      ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-300'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
              >
                <Icon className={cn('size-4 shrink-0', active ? (isAdmin ? 'text-indigo-500' : 'text-rose-500') : 'text-muted-2 group-hover:text-ink')} />
                <span className="truncate">{isFa ? item.labelFa : item.labelEn}</span>
                {item.badge && (
                  <span
                    className={cn(
                      'ms-auto rounded-full px-1.5 py-0.5 font-mono text-[7px] font-bold',
                      isAdmin ? 'bg-indigo-500/10 text-indigo-500' : 'bg-rose-500/10 text-rose-500',
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="my-3 h-px bg-line" />
        <div className="space-y-0.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-muted transition hover:bg-surface-2 hover:text-ink"
          >
            <Globe2 className="size-4 text-muted-2 group-hover:text-ink" />
            {isFa ? 'بازگشت به سایت' : 'Back to storefront'}
          </Link>
          <Link
            href="/support"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-muted transition hover:bg-surface-2 hover:text-ink"
          >
            <LifeBuoy className="size-4 text-muted-2 group-hover:text-ink" />
            {isFa ? 'مرکز کمک' : 'Help center'}
          </Link>
        </div>
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <div className="rounded-xl border border-line bg-surface p-3">
          <div className="flex items-center gap-2.5">
            <div className="relative size-8 shrink-0 overflow-hidden rounded-full border border-line">
              {profileImage ? (
                <Image src={profileImage} alt={profileName} fill className="object-cover" sizes="32px" />
              ) : (
                <span className="flex size-full items-center justify-center bg-rose-500 text-[9px] font-bold text-white">
                  {initials(profileName)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-semibold text-ink">{profileName}</p>
              <p className="truncate text-[8px] text-muted-2">{profileRole}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <Link href="/account" className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-line text-[8px] font-medium text-muted transition hover:text-ink">
              {isFa ? 'حساب' : 'Account'}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex h-7 items-center justify-center gap-1 rounded-md border border-line px-2 text-[8px] font-medium text-muted transition hover:border-rose-400/30 hover:text-rose-500"
            >
              <LogOut className="size-3 rtl:-scale-x-100" />
              {isFa ? 'خروج' : 'Sign out'}
            </button>
          </div>
        </div>
        <p className="mt-2.5 text-center text-[7px] text-muted-2">
          ARYOTIK WORKSPACE · v1.0
        </p>
      </div>
    </div>
  );

  return (
    <div className="dashboard-shell min-h-screen bg-canvas text-ink" data-theme={theme}>
      <aside className="no-print fixed inset-y-0 start-0 z-40 hidden w-[248px] flex-col border-e border-line bg-surface lg:flex">
        {sidebarContent}
      </aside>

      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content
            className="dashboard-shell fixed inset-y-0 start-0 z-[90] w-[min(84vw,280px)] border-e border-line bg-surface shadow-float outline-none data-[state=open]:animate-slide-enter"
            data-theme={theme}
          >
            <Dialog.Title className="sr-only">{workspace}</Dialog.Title>
            {sidebarContent}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="min-h-screen lg:ps-[248px]">
        <header className="no-print sticky top-0 z-30 flex h-[60px] items-center gap-3 border-b border-line bg-surface/90 px-3 backdrop-blur-xl sm:px-5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={isFa ? 'باز کردن منو' : 'Open menu'}
            className="btn-base btn-outline !size-8 !p-0 lg:hidden"
          >
            <Menu className="size-4" />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[8px] font-medium uppercase tracking-[0.14em] text-muted-2 sm:block">
              {workspace}
            </p>
            <h2 className="truncate text-[13px] font-semibold text-ink">
              {activeItem ? (isFa ? activeItem.labelFa : activeItem.labelEn) : workspace}
            </h2>
          </div>

          <div className="ms-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-8 items-center gap-2 rounded-lg border border-line bg-surface-2/60 px-2.5 text-[9px] text-muted-2 transition hover:text-ink sm:flex"
            >
              <Search className="size-3.5" />
              {isFa ? 'جستجو در پنل…' : 'Search workspace…'}
              <kbd className="ms-2 rounded border border-line bg-surface px-1 py-0.5 font-sans text-[7px]">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={isFa ? 'جستجو' : 'Search'}
              className="btn-base btn-outline !size-8 !p-0 sm:hidden"
            >
              <Search className="size-3.5" />
            </button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label={isFa ? 'اعلان‌ها' : 'Notifications'}
                  className="relative flex size-8 items-center justify-center rounded-lg border border-line text-muted transition hover:text-ink"
                >
                  <Bell className="size-3.5" />
                  <span className="absolute -end-0.5 -top-0.5 flex size-3.5 items-center justify-center rounded-full bg-rose-500 text-[7px] font-bold text-white">
                    {notifications.length}
                  </span>
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-[70] w-[300px] rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl data-[state=open]:animate-slide-down"
                >
                  <div className="flex items-center justify-between px-2.5 py-2">
                    <p className="text-[11px] font-semibold">{isFa ? 'اعلان‌ها' : 'Notifications'}</p>
                    <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[7px] font-semibold text-rose-600">
                      {notifications.length} {isFa ? 'تازه' : 'new'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {notifications.map((notification) => (
                      <DropdownMenu.Item key={notification.title} asChild>
                        <Link
                          href={notification.href}
                          className="block cursor-pointer rounded-lg px-2.5 py-2 outline-none transition data-[highlighted]:bg-slate-100"
                        >
                          <p className="flex items-start gap-1.5 text-[10px] font-semibold leading-5">
                            <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full bg-current', notification.tone)} />
                            {notification.title}
                          </p>
                          <p className="mt-0.5 ps-3 text-[8px] leading-4 text-slate-500">{notification.text}</p>
                        </Link>
                      </DropdownMenu.Item>
                    ))}
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? (isFa ? 'حالت تیره' : 'Dark mode') : isFa ? 'حالت روشن' : 'Light mode'}
              className="flex size-8 items-center justify-center rounded-lg border border-line text-muted transition hover:text-ink"
            >
              {theme === 'light' ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
            </button>

            <LanguageSwitcher compact className="!size-8 !border-line !bg-surface !text-[9px] !text-muted" />

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="ms-0.5 flex items-center gap-1.5 rounded-full border border-line bg-surface p-0.5 pe-1.5 transition hover:border-slate-300"
                  aria-label={isFa ? 'منوی حساب' : 'Account menu'}
                >
                  <span className="relative size-7 overflow-hidden rounded-full">
                    {profileImage ? (
                      <Image src={profileImage} alt={profileName} fill className="object-cover" sizes="28px" />
                    ) : (
                      <span className="flex size-full items-center justify-center bg-rose-500 text-[8px] font-bold text-white">
                        {initials(profileName)}
                      </span>
                    )}
                  </span>
                  <ChevronDown className="size-3 text-muted-2" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-[70] w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl data-[state=open]:animate-slide-down"
                >
                  <div className="border-b border-slate-100 px-2.5 pb-2.5 pt-1.5">
                    <p className="text-[11px] font-semibold">{profileName}</p>
                    <p className="mt-0.5 text-[8px] text-slate-500">{profileRole}</p>
                  </div>
                  <div className="py-1">
                    <DropdownMenu.Item asChild>
                      <Link href="/account" className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100">
                        <UserCog className="size-3.5 text-slate-400" />
                        {isFa ? 'حساب کاربری' : 'My account'}
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link href="/" className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100">
                        <Globe2 className="size-3.5 text-slate-400" />
                        {isFa ? 'فروشگاه آریوتیک' : 'Aryotik storefront'}
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link href="/support" className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] outline-none data-[highlighted]:bg-slate-100">
                        <CircleHelp className="size-3.5 text-slate-400" />
                        {isFa ? 'پشتیبانی' : 'Support'}
                      </Link>
                    </DropdownMenu.Item>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <DropdownMenu.Item
                      onSelect={logout}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[10px] text-rose-600 outline-none data-[highlighted]:bg-rose-50"
                    >
                      <LogOut className="size-3.5 rtl:-scale-x-100" />
                      {isFa ? 'خروج از پنل' : 'Sign out'}
                    </DropdownMenu.Item>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        <main className="p-3 sm:p-5 lg:p-7">{children}</main>
      </div>

      <Dialog.Root open={searchOpen} onOpenChange={(open) => { setSearchOpen(open); if (!open) setQuery(''); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="dashboard-shell fixed inset-x-3 top-[12vh] z-[90] mx-auto max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-float outline-none data-[state=open]:animate-scale-in sm:inset-x-0" data-theme={theme}>
            <Dialog.Title className="sr-only">{isFa ? 'جستجو در پنل' : 'Search workspace'}</Dialog.Title>
            <div className="flex items-center gap-2 border-b border-line px-4">
              <Search className="size-4 text-muted-2" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={isFa ? 'جستجوی صفحه یا رویداد…' : 'Search a page or event…'}
                className="h-12 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-muted-2"
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 text-[8px] text-muted-2">ESC</kbd>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {filteredNav.length === 0 ? (
                <p className="px-3 py-6 text-center text-[10px] text-muted">{isFa ? 'نتیجه‌ای پیدا نشد.' : 'No results found.'}</p>
              ) : (
                filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[11px] text-ink transition hover:bg-surface-2"
                    >
                      <Icon className="size-4 text-muted-2" />
                      {isFa ? item.labelFa : item.labelEn}
                      <span className="ms-auto font-mono text-[8px] text-muted-2" dir="ltr">{item.href}</span>
                    </Link>
                  );
                })
              )}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-surface-2/50 px-3 py-2 text-[8px] text-muted-2">
              <span className="flex items-center gap-1"><Command className="size-3" /> K</span>
              <span>{isFa ? 'جابه‌جایی با کیبورد' : 'Navigate with keyboard'}</span>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function formatSettlementAmount(
  settlements: typeof pendingSettlements,
  locale: AppLocale,
) {
  const total = settlements.reduce((sum, item) => sum + item.amount, 0);
  return new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(total);
}
