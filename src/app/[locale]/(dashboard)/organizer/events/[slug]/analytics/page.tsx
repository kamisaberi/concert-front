import type {Metadata} from 'next';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Download,
  MapPin,
  QrCode,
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
  MiniStat,
  ProgressBar,
  SalesAreaChart,
  SectionCard,
  StatusPill,
} from '@/components/dashboard/dashboard-ui';
import {attendees, organizerEvents, organizerSalesSeries} from '@/data/dashboard';
import {formatDate, formatMonthDay, formatNumber, formatToman, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Organizer'});
  return {
    title: t('analyticsTitle'),
    description: t('analyticsSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function EventAnalyticsPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Organizer'});
  const isFa = locale === 'fa';

  const event = organizerEvents.find((item) => item.slug === slug);
  if (!event) notFound();

  const occupancy = Math.round((event.sold / event.capacity) * 100);
  const checkedIn = Math.round(event.sold * 0.72);
  const checkinRate = Math.round((checkedIn / Math.max(event.sold, 1)) * 100);
  const avgPrice = event.sold > 0 ? Math.round(event.gross / event.sold) : 0;
  const refundCount = event.status === 'ended' ? 6 : 3;

  const tierSplits = [
    {
      name: {fa: 'رده عادی', en: 'Regular'},
      value: 58,
      sold: Math.round(event.sold * 0.58),
      capacity: Math.round(event.capacity * 0.6),
      color: '#14B8A6',
    },
    {
      name: {fa: 'بلیت ویژه', en: 'VIP'},
      value: 29,
      sold: Math.round(event.sold * 0.29),
      capacity: Math.round(event.capacity * 0.3),
      color: '#F59E0B',
    },
    {
      name: {fa: 'تجربه CIP', en: 'CIP'},
      value: 13,
      sold: Math.round(event.sold * 0.13),
      capacity: Math.round(event.capacity * 0.1),
      color: '#A855F7',
    },
  ];

  const eventSeries = organizerSalesSeries.map((point, index) => ({
    ...point,
    value: Math.round(point.value * (0.16 + (index % 4) * 0.012)),
    tickets: Math.round(point.tickets * 0.18),
  }));

  const recentAttendees = attendees.slice(0, 6);

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link href="/organizer/events" className="flex items-center gap-1.5 text-[9px] font-medium text-muted transition hover:text-ink">
          {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
          {t('backToEvents')}
        </Link>
        <div className="flex items-center gap-2">
          <StatusPill label={isFa ? 'داده زنده' : 'Live data'} status="live" />
          <span className="font-mono text-[8px] text-muted-2">{formatDate('2026-12-12', locale, 'short')}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="relative h-36 sm:h-44">
          <Image src={event.image} alt={pick(event.title, locale)} fill className="object-cover" sizes="1320px" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[7px] font-semibold text-white">
                  {event.status === 'live' ? (isFa ? 'در حال فروش' : 'On sale') : isFa ? 'پایان‌یافته' : 'Ended'}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[7px] font-semibold text-white/80 backdrop-blur">
                  {formatNumber(event.tiers, locale)} {isFa ? 'رده بلیت' : 'tiers'}
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {pick(event.title, locale)}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] text-white/70">
                <span className="flex items-center gap-1"><MapPin className="size-2.5" />{pick(event.venue, locale)}</span>
                <span className="flex items-center gap-1"><CalendarDays className="size-2.5" />{formatDate(event.date, locale, 'long')}</span>
                <span className="flex items-center gap-1"><Clock3 className="size-2.5" />21:30</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {event.status === 'live' && (
                <Link href={`/events/${event.slug}`} className="btn-base !h-8 border border-white/20 bg-white/10 !px-2.5 !text-[8px] text-white backdrop-blur hover:bg-white/20">
                  {isFa ? 'صفحه عمومی' : 'Public page'}
                  <ArrowUpRight className="size-3" />
                </Link>
              )}
              <button type="button" className="btn-base !h-8 border border-white/20 bg-white/10 !px-2.5 !text-[8px] text-white backdrop-blur hover:bg-white/20">
                <Download className="size-3" />
                {isFa ? 'خروجی گزارش' : 'Export report'}
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-line rtl:divide-x-reverse sm:grid-cols-4">
          {[
            {label: t('soldCol'), value: `${formatNumber(event.sold, locale)} / ${formatNumber(event.capacity, locale)}`, icon: Ticket},
            {label: t('occupancy'), value: `${formatNumber(occupancy, locale)}%`, icon: TrendingUp},
            {label: t('checkins'), value: formatNumber(checkedIn, locale), icon: QrCode},
            {label: t('revenueCol'), value: formatToman(event.gross, locale, {compact: true}), icon: Wallet},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-2.5 p-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-muted">
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[7px] text-muted-2">{item.label}</p>
                  <p className="mt-0.5 truncate text-[10px] font-semibold text-ink">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <DashboardHeader
        eyebrow={t('liveBadge')}
        title={t('analyticsTitle')}
        subtitle={t('analyticsSubtitle')}
      />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label={t('kpiTickets')}
          value={formatNumber(event.sold, locale)}
          change={Math.max(4, occupancy / 4)}
          note={t('vsPrevious')}
          icon={Ticket}
          tone="rose"
          locale={locale}
        />
        <KpiCard
          label={t('kpiSales')}
          value={formatToman(event.gross, locale, {compact: true})}
          change={12.8}
          note={t('vsPrevious')}
          icon={CircleDollarSign}
          tone="sky"
          locale={locale}
        />
        <KpiCard
          label={t('checkins')}
          value={formatNumber(checkedIn, locale)}
          change={8.2}
          note={t('vsPrevious')}
          icon={Users}
          tone="emerald"
          locale={locale}
        />
        <KpiCard
          label={t('refunds')}
          value={formatNumber(refundCount, locale)}
          change={-1.4}
          invertTrend
          note={t('vsPrevious')}
          icon={Wallet}
          tone="amber"
          locale={locale}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard
          title={t('salesOverTime')}
          subtitle={t('salesOverTimeSubtitle')}
          action={
            <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[8px] text-muted">
              {isFa ? '۱۴ روز' : '14 days'}
            </span>
          }
        >
          <div className="pt-3">
            <div className="mb-2 flex items-baseline gap-2">
              <p className="font-display text-xl font-bold text-ink">{formatToman(event.gross, locale, {compact: true})}</p>
              <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-600">
                +{formatNumber(12.8, locale)}%
              </span>
              <span className="text-[8px] text-muted-2">{t('vsPrevious')}</span>
            </div>
            <SalesAreaChart data={eventSeries} locale={locale} tone="rose" height={200} />
          </div>
        </SectionCard>

        <SectionCard title={t('occupancyTitle')} subtitle={t('occupancySubtitle')}>
          <div className="pt-3">
            <DonutChart
              slices={tierSplits}
              locale={locale}
              centerValue={`${formatNumber(occupancy, locale)}%`}
              centerLabel={isFa ? 'اشغال' : 'Occupancy'}
            />
          </div>
          <div className="mt-4 space-y-2.5 border-t border-line pt-3">
            {tierSplits.map((tier) => {
              const ratio = Math.round((tier.sold / Math.max(tier.capacity, 1)) * 100);
              return (
                <div key={tier.name.en}>
                  <div className="mb-1 flex items-center justify-between text-[8px]">
                    <span className="text-muted">{pick(tier.name, locale)}</span>
                    <span className="font-mono text-[7px] text-muted-2">
                      {formatNumber(tier.sold, locale)} / {formatNumber(tier.capacity, locale)}
                    </span>
                  </div>
                  <ProgressBar value={ratio} tone={tier.color === '#14B8A6' ? 'emerald' : tier.color === '#F59E0B' ? 'amber' : 'rose'} />
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <SectionCard title={t('eventPerformance')} subtitle={isFa ? 'شاخص‌های کلیدی این نمایش' : 'Key metrics for this show'}>
          <div className="grid gap-2 pt-2 sm:grid-cols-2">
            <MiniStat label={t('avgPrice')} value={formatToman(avgPrice, locale)} icon={Wallet} />
            <MiniStat label={t('checkinRate')} value={`${formatNumber(checkinRate, locale)}%`} icon={QrCode} />
            <MiniStat label={t('sellThrough')} value={`${formatNumber(occupancy, locale)}%`} icon={TrendingUp} />
            <MiniStat label={t('startedAt')} value={formatDate(event.date, locale, 'medium')} icon={CalendarDays} />
          </div>
          <div className="mt-3 rounded-lg border border-line bg-surface-2/40 p-3">
            <p className="text-[8px] font-semibold text-ink">{t('byTier')}</p>
            <div className="mt-2 space-y-2">
              {tierSplits.map((tier) => (
                <div key={tier.name.en} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[8px] text-muted">
                    <span className="size-1.5 rounded-sm" style={{background: tier.color}} />
                    {pick(tier.name, locale)}
                  </span>
                  <span className="font-mono text-[8px] text-ink">{formatNumber(tier.sold, locale)}</span>
                </div>
              ))}
            </div>
          </div>
          {checkinRate < 80 && (
            <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/[.06] p-2.5 text-[8px] leading-4 text-amber-700">
              {isFa
                ? 'نرخ ورود کمتر از حد انتظار است. یادآوری پیامکی را ۲۴ ساعت قبل از اجرا ارسال کنید.'
                : 'Check-in rate is below target. Send the SMS reminder 24 hours before doors open.'}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={t('attendeesTitle')}
          subtitle={t('attendeesSubtitle')}
          action={
            <Link href="/organizer/attendees" className="text-[8px] font-semibold text-rose-500 hover:text-rose-600">
              {t('viewAllOrders')}
            </Link>
          }
          bodyClassName="px-0 pb-0"
        >
          <div className="mt-2 overflow-x-auto">
            <table className="data-table min-w-[560px] !text-[9px]">
              <thead>
                <tr>
                  <th>{t('attendeeName')}</th>
                  <th>{t('tierCol')}</th>
                  <th>{t('seatCol')}</th>
                  <th>{t('checkinCol')}</th>
                  <th className="text-end">{t('ticketCode')}</th>
                </tr>
              </thead>
              <tbody>
                {recentAttendees.map((attendee) => (
                  <tr key={attendee.id}>
                    <td>
                      <p className="font-medium text-ink">{pick(attendee.name, locale)}</p>
                      <p className="font-mono text-[7px] text-muted-2" dir="ltr">{attendee.mobile}</p>
                    </td>
                    <td className="text-muted">{attendee.tier}</td>
                    <td className="font-mono text-muted">{attendee.seat}</td>
                    <td>
                      <StatusPill
                        label={attendee.checkedIn ? t('checkedIn') : t('notCheckedIn')}
                        status={attendee.checkedIn ? 'active' : 'pending'}
                      />
                    </td>
                    <td className="text-end font-mono text-[8px] text-muted-2" dir="ltr">{attendee.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
