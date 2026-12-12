import type {Metadata} from 'next';
import Image from 'next/image';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Database,
  MessageSquare,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Ticket,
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
import {
  adminCategoryMix,
  adminKpis,
  adminOrders,
  adminSalesSeries,
  adminTopOrganizers,
  approvalEvents,
  approvalPartners,
  systemHealth,
} from '@/data/dashboard';
import {formatDate, formatNumber, formatPercent, formatTime, formatToman, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Admin'});
  return {
    title: t('dashboardTitle'),
    description: t('dashboardSubtitle'),
    robots: {index: false, follow: false},
  };
}

const healthIcons = {
  payments: CreditCard,
  database: Database,
  realtime: Activity,
  sms: MessageSquare,
} as const;

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Admin'});
  const isFa = locale === 'fa';

  const recentOrders = adminOrders.slice(0, 6);
  const queue = [
    ...approvalEvents.slice(0, 2).map((event) => ({
      id: event.id,
      title: pick(event.title, locale),
      meta: pick(event.organizer, locale),
      submitted: event.submitted,
      type: 'event' as const,
      image: event.image,
    })),
    ...approvalPartners.slice(0, 2).map((partner) => ({
      id: partner.id,
      title: pick(partner.company, locale),
      meta: pick(partner.type, locale),
      submitted: partner.submitted,
      type: 'partner' as const,
      image: null,
    })),
  ];

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <DashboardHeader
        eyebrow={isFa ? 'کنسول مدیریت' : 'Platform console'}
        title={t('greeting')}
        subtitle={t('greetingText')}
        actions={
          <>
            <Link href="/admin/approvals" className="btn-base btn-outline !h-8 !px-3 !text-[9px]">
              <ShieldCheck className="size-3.5" />
              {t('viewAllApprovals')}
            </Link>
            <Link href="/" className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
              {isFa ? 'مشاهده مارکت‌پلیس' : 'View marketplace'}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </>
        }
      />

      <div className="flex flex-col gap-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/[.05] p-3 sm:flex-row sm:items-center">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600">
          <Sparkles className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold text-ink">{t('pendingCount', {count: formatNumber(7, locale)})}</p>
          <p className="mt-0.5 truncate text-[8px] text-muted">
            {isFa
              ? '۲ رویداد و ۳ درخواست همکاری تازه + ۲ همکار در انتظار بازبینی.'
              : '2 new events, 3 partner applications and 2 partners await review.'}
          </p>
        </div>
        <Link href="/admin/approvals" className="btn-base btn-outline !h-7 shrink-0 !px-2.5 !text-[8px]">
          {t('review')}
          <ArrowUpRight className="size-3" />
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label={t('gmv')}
          value={formatToman(adminKpis.gmv, locale, {compact: true})}
          change={adminKpis.gmvChange}
          note={t('gmvNote')}
          icon={CircleDollarSign}
          tone="indigo"
          locale={locale}
        />
        <KpiCard
          label={t('netCommission')}
          value={formatToman(adminKpis.netCommission, locale, {compact: true})}
          change={adminKpis.commissionChange}
          note={t('vsPrevious')}
          icon={Wallet}
          tone="emerald"
          locale={locale}
        />
        <KpiCard
          label={t('totalOrders')}
          value={formatNumber(adminKpis.totalOrders, locale)}
          change={adminKpis.ordersChange}
          note={t('ordersNote')}
          icon={ReceiptText}
          tone="rose"
          locale={locale}
        />
        <KpiCard
          label={t('liveEvents')}
          value={formatNumber(adminKpis.liveEvents, locale)}
          change={adminKpis.eventsChange}
          note={isFa ? 'این هفته' : 'this week'}
          icon={CalendarDays}
          tone="sky"
          locale={locale}
        />
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniStat label={t('activeUsers')} value={formatNumber(adminKpis.activeUsers, locale)} icon={Users} />
        <MiniStat label={t('conversion')} value={formatPercent(adminKpis.conversion, locale)} icon={Activity} />
        <MiniStat label={t('refundRate')} value={formatPercent(adminKpis.refundRate, locale)} icon={Ticket} />
        <MiniStat label={t('systemHealth')} value={isFa ? '۳ از ۴ سالم' : '3 of 4 healthy'} icon={ShieldCheck} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard
          title={t('salesTrend')}
          subtitle={t('salesTrendSubtitle')}
          action={
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[8px] text-muted-2">
                <span className="size-1.5 rounded-full bg-indigo-500" />
                {isFa ? 'گردش روزانه' : 'Daily GMV'}
              </span>
              <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[8px] text-muted">
                {isFa ? '۱۴ روز' : '14 days'}
              </span>
            </div>
          }
        >
          <div className="pt-2">
            <div className="mb-2 flex items-baseline gap-2">
              <p className="font-display text-xl font-bold text-ink">{formatToman(adminKpis.gmv, locale, {compact: true})}</p>
              <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-600">
                +{formatNumber(adminKpis.gmvChange, locale)}%
              </span>
              <span className="text-[8px] text-muted-2">{t('vsPrevious')}</span>
            </div>
            <SalesAreaChart data={adminSalesSeries} locale={locale} tone="indigo" height={200} />
          </div>
        </SectionCard>

        <SectionCard title={t('categoryMix')} subtitle={t('categoryMixSubtitle')}>
          <div className="pt-4">
            <DonutChart
              slices={adminCategoryMix}
              locale={locale}
              centerValue={formatToman(adminKpis.gmv, locale, {compact: true})}
              centerLabel={isFa ? 'گردش کل' : 'Total GMV'}
            />
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard
          title={t('approvalsTitle')}
          subtitle={t('approvalsSubtitle')}
          action={
            <Link href="/admin/approvals" className="text-[8px] font-semibold text-rose-500 hover:text-rose-600">
              {t('viewAllApprovals')}
            </Link>
          }
          className="xl:col-span-2"
        >
          <div className="space-y-1.5 pt-1">
            {queue.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 rounded-lg border border-transparent p-1.5 transition hover:border-line hover:bg-surface-2/40">
                {item.image ? (
                  <div className="relative size-9 shrink-0 overflow-hidden rounded-md border border-line">
                    <Image src={item.image} alt="" fill className="object-cover" sizes="36px" />
                  </div>
                ) : (
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-500">
                    <Users className="size-4" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[8px] text-muted-2">
                    <span className={item.type === 'event' ? 'text-rose-500' : 'text-indigo-500'}>
                      {item.type === 'event' ? t('eventSubmission') : t('partnerSubmission')}
                    </span>
                    · {item.meta}
                  </p>
                </div>
                <span className="hidden shrink-0 text-[7px] text-muted-2 sm:block">
                  {formatDate(item.submitted, locale, 'medium')}
                </span>
                <Link href="/admin/approvals" className="btn-base btn-outline !h-7 shrink-0 !px-2 !text-[8px]">
                  {t('review')}
                </Link>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={t('systemHealth')} subtitle={t('systemHealthSubtitle')}>
          <div className="space-y-2 pt-1">
            {systemHealth.map((service) => {
              const Icon = healthIcons[service.name.en.includes('gateway') ? 'payments' : service.name.en.includes('database') ? 'database' : service.name.en.includes('SMS') ? 'sms' : 'realtime'];
              return (
                <div key={service.name.en} className="rounded-lg border border-line bg-surface-2/40 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-surface text-muted">
                      <Icon className="size-3" />
                    </span>
                    <p className="min-w-0 flex-1 truncate text-[9px] font-medium text-ink">{pick(service.name, locale)}</p>
                    <StatusPill
                      label={service.status === 'operational' ? t('operational') : t('degraded')}
                      status={service.status}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[7px] text-muted-2">
                    <span>{t('uptime', {value: locale === 'fa' ? service.value.replace('.', '٫') : service.value})}</span>
                    <span>{t('latency', {ms: formatNumber(service.latency, locale)})}</span>
                  </div>
                  <ProgressBar
                    value={service.status === 'operational' ? 100 : 76}
                    tone={service.status === 'operational' ? 'emerald' : 'amber'}
                    className="mt-1.5 h-1"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-500/[.07] px-2.5 py-2 text-[8px] text-emerald-600">
            <CheckCircle2 className="size-3" />
            {isFa ? 'همه سرویس‌های حیاتی در دسترس‌اند.' : 'All critical services are reachable.'}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SectionCard
          title={t('recentOrders')}
          subtitle={t('recentOrdersSubtitle')}
          action={
            <Link href="/admin/orders" className="text-[8px] font-semibold text-rose-500 hover:text-rose-600">
              {isFa ? 'همه سفارش‌ها' : 'All orders'}
            </Link>
          }
          bodyClassName="px-0 pb-0"
        >
          <div className="mt-2 overflow-x-auto">
            <table className="data-table min-w-[660px] !text-[9px]">
              <thead>
                <tr>
                  <th>{t('orderId')}</th>
                  <th>{t('customer')}</th>
                  <th>{t('event')}</th>
                  <th>{t('method')}</th>
                  <th>{isFa ? 'مبلغ' : 'Amount'}</th>
                  <th className="text-end">{t('userStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-mono text-[8px] text-muted-2" dir="ltr">{order.id}</td>
                    <td>
                      <p className="font-medium text-ink">{pick(order.customer, locale)}</p>
                      <p className="text-[7px] text-muted-2">{formatTime(order.date.slice(11, 16), locale)}</p>
                    </td>
                    <td className="max-w-[160px] truncate text-muted">{pick(order.event, locale)}</td>
                    <td className="text-muted">{pick(order.method, locale)}</td>
                    <td className="whitespace-nowrap font-semibold text-ink">{formatToman(order.amount, locale, {compact: true})}</td>
                    <td className="text-end">
                      <StatusPill
                        label={order.status === 'paid' ? t('statusPaid') : order.status === 'pending' ? t('statusPending') : order.status === 'refunded' ? t('statusRefunded') : t('statusFailed')}
                        status={order.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title={t('topOrganizers')} subtitle={t('topOrganizersSubtitle')}>
          <div className="space-y-2.5 pt-1">
            {adminTopOrganizers.map((organizer, index) => (
              <div key={organizer.name.en} className="flex items-center gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 font-mono text-[8px] font-bold text-indigo-600">
                  {formatNumber(index + 1, locale)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[9px] font-semibold text-ink">{pick(organizer.name, locale)}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <ProgressBar value={Math.min(100, organizer.growth * 2.3)} tone="indigo" className="max-w-[100px]" />
                    <span className="font-mono text-[7px] text-muted-2">
                      {formatNumber(organizer.events, locale)} {isFa ? 'رویداد' : 'events'}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-end">
                  <p className="text-[9px] font-semibold text-ink">{formatToman(organizer.gross, locale, {compact: true})}</p>
                  <p className="flex items-center justify-end gap-0.5 text-[7px] text-emerald-600">
                    <ArrowUpRight className="size-2.5" />
                    {formatPercent(organizer.growth, locale)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <div className="flex items-center justify-between text-[8px]">
              <span className="flex items-center gap-1 text-muted-2"><Clock3 className="size-3" />{isFa ? 'به‌روزرسانی' : 'Updated'}</span>
              <span className="font-mono text-ink">{isFa ? 'همین حالا' : 'just now'}</span>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
