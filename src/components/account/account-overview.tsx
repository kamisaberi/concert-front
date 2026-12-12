'use client';

import Image from 'next/image';
import {useEffect, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Heart,
  MapPin,
  ReceiptText,
  Sparkles,
  Star,
  Ticket,
  Wallet,
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {
  accountNotifications,
  accountTickets,
  demoUser,
  orderHistory,
} from '@/data/account';
import {getEvent, getVenue} from '@/data/catalog';
import {
  formatDate,
  formatMonthDay,
  formatNumber,
  formatTime,
  formatToman,
  pick,
} from '@/lib/format';
import {orderCount, useOrderStore} from '@/lib/order-store';
import {useFavoritesStore} from '@/lib/favorites-store';
import {useAuthStore} from '@/lib/auth-store';
import {accessToken, authApi} from '@/lib/api';
import {splitDateTime, text} from '@/lib/api-adapters';
import {
  fetchMyOrders,
  fetchMyTickets,
  mapOrderStatus,
  splitSeatLabel,
  type ApiOrder,
  type ApiTicket,
} from '@/lib/order-api';
import type {LocalizedText} from '@/lib/types';
import type {AppLocale} from '@/i18n/routing';

const statusTone: Record<string, string> = {
  paid: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  refunded: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
  pending: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  failed: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
};

interface HeroData {
  date: string;
  time: string;
  section: LocalizedText;
  row?: string;
  seat?: string;
  gate: string;
  eventSlug: string;
  title: LocalizedText;
  subtitle?: LocalizedText;
  image: string;
  banner: string;
  venueName: LocalizedText;
}

interface TicketRow {
  key: string;
  date: string;
  time: string;
  title: LocalizedText;
  image: string;
  venueName: LocalizedText;
  section: LocalizedText;
}

interface OrderRow {
  key: string;
  id: string;
  title: LocalizedText;
  date: string;
  amount: number;
  status: 'paid' | 'refunded' | 'pending' | 'failed';
}

interface ApiSnapshot {
  upcoming: ApiTicket[];
  recent: ApiOrder[];
  ordersCount: number;
  points: number;
}

function ticketHero(ticket: ApiTicket): HeroData {
  const {date, time} = splitDateTime(ticket.date);
  const {row, seat} = splitSeatLabel(ticket.seat_label);
  return {
    date,
    time,
    section: ticket.tier_name ? text(ticket.tier_name) : {fa: '', en: ''},
    row,
    seat,
    gate: 'A',
    eventSlug: ticket.event_slug ?? '',
    title: ticket.event_title ? text(ticket.event_title) : {fa: '', en: ''},
    image: ticket.event_image ?? '/images/poster-show.jpg',
    banner: ticket.event_image ?? '/images/poster-show.jpg',
    venueName: ticket.venue ? text(ticket.venue) : {fa: '', en: ''},
  };
}

export function AccountOverview() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const isFa = locale === 'fa';
  const user = useAuthStore((state) => state.user);
  const favoriteCount = useFavoritesStore((state) => state.slugs.length);
  const storedOrders = useOrderStore((state) => state.orders);

  const [apiSnapshot, setApiSnapshot] = useState<ApiSnapshot | null>(null);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    if (!accessToken()) return;
    setHasToken(true);
    let cancelled = false;
    void Promise.allSettled([
      fetchMyTickets('upcoming'),
      fetchMyOrders(4),
      authApi.me(),
    ]).then(([ticketResult, orderResult, meResult]) => {
      if (cancelled) return;
      const upcoming =
        ticketResult.status === 'fulfilled' ? ticketResult.value.items : [];
      const recent =
        orderResult.status === 'fulfilled' ? orderResult.value.items : [];
      setApiSnapshot({
        upcoming,
        recent,
        ordersCount:
          orderResult.status === 'fulfilled'
            ? orderResult.value.pagination.total_count
            : 0,
        points: meResult.status === 'fulfilled' ? meResult.value.points : 0,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const monthShort = (date: string) => {
    const month = formatDate(date, locale, 'month');
    return isFa ? month : month.slice(0, 3);
  };

  const localUpcoming = accountTickets.filter((ticket) => ticket.status === 'upcoming');
  const localNextTicket = localUpcoming[0];
  const localNextEvent = localNextTicket ? getEvent(localNextTicket.eventSlug) : undefined;
  const localNextVenue = localNextTicket ? getVenue(localNextTicket.venue) : undefined;
  const paidStoredOrders = storedOrders.filter((order) => order.status === 'paid');
  const purchasedTicketCount = paidStoredOrders.reduce((sum, order) => sum + orderCount(order), 0);

  const localHero: HeroData | null =
    localNextTicket && localNextEvent
      ? {
          date: localNextTicket.date,
          time: localNextTicket.time,
          section: {fa: localNextTicket.section, en: localNextTicket.section},
          row: localNextTicket.row,
          seat: localNextTicket.seat,
          gate: localNextTicket.gate,
          eventSlug: localNextTicket.eventSlug,
          title: localNextEvent.title,
          subtitle: localNextEvent.subtitle,
          image: localNextEvent.image,
          banner: localNextEvent.banner,
          venueName: localNextVenue
            ? localNextVenue.name
            : {fa: localNextTicket.venue, en: localNextTicket.venue},
        }
      : null;

  const localTicketRows: TicketRow[] = localUpcoming.slice(1).flatMap((ticket) => {
    const event = getEvent(ticket.eventSlug);
    if (!event) return [];
    const venue = getVenue(ticket.venue);
    return [
      {
        key: ticket.id,
        date: ticket.date,
        time: ticket.time,
        title: event.title,
        image: event.image,
        venueName: venue ? venue.name : {fa: ticket.venue, en: ticket.venue},
        section: {fa: ticket.section, en: ticket.section},
      },
    ];
  });

  const localRecentRows: OrderRow[] = [
    ...paidStoredOrders.slice(0, 4).map((order) => ({
      key: 'store-' + order.id,
      id: order.id,
      title: order.eventTitle,
      date: order.date,
      amount: order.total,
      status: order.status,
    })),
    ...orderHistory.map((order) => ({
      key: 'history-' + order.id,
      id: order.id,
      title:
        getEvent(order.eventSlug)?.title ?? {
          fa: order.eventSlug,
          en: order.eventSlug,
        },
      date: order.date,
      amount: order.amount,
      status: order.status as OrderRow['status'],
    })),
  ].slice(0, 4);

  const apiUpcoming = [...(apiSnapshot?.upcoming ?? [])].sort((a, b) =>
    String(a.date ?? '').localeCompare(String(b.date ?? '')),
  );
  const apiHero = apiUpcoming[0] ? ticketHero(apiUpcoming[0]) : null;
  const apiTicketRows: TicketRow[] = apiUpcoming.slice(1).map((ticket) => ({
    key: 'api-ticket-' + ticket.id,
    date: splitDateTime(ticket.date).date,
    time: splitDateTime(ticket.date).time,
    title: ticket.event_title ? text(ticket.event_title) : {fa: '', en: ''},
    image: ticket.event_image ?? '/images/poster-show.jpg',
    venueName: ticket.venue ? text(ticket.venue) : {fa: '', en: ''},
    section: ticket.tier_name ? text(ticket.tier_name) : {fa: '', en: ''},
  }));
  const apiRecentRows: OrderRow[] = (apiSnapshot?.recent ?? []).slice(0, 4).map((order) => ({
    key: 'api-order-' + order.id,
    id: order.order_id,
    title: order.event_title
      ? text(order.event_title)
      : {fa: order.event_slug ?? '', en: order.event_slug ?? ''},
    date: splitDateTime(order.date).date,
    amount: Number(order.total_toman ?? 0),
    status: mapOrderStatus(order.status),
  }));

  const hero = hasToken ? apiHero : localHero;
  const ticketRows = hasToken ? apiTicketRows : localTicketRows;
  const recentRows = hasToken ? apiRecentRows : localRecentRows;
  const upcomingListCount = hasToken
    ? apiUpcoming.length
    : localUpcoming.length;
  const upcomingStatCount = hasToken
    ? apiUpcoming.length
    : localUpcoming.length + purchasedTicketCount;
  const ordersStatCount = hasToken
    ? (apiSnapshot?.ordersCount ?? 0)
    : orderHistory.length + storedOrders.length;
  const points = hasToken ? (apiSnapshot?.points ?? 0) : demoUser.points;

  const firstName = user
    ? user.firstName
    : pick(demoUser.firstName, locale);

  const stats = [
    {
      label: t('upcomingTicket'),
      value: formatNumber(upcomingStatCount, locale),
      icon: Ticket,
      tone: 'text-rose-300 bg-rose-500/10 border-rose-500/15',
      href: '/account/tickets',
    },
    {
      label: t('orders'),
      value: formatNumber(ordersStatCount, locale),
      icon: ReceiptText,
      tone: 'text-sky-300 bg-sky-500/10 border-sky-500/15',
      href: '/account/orders',
    },
    {
      label: t('saved'),
      value: formatNumber(favoriteCount, locale),
      icon: Heart,
      tone: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/15',
      href: '/account/favorites',
    },
    {
      label: t('points'),
      value: formatNumber(points, locale),
      icon: Star,
      tone: 'text-amber-300 bg-amber-400/10 border-amber-400/15',
      href: '/account/profile',
    },
  ];
  const quickActions = [
    {
      href: '/events',
      icon: Sparkles,
      title: isFa ? 'شب بعدی را پیدا کنید' : 'Find your next night',
      text: isFa ? 'کنسرت، تئاتر و سینما در شهر شما.' : 'Concerts, theater and cinema near you.',
    },
    {
      href: '/account/profile',
      icon: Wallet,
      title: t('wallet'),
      text: t('walletNote'),
    },
    {
      href: '/support',
      icon: Bell,
      title: t('navHelp'),
      text: t('supportText'),
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <Sparkles className="size-3.5" />
            {t('title')}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold tracking-tight text-ink">
            {t('hi', {name: firstName})}
          </h1>
          <p className="mt-1.5 text-[11px] text-muted">{t('overviewGreeting')}</p>
        </div>
        <Link href="/events" className="btn-base btn-primary !h-9 shrink-0 !text-[10px]">
          {t('browseEvents')}
          {isFa ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
        </Link>
      </div>

      {hero ? (
        <section className="relative mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="absolute inset-0">
            <Image
              src={hero.banner}
              alt={pick(hero.title, locale)}
              fill
              className="object-cover opacity-35"
              sizes="(max-width: 1024px) 100vw, 900px"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/40" />
          </div>
          <div className="relative grid gap-5 p-5 sm:grid-cols-[132px_1fr_auto] sm:items-center sm:p-6">
            <div className="relative hidden aspect-[3/4] overflow-hidden rounded-xl border border-white/10 sm:block">
              <Image
                src={hero.image}
                alt={pick(hero.title, locale)}
                fill
                className="object-cover"
                sizes="132px"
              />
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-rose-300">
                <span className="glow-dot size-1.5 rounded-full bg-rose-400" />
                {t('nextEvent')}
              </span>
              <h2 className="mt-2 font-display text-xl font-bold text-ink">
                {pick(hero.title, locale)}
              </h2>
              {(hero.subtitle?.fa || hero.subtitle?.en) && (
                <p className="mt-1 text-[10px] text-muted">
                  {pick(hero.subtitle ?? {fa: '', en: ''}, locale)}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-rose-300/70" />
                  {formatDate(hero.date, locale, 'full')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock3 className="size-3.5 text-rose-300/70" />
                  {formatTime(hero.time, locale)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-rose-300/70" />
                  {pick(hero.venueName, locale) || '—'}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[9px] text-muted">
                <span className="rounded-md border border-line bg-black/20 px-2 py-1">
                  {t('section')}: <strong className="text-ink">{pick(hero.section, locale) || '—'}</strong>
                </span>
                <span className="rounded-md border border-line bg-black/20 px-2 py-1">
                  {t('rowSeat', {row: hero.row ?? '—', seat: hero.seat ?? '—'})}
                </span>
                <span className="rounded-md border border-line bg-black/20 px-2 py-1">
                  {t('gate')}: <strong className="text-ink">{hero.gate}</strong>
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
              <Link href="/account/tickets" className="btn-base btn-primary !h-9 !text-[10px]">
                {t('viewTicket')}
              </Link>
              <Link href={`/events/${hero.eventSlug}`} className="btn-base btn-outline !h-9 !text-[10px]">
                {isFa ? 'صفحه رویداد' : 'Event page'}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-line bg-surface p-4 transition hover:border-white/20"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={cn('flex size-9 items-center justify-center rounded-xl border', stat.tone)}>
                  <Icon className="size-4" />
                </span>
                <ChevronLeft className="size-3.5 text-zinc-700 transition group-hover:text-zinc-400 rtl:hidden" />
                <ChevronRight className="hidden size-3.5 text-zinc-700 transition group-hover:text-zinc-400 rtl:block" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">{stat.value}</p>
              <p className="mt-0.5 text-[9px] text-muted">{stat.label}</p>
            </Link>
          );
        })}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink">{t('allTickets')}</h2>
              <p className="mt-0.5 text-[9px] text-muted">{t('ticketCount', {count: upcomingListCount})}</p>
            </div>
            <Link href="/account/tickets" className="text-[9px] font-semibold text-rose-300 hover:text-rose-200">
              {t('allTickets')}
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {ticketRows.map((ticket) => (
              <Link
                key={ticket.key}
                href="/account/tickets"
                className="group flex items-center gap-3 rounded-xl border border-line-soft bg-surface-2/50 p-2.5 transition hover:border-white/15"
              >
                <div className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-line bg-surface py-1.5">
                  <span className="text-[7px] uppercase text-rose-300">{monthShort(ticket.date)}</span>
                  <span className="mt-0.5 font-mono text-[11px] font-bold text-ink">
                    {formatDate(ticket.date, locale, 'day')}
                  </span>
                </div>
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  <Image src={ticket.image} alt={pick(ticket.title, locale)} fill className="object-cover" sizes="48px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-ink">{pick(ticket.title, locale)}</p>
                  <p className="mt-0.5 truncate text-[9px] text-muted">
                    {pick(ticket.venueName, locale) || '—'} · {formatTime(ticket.time, locale)}
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-md border border-line bg-surface px-2 py-1 text-[8px] text-muted sm:block">
                  {pick(ticket.section, locale) || '—'}
                </span>
              </Link>
            ))}
            {ticketRows.length === 0 && (
              <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[10px] text-muted">
                {t('emptyTicketsText')}
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Bell className="size-4 text-rose-300" />
              {t('notifications')}
            </h2>
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[8px] font-bold text-rose-300">
              {formatNumber(accountNotifications.filter((item) => item.unread).length, locale)}
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {accountNotifications.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-xl border border-line-soft bg-surface-2/40 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] font-semibold leading-5 text-ink">{pick(item.title, locale)}</p>
                  {item.unread && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rose-400" />}
                </div>
                <p className="mt-1 text-[9px] leading-5 text-muted">{pick(item.body, locale)}</p>
                <p className="mt-1.5 font-mono text-[8px] text-zinc-600">
                  {formatDate(item.time, locale, 'medium')}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-ink">{t('orders')}</h2>
            <Link href="/account/orders" className="text-[9px] font-semibold text-rose-300 hover:text-rose-200">
              {isFa ? 'همه سفارش‌ها' : 'All orders'}
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[440px] text-start">
              <thead>
                <tr className="border-b border-line text-[8px] uppercase tracking-wide text-zinc-600">
                  <th className="pb-2 text-start font-medium">{t('orderNumber')}</th>
                  <th className="pb-2 text-start font-medium">{t('eventName')}</th>
                  <th className="pb-2 text-start font-medium">{t('orderDate')}</th>
                  <th className="pb-2 text-end font-medium">{t('paid')}</th>
                  <th className="pb-2 text-end font-medium">{t('paidStatus')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[10px] text-muted">
                      {t('noOrders')}
                    </td>
                  </tr>
                ) : (
                  recentRows.map((order) => (
                    <tr key={order.key} className="text-[10px]">
                      <td className="py-2.5 font-mono text-[9px] text-muted" dir="ltr">{order.id}</td>
                      <td className="max-w-[180px] truncate py-2.5 text-ink">
                        {pick(order.title, locale) || '—'}
                      </td>
                      <td className="py-2.5 text-muted">{formatDate(order.date, locale, 'medium')}</td>
                      <td className="py-2.5 text-end font-medium text-ink">{formatToman(order.amount, locale)}</td>
                      <td className="py-2.5 text-end">
                        <span className={cn('rounded-full border px-2 py-0.5 text-[8px]', statusTone[order.status])}>
                          {order.status === 'paid'
                            ? t('paidStatus')
                            : order.status === 'refunded'
                              ? t('refunded')
                              : t('refundPending')}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-white/20"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-ink">{action.title}</p>
                  <p className="mt-0.5 text-[9px] leading-5 text-muted">{action.text}</p>
                </div>
                {isFa ? (
                  <ChevronLeft className="size-3.5 shrink-0 text-zinc-600 transition group-hover:text-zinc-300" />
                ) : (
                  <ChevronRight className="size-3.5 shrink-0 text-zinc-600 transition group-hover:text-zinc-300" />
                )}
              </Link>
            );
          })}
          <div className="flex items-center justify-between rounded-2xl border border-amber-400/15 bg-gradient-to-br from-amber-400/[.09] to-transparent px-4 py-3">
            <div>
              <p className="text-[9px] font-semibold text-amber-200">{demoUser.plan[locale]}</p>
              <p className="mt-0.5 text-[8px] text-amber-200/50">{t('currentPlan')}</p>
            </div>
            <CreditCard className="size-4 text-amber-300/70" />
          </div>
        </section>
      </div>
    </div>
  );
}
