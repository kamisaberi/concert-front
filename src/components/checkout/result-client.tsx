'use client';

import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  CreditCard,
  Download,
  FileText,
  Home,
  Loader2,
  Mail,
  MapPin,
  Printer,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Ticket,
  TriangleAlert,
  UserRound,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import {
  formatDate,
  formatMonthDay,
  formatNumber,
  formatTime,
  formatToman,
  formatWeekday,
  pick,
} from '@/lib/format';
import {useBookingStore} from '@/lib/booking-store';
import {orderCount, useOrderStore} from '@/lib/order-store';
import {accessToken} from '@/lib/api';
import {fetchOrderByCode, orderToStoredOrder} from '@/lib/order-api';
import {ETicket} from '@/components/tickets/e-ticket';
import type {AppLocale} from '@/i18n/routing';

type ResultStatus = 'success' | 'pending' | 'failed';

export function ResultClient({
  orderId,
  status,
  reason,
}: {
  orderId?: string;
  status: ResultStatus;
  reason?: string;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Payment');
  const tc = useTranslations('Checkout');
  const router = useRouter();
  const orders = useOrderStore((state) => state.orders);
  const setStatus = useOrderStore((state) => state.setStatus);
  const clearReservation = useBookingStore((state) => state.clearReservation);
  const [hydrated, setHydrated] = useState(false);
  const [checking, setChecking] = useState(false);
  const [remoteAttempted, setRemoteAttempted] = useState(false);
  const [remoteOrder, setRemoteOrder] = useState<ReturnType<typeof orderToStoredOrder> | null>(
    null,
  );
  const localOrder = orders.find((item) => item.id === orderId);
  const order = remoteOrder ?? localOrder;

  useEffect(() => {
    const unsub = useOrderStore.persist.onFinishHydration(() => setHydrated(true));
    if (useOrderStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!orderId || !accessToken()) {
      setRemoteAttempted(true);
      return;
    }
    let cancelled = false;
    void fetchOrderByCode(orderId)
      .then((apiOrder) => {
        if (cancelled) return;
        const mapped = orderToStoredOrder(apiOrder);
        setRemoteOrder(mapped);
        if (mapped.status === 'paid') {
          setStatus(mapped.id, 'paid');
          clearReservation();
        }
      })
      .catch(() => {
        // The local order remains as an offline fallback.
      })
      .finally(() => {
        if (!cancelled) setRemoteAttempted(true);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId, setStatus, clearReservation]);

  useEffect(() => {
    if (!hydrated || !localOrder || remoteOrder) return;
    if (status === 'success' && localOrder.status !== 'paid') {
      setStatus(localOrder.id, 'paid');
      clearReservation();
    }
    if (status === 'pending' && localOrder.status === 'failed') {
      setStatus(localOrder.id, 'pending');
    }
  }, [hydrated, localOrder, remoteOrder, status, setStatus, clearReservation]);

  async function retryPending() {
    if (!order || checking) return;
    setChecking(true);
    try {
      if (orderId && accessToken()) {
        const apiOrder = await fetchOrderByCode(orderId);
        const mapped = orderToStoredOrder(apiOrder);
        setRemoteOrder(mapped);
        if (mapped.status === 'paid') {
          setStatus(mapped.id, 'paid');
          clearReservation();
          toast.success(locale === 'fa' ? 'پرداخت تأیید شد' : 'Payment confirmed');
          router.replace(`/${locale}/checkout/result?status=success&order=${order.id}`);
        } else {
          toast.message(
            locale === 'fa'
              ? 'پرداخت هنوز تأیید نشده است.'
              : 'Payment is not confirmed yet.',
          );
        }
        return;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 1200));
      setStatus(order.id, 'paid');
      clearReservation();
      toast.success(locale === 'fa' ? 'پرداخت تأیید شد' : 'Payment confirmed');
      router.replace(`/${locale}/checkout/result?status=success&order=${order.id}`);
    } catch {
      toast.error(
        locale === 'fa'
          ? 'بررسی وضعیت پرداخت انجام نشد.'
          : 'Could not check the payment status.',
      );
    } finally {
      setChecking(false);
    }
  }

  if (!hydrated || !remoteAttempted) {
    return (
      <div className="container-content py-20">
        <div className="mx-auto h-80 max-w-3xl animate-pulse rounded-3xl bg-white/[.04]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-content flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[.04]">
            <ReceiptText className="size-7 text-zinc-500" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-ink">
            {locale === 'fa' ? 'سفارشی پیدا نشد' : 'Order not found'}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'ممکن است این سفارش منقضی شده باشد. از بخش سفارش‌ها وضعیت را بررسی کنید.'
              : 'This order may have expired. Check your order history for its status.'}
          </p>
          <Link href="/account/orders" className="btn-base btn-primary mt-6">
            {locale === 'fa' ? 'سفارش‌های من' : 'My orders'}
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="pb-16">
        <div className="relative overflow-hidden border-b border-line-soft">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,.14),transparent_60%)]" />
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" />
          <div className="container-content relative py-12 text-center">
            <div className="relative mx-auto flex size-20 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-emerald-400/25" />
              <span className="absolute inset-2 rounded-full border border-emerald-400/15" />
              <span className="flex size-14 items-center justify-center rounded-full bg-emerald-400 text-[#07130e] shadow-[0_0_40px_rgba(52,211,153,.35)]">
                <Check className="size-7" strokeWidth={3} />
              </span>
            </div>
            <p className="eyebrow mt-5 justify-center !text-emerald-300">{t('successEyebrow')}</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t('successTitle')}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">{t('successText')}</p>
            <p className="mx-auto mt-2 flex max-w-md items-center justify-center gap-1.5 text-[10px] text-emerald-200/60">
              <Mail className="size-3.5" />
              {t('successEmail', {email: order.attendee.email})}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="badge-base border border-emerald-500/20 bg-emerald-400/10 text-emerald-300">
                <CheckCircle2 className="size-3" />
                {t('successStatus')}
              </span>
              <span className="badge-base border border-white/10 bg-white/[.04] font-mono text-[10px] text-muted">
                {order.id}
              </span>
              <span className="badge-base border border-amber-400/20 bg-amber-400/[.06] text-amber-300/90">
                {tc('testMode')}
              </span>
            </div>
          </div>
        </div>

        <div className="container-content mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <section className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Ticket className="size-4 text-rose-300" />
                  {t('ticketTitle')}
                </h2>
                <p className="mt-1 text-[10px] text-muted">
                  {t('ticketCount', {count: formatNumber(orderCount(order), locale)})}
                </p>
              </div>
              <span className="rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-1 text-[9px] text-muted-2">
                {t('gateNote')}
              </span>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              {order.lines.map((line, index) => (
                <ETicket
                  key={line.key}
                  order={order}
                  line={line}
                  index={index}
                  locale={locale}
                />
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/[.04]">
                  <FileText className="size-4 text-muted" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink">{t('downloadTickets')}</p>
                  <p className="mt-0.5 text-[9px] text-muted-2">{t('downloadNote')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-base btn-outline !h-9 !text-[10px]"
              >
                <Printer className="size-3.5" />
                {t('print')}
              </button>
            </div>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line-soft px-4 py-3.5">
                <h2 className="text-xs font-semibold text-ink">{t('orderNumber')}</h2>
                <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-[8px] font-semibold text-emerald-300">
                  {t('successStatus')}
                </span>
              </div>
              <div className="px-4 py-4">
                <dl className="space-y-3 text-[10px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-2">{t('orderNumber')}</dt>
                    <dd className="font-mono font-semibold text-ink">{order.id}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-2">{t('paymentRef')}</dt>
                    <dd className="font-mono text-ink" dir="ltr">{order.paymentRef}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-2">{t('paymentDate')}</dt>
                    <dd className="text-ink">
                      {formatDate(new Date(order.paidAt ?? order.createdAt), locale, 'medium')}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-2">{t('paymentMethod')}</dt>
                    <dd className="text-ink">{t('shaparak')}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-line-soft pt-3">
                    <dt className="text-[11px] font-semibold text-ink">{t('totalPaid')}</dt>
                    <dd className="font-mono text-sm font-bold text-rose-300">
                      {formatToman(order.total, locale)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="border-t border-line-soft p-4">
                <div className="flex items-center gap-2.5 rounded-xl bg-surface-2 p-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
                    <UserRound className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-medium text-ink">{order.attendee.fullName}</p>
                    <p className="mt-0.5 truncate text-[9px] text-muted-2" dir="ltr">
                      {order.attendee.email}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2.5 rounded-xl bg-surface-2 p-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
                    <CalendarDays className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-medium text-ink">
                      {pick(order.eventTitle, locale)}
                    </p>
                    <p className="mt-0.5 text-[9px] text-muted-2">
                      {formatWeekday(order.date, locale)}، {formatMonthDay(order.date, locale)} ·{' '}
                      {formatTime(order.time, locale)}
                    </p>
                  </div>
                </div>
                <p className="mt-2 flex items-center gap-1.5 px-1 text-[9px] text-muted-2">
                  <MapPin className="size-3 shrink-0" />
                  {pick(order.venueName, locale)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Link href="/account/tickets" className="btn-base btn-primary w-full">
                <Ticket className="size-4" />
                {t('viewTickets')}
              </Link>
              <Link href="/" className="btn-base btn-outline w-full">
                <Home className="size-4" />
                {t('backHome')}
              </Link>
            </div>

            <div className="rounded-xl border border-amber-400/15 bg-amber-400/[.04] p-3 text-[9px] leading-5 text-amber-200/60">
              <p className="flex items-start gap-1.5">
                <TriangleAlert className="mt-0.5 size-3 shrink-0 text-amber-400" />
                {t('noBackendNote')}
              </p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="container-content flex min-h-[70vh] items-center justify-center py-14">
        <div className="w-full max-w-lg">
          <div className="overflow-hidden rounded-3xl border border-amber-400/20 bg-surface">
            <div className="relative overflow-hidden border-b border-line-soft px-6 py-9 text-center">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,.12),transparent_65%)]" />
              <div className="relative mx-auto flex size-16 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10">
                <Loader2 className="size-7 animate-spin text-amber-300" />
              </div>
              <p className="eyebrow relative mt-5 justify-center !text-amber-300">{t('pendingEyebrow')}</p>
              <h1 className="relative mt-3 font-display text-2xl font-bold text-ink">{t('pendingTitle')}</h1>
              <p className="relative mx-auto mt-3 max-w-sm text-xs leading-6 text-muted">{t('pendingText')}</p>
            </div>
            <div className="p-5">
              <dl className="space-y-2.5 rounded-xl border border-line-soft bg-surface-2 p-4 text-[10px]">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-2">{tc('total')}</dt>
                  <dd className="font-mono text-sm font-bold text-ink">{formatToman(order.total, locale)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-2">{t('reservationRef')}</dt>
                  <dd className="font-mono text-muted">{order.id}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-2">{t('paymentRef')}</dt>
                  <dd className="font-mono text-muted" dir="ltr">{order.paymentRef}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-2">{tpStatus(locale)}</dt>
                  <dd className="flex items-center gap-1.5 text-amber-300">
                    <span className="size-1.5 animate-pulse rounded-full bg-current" />
                    {t('pendingStatus')}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/[.04] p-3 text-[9px] leading-5 text-amber-200/60">
                {t('pendingNote')}
              </div>

              <button
                type="button"
                onClick={() => void retryPending()}
                disabled={checking}
                className="btn-base btn-primary mt-5 w-full"
              >
                {checking ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                {checking
                  ? locale === 'fa'
                    ? 'در حال بررسی…'
                    : 'Checking…'
                  : t('pendingRetry')}
              </button>
              <Link href="/contact" className="btn-base btn-ghost mt-1 w-full !text-[10px]">
                <CircleHelp className="size-3.5" />
                {t('contactSupport')}
              </Link>
              <p className="mt-3 text-center text-[8px] text-zinc-700">{t('noBackendNote')}</p>
            </div>
          </div>
          <p className="mt-4 text-center text-[9px] leading-5 text-zinc-600">{t('helpLine')}</p>
        </div>
      </div>
    );
  }

  const reasonKey =
    reason === 'cancelled'
      ? 'failCancelled'
      : reason === 'timeout'
        ? 'failTimeout'
        : 'failCardDeclined';

  return (
    <div className="container-content flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg">
        <div className="overflow-hidden rounded-3xl border border-rose-500/20 bg-surface">
          <div className="relative overflow-hidden border-b border-line-soft px-6 py-9 text-center">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,.12),transparent_65%)]" />
            <div className="relative mx-auto flex size-16 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10">
              <TriangleAlert className="size-7 text-rose-300" />
            </div>
            <p className="eyebrow relative mt-5 justify-center !text-rose-300">{t('failEyebrow')}</p>
            <h1 className="relative mt-3 font-display text-2xl font-bold text-ink">{t('failTitle')}</h1>
            <p className="relative mx-auto mt-3 max-w-sm text-xs leading-6 text-muted">{t('failText')}</p>
          </div>
          <div className="p-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/15 bg-rose-500/[.05] p-3">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-rose-400" />
              <p className="text-[10px] leading-5 text-rose-200/80">{t(reasonKey)}</p>
            </div>
            <dl className="mt-4 space-y-2.5 rounded-xl border border-line-soft bg-surface-2 p-4 text-[10px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{tc('total')}</dt>
                <dd className="font-mono font-semibold text-ink">{formatToman(order.total, locale)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{t('reservationRef')}</dt>
                <dd className="font-mono text-muted">{order.id}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-2">{t('status')}</dt>
                <dd className="text-rose-300">{t('failedStatus')}</dd>
              </div>
            </dl>
            <Link
              href={`/checkout/gateway?id=${order.id}`}
              className="btn-base btn-primary mt-5 w-full"
            >
              <CreditCard className="size-4" />
              {t('retryPayment')}
            </Link>
            <Link href="/contact" className="btn-base btn-outline mt-2 w-full">
              <CircleHelp className="size-4" />
              {t('contactSupport')}
            </Link>
            <div className="mt-4 flex items-center justify-between text-[9px] text-zinc-600">
              <Link href="/" className="inline-flex items-center gap-1 hover:text-zinc-300">
                <ArrowLeft className="size-3 rtl:rotate-180" />
                {t('backHome')}
              </Link>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3 text-emerald-500/70" />
                {t('secureFooter')}
              </span>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-[9px] leading-5 text-zinc-600">{t('noBackendNote')}</p>
      </div>
    </div>
  );
}

function tpStatus(locale: AppLocale) {
  return locale === 'fa' ? 'وضعیت' : 'Status';
}
