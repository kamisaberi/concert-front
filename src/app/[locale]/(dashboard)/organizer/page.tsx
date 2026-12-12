import Image from 'next/image';
import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  MapPin,
  Plus,
  Ticket,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {
  DashboardHeader,
  DonutChart,
  KpiCard,
  ProgressBar,
  SalesAreaChart,
  SectionCard,
  StatusPill,
} from '@/components/dashboard/dashboard-ui';
import {
  organizerEvents,
  organizerKpis,
  organizerRecentSales,
  organizerSalesSeries,
  organizerTierMix,
} from '@/data/dashboard';
import {
  formatCompact,
  formatDate,
  formatMonthDay,
  formatNumber,
  formatTime,
  formatToman,
  pick,
} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Organizer'});
  return {
    title: t('dashboardTitle'),
    description: t('dashboardSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function OrganizerDashboardPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Organizer'});
  const isFa = locale === 'fa';
  const upcoming = organizerEvents
    .filter((event) => event.status === 'live' || event.status === 'pending')
    .slice(0, 4);
  const pendingEvent = organizerEvents.find((event) => event.status === 'pending');

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <DashboardHeader
        eyebrow={isFa ? 'پنل برگزارکننده' : 'Organizer workspace'}
        title={t('greeting')}
        subtitle={t('greetingText')}
        actions={
          <>
            <Link href="/organizer/events" className="btn-base btn-outline !h-8 !px-3 !text-[9px]">
              {t('viewAllEvents')}
            </Link>
            <Link href="/organizer/events/new" className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
              <Plus className="size-3.5" />
              {t('createEvent')}
            </Link>
          </>
        }
      />

      {pendingEvent && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[.06] p-3.5 sm:flex-row sm:items-center">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
            <Clock3 className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-ink">
              {t('actionRequired')} · {t('awaitingApproval')}
            </p>
            <p className="mt-0.5 truncate text-[9px] text-muted">
              {pick(pendingEvent.title, locale)} — {pick(pendingEvent.venue, locale)} · {formatMonthDay(pendingEvent.date, locale)}
            </p>
          </div>
          <Link href="/organizer/events" className="btn-base btn-outline !h-7 shrink-0 !px-2.5 !text-[8px]">
            {t('review')}
            {isFa ? <ArrowLeft className="size-3" /> : <ArrowRight className="size-3" />}
          </Link>
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label={t('kpiTickets')}
          value={formatNumber(organizerKpis.ticketsSold, locale)}
          change={organizerKpis.ticketsChange}
          note={t('vsPrevious')}
          icon={Ticket}
          tone="rose"
          locale={locale}
        />
        <KpiCard
          label={t('kpiSales')}
          value={formatToman(organizerKpis.grossSales, locale, {compact: true})}
          change={organizerKpis.salesChange}
          note={t('vsPrevious')}
          icon={CircleDollarSign}
          tone="sky"
          locale={locale}
        />
        <KpiCard
          label={t('kpiNet')}
          value={formatToman(organizerKpis.netEarnings, locale, {compact: true})}
          change={organizerKpis.netChange}
          note={t('vsPrevious')}
          icon={Wallet}
          tone="emerald"
          locale={locale}
        />
        <KpiCard
          label={t('kpiEvents')}
          value={formatNumber(organizerKpis.liveEvents, locale)}
          change={organizerKpis.eventsChange}
          note={isFa ? 'این هفته' : 'this week'}
          icon={CalendarDays}
          tone="violet"
          locale={locale}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <SectionCard
          title={t('salesTitle')}
          subtitle={t('salesSubtitle')}
          action={
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[8px] text-muted-2">
                <span className="size-1.5 rounded-full bg-rose-500" />
                {isFa ? 'فروش روزانه' : 'Daily sales'}
              </span>
              <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[8px] text-muted">
                {isFa ? '۱۴ روز' : '14 days'}
              </span>
            </div>
          }
        >
          <div className="pt-2">
            <div className="mb-2 flex items-baseline gap-2">
              <p className="font-display text-xl font-bold text-ink">
                {formatToman(organizerKpis.grossSales, locale, {compact: true})}
              </p>
              <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-600">
                +{isFa ? '۲۲٪' : '22%'}
              </span>
              <span className="text-[8px] text-muted-2">{t('vsPrevious')}</span>
            </div>
            <SalesAreaChart data={organizerSalesSeries} locale={locale} tone="rose" height={190} />
          </div>
        </SectionCard>

        <SectionCard title={t('tierTitle')} subtitle={t('tierSubtitle')}>
          <div className="pt-4">
            <DonutChart
              slices={organizerTierMix}
              locale={locale}
              centerValue={formatNumber(organizerKpis.ticketsSold, locale)}
              centerLabel={t('tickets')}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <div>
              <p className="text-[8px] text-muted-2">{t('avgPrice')}</p>
              <p className="mt-0.5 text-[11px] font-bold text-ink">
                {formatToman(organizerKpis.averageTicket, locale)}
              </p>
            </div>
            <div>
              <p className="text-[8px] text-muted-2">{t('payoutReady')}</p>
              <p className="mt-0.5 text-[11px] font-bold text-emerald-600">
                {formatToman(organizerKpis.payoutReady, locale, {compact: true})}
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <SectionCard
          title={t('upcomingTitle')}
          subtitle={t('upcomingSubtitle')}
          action={
            <Link href="/organizer/events" className="text-[8px] font-semibold text-rose-500 hover:text-rose-600">
              {t('viewAllEvents')}
            </Link>
          }
        >
          <div className="space-y-1">
            {upcoming.map((event) => {
              const occupancy = Math.round((event.sold / event.capacity) * 100);
              return (
                <div key={event.id} className="flex items-center gap-3 rounded-lg border border-transparent px-1 py-2 transition hover:border-line hover:bg-surface-2/50">
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-md border border-line">
                    <Image src={event.image} alt={pick(event.title, locale)} fill className="object-cover" sizes="40px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold text-ink">{pick(event.title, locale)}</p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[8px] text-muted-2">
                      <MapPin className="size-2.5" />
                      {pick(event.venue, locale)} · {formatMonthDay(event.date, locale)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <ProgressBar
                        value={occupancy}
                        tone={event.status === 'pending' ? 'amber' : occupancy > 75 ? 'emerald' : 'rose'}
                        className="max-w-[130px]"
                      />
                      <span className="font-mono text-[7px] text-muted-2">{occupancy}%</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="text-[9px] font-semibold text-ink">
                      {formatNumber(event.sold, locale)}
                      <span className="text-muted-2"> / {formatNumber(event.capacity, locale)}</span>
                    </p>
                    <p className="text-[7px] text-muted-2">{t('soldCol')}</p>
                  </div>
                  {event.status === 'live' ? (
                    <Link
                      href={`/organizer/events/${event.slug}/analytics`}
                      className="hidden size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink sm:flex"
                      aria-label={t('viewAnalytics')}
                    >
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  ) : (
                    <span className="hidden rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[7px] font-semibold text-amber-600 sm:block">
                      {t('awaitingApproval')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>

        <div className="space-y-4">
          <section className="overflow-hidden rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[.09] via-surface to-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <Wallet className="size-4" />
              </span>
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[7px] font-semibold text-emerald-600">
                {t('payoutReady')}
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
              {formatToman(organizerKpis.payoutReady, locale)}
            </p>
            <p className="mt-1 text-[8px] leading-4 text-muted">
              {t('payoutText', {
                amount: formatToman(organizerKpis.payoutReady, locale, {compact: true}),
                date: formatDate('2026-12-18', locale, 'medium'),
              })}
            </p>
            <Link href="/organizer/finance" className="btn-base btn-outline mt-3 w-full !h-8 !text-[9px]">
              {t('requestPayout')}
            </Link>
          </section>

          <SectionCard title={t('salesSpeed')} subtitle={isFa ? 'آخرین ۲۴ ساعت' : 'last 24 hours'}>
            <div className="space-y-3 pt-2">
              {[
                {
                  label: isFa ? 'فروش امروز' : 'Today sales',
                  value: formatToman(918000000, locale, {compact: true}),
                  ratio: 82,
                  tone: 'rose' as const,
                },
                {
                  label: isFa ? 'میانگین هر سفارش' : 'Avg. order value',
                  value: formatToman(1826000, locale, {compact: true}),
                  ratio: 64,
                  tone: 'sky' as const,
                },
                {
                  label: isFa ? 'نرخ تبدیل صفحه' : 'Page conversion',
                  value: isFa ? '۷٫۴٪' : '7.4%',
                  ratio: 74,
                  tone: 'emerald' as const,
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-[8px]">
                    <span className="text-muted">{item.label}</span>
                    <span className="font-semibold text-ink">{item.value}</span>
                  </div>
                  <ProgressBar value={item.ratio} tone={item.tone} />
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-2/60 px-2.5 py-2">
              <span className="flex items-center gap-1 text-[8px] text-muted">
                <Users className="size-3 text-muted-2" />
                {isFa ? '۱٬۲۰۴ بلیت امروز' : '1,204 tickets today'}
              </span>
              <span className="flex items-center gap-1 text-[8px] font-semibold text-emerald-600">
                <TrendingUp className="size-3" />
                +{formatCompact(18, locale)}%
              </span>
            </div>
          </SectionCard>
        </div>
      </div>

      <SectionCard
        title={t('recentSales')}
        subtitle={t('recentSalesSubtitle')}
        action={
          <Link href="/organizer/attendees" className="text-[8px] font-semibold text-rose-500 hover:text-rose-600">
            {t('viewAllOrders')}
          </Link>
        }
        bodyClassName="px-0 pb-0"
      >
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-start">
            <thead>
              <tr className="border-y border-line bg-surface-2/50 text-[7px] uppercase tracking-wide text-muted-2">
                <th className="px-4 py-2 text-start font-medium">{isFa ? 'مشتری' : 'Customer'}</th>
                <th className="px-3 py-2 text-start font-medium">{isFa ? 'رویداد' : 'Event'}</th>
                <th className="px-3 py-2 text-start font-medium">{isFa ? 'صندلی' : 'Seats'}</th>
                <th className="px-3 py-2 text-start font-medium">{isFa ? 'مبلغ' : 'Amount'}</th>
                <th className="px-3 py-2 text-start font-medium">{isFa ? 'زمان' : 'Time'}</th>
                <th className="px-4 py-2 text-end font-medium">{isFa ? 'وضعیت' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {organizerRecentSales.map((sale) => (
                <tr key={sale.id} className="text-[9px] transition hover:bg-surface-2/40">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-full bg-rose-500/10 text-[7px] font-bold text-rose-500">
                        {pick(sale.customer, locale).slice(0, 2)}
                      </span>
                      <div>
                        <p className="font-medium text-ink">{pick(sale.customer, locale)}</p>
                        <p className="font-mono text-[7px] text-muted-2" dir="ltr">{sale.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-muted">{pick(sale.event, locale)}</td>
                  <td className="px-3 py-2.5 text-muted">{pick(sale.seats, locale)}</td>
                  <td className="px-3 py-2.5 font-semibold text-ink">{formatToman(sale.amount, locale)}</td>
                  <td className="px-3 py-2.5 text-muted">{formatTime(sale.time.slice(11, 16), locale)}</td>
                  <td className="px-4 py-2.5 text-end">
                    <StatusPill label={sale.status === 'paid' ? (isFa ? 'پرداخت‌شده' : 'Paid') : isFa ? 'بازگشته' : 'Refunded'} status={sale.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
