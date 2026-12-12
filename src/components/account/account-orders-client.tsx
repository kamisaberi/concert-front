'use client';

import {useEffect, useMemo, useState} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Download,
  FileText,
  Hash,
  LifeBuoy,
  Printer,
  ReceiptText,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {orderHistory} from '@/data/account';
import {getEvent} from '@/data/catalog';
import {
  formatDate,
  formatNumber,
  formatToman,
  pick,
} from '@/lib/format';
import {orderCount, useOrderStore} from '@/lib/order-store';
import {accessToken} from '@/lib/api';
import {splitDateTime, text} from '@/lib/api-adapters';
import {
  fetchMyOrders,
  mapOrderStatus,
  orderToStoredOrder,
  type ApiOrder,
} from '@/lib/order-api';
import type {LocalizedText} from '@/lib/types';
import type {StoredOrder} from '@/lib/order-store';
import type {AppLocale} from '@/i18n/routing';

type OrderStatus = 'paid' | 'refunded' | 'pending' | 'failed';

interface UnifiedOrder {
  id: string;
  eventSlug: string;
  eventTitle?: LocalizedText;
  date: string;
  amount: number;
  status: OrderStatus;
  paymentRef: string;
  method: LocalizedText;
  ticketCount: number;
  source: 'history' | 'store' | 'api';
  stored?: StoredOrder;
}

type Filter = 'all' | 'paid' | 'refunded';

const statusStyles: Record<OrderStatus, string> = {
  paid: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  refunded: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
  pending: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  failed: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
};

export function AccountOrdersClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const isFa = locale === 'fa';
  const storedOrders = useOrderStore((state) => state.orders);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<UnifiedOrder | null>(null);
  const [printOrder, setPrintOrder] = useState<UnifiedOrder | null>(null);
  const [apiOrders, setApiOrders] = useState<ApiOrder[]>([]);
  const [hasToken, setHasToken] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  useEffect(() => {
    if (!accessToken()) return;
    setHasToken(true);
    setApiLoading(true);
    let cancelled = false;
    void fetchMyOrders(100)
      .then((data) => {
        if (!cancelled) setApiOrders(data.items);
      })
      .catch(() => {
        if (!cancelled) setApiOrders([]);
      })
      .finally(() => {
        if (!cancelled) setApiLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const orders = useMemo<UnifiedOrder[]>(() => {
    if (hasToken) {
      return apiOrders
        .map((order) => {
          const {date} = splitDateTime(order.date);
          return {
            id: order.order_id,
            eventSlug: order.event_slug ?? '',
            eventTitle: order.event_title ? text(order.event_title) : undefined,
            date,
            amount: Number(order.total_toman ?? 0),
            status: mapOrderStatus(order.status) as OrderStatus,
            paymentRef: order.shaparak_ref_id ?? '—',
            method: {
              fa: 'شاپرک — پرداخت آنلاین',
              en: 'Shaparak — online payment',
            },
            ticketCount: Number(order.ticket_count ?? 0),
            source: 'api' as const,
            stored: orderToStoredOrder(order),
          };
        })
        .sort((a, b) => (b.stored?.createdAt ?? 0) - (a.stored?.createdAt ?? 0));
    }

    const history: UnifiedOrder[] = orderHistory.map((order) => ({
      id: order.id,
      eventSlug: order.eventSlug,
      date: order.date,
      amount: order.amount,
      status: order.status as OrderStatus,
      paymentRef: order.paymentRef,
      method: order.method,
      ticketCount: order.ticketCount,
      source: 'history',
    }));

    const stored: UnifiedOrder[] = storedOrders.map((order) => ({
      id: order.id,
      eventSlug: order.eventSlug,
      eventTitle: order.eventTitle,
      date: order.date,
      amount: order.total,
      status: order.status,
      paymentRef: order.paymentRef,
      method: {fa: 'شاپرک — پرداخت آنلاین', en: 'Shaparak — online payment'},
      ticketCount: orderCount(order),
      source: 'store',
      stored: order,
    }));

    return [...stored, ...history].sort((a, b) => {
      if (a.source === 'store' && b.source === 'store') {
        return (b.stored?.createdAt ?? 0) - (a.stored?.createdAt ?? 0);
      }
      return b.date.localeCompare(a.date);
    });
  }, [apiOrders, hasToken, storedOrders]);

  function statusLabel(status: OrderStatus) {
    if (status === 'paid') return t('paidStatus');
    if (status === 'refunded') return t('refunded');
    if (status === 'pending') return isFa ? 'در انتظار پرداخت' : 'Pending payment';
    return isFa ? 'ناموفق' : 'Failed';
  }

  function eventTitle(order: UnifiedOrder) {
    if (order.stored) return pick(order.stored.eventTitle, locale);
    const event = getEvent(order.eventSlug);
    return event ? pick(event.title, locale) : order.eventSlug;
  }

  function eventImage(order: UnifiedOrder) {
    if (order.stored) return order.stored.image;
    return getEvent(order.eventSlug)?.image ?? '/images/poster-show.jpg';
  }

  const filtered = orders.filter((order) => {
    if (filter !== 'all' && order.status !== filter) return false;
    if (!search.trim()) return true;
    const query = search.trim().toLowerCase();
    return (
      order.id.toLowerCase().includes(query) ||
      order.paymentRef.toLowerCase().includes(query) ||
      eventTitle(order).toLowerCase().includes(query)
    );
  });

  const paidTotal = orders
    .filter((order) => order.status === 'paid')
    .reduce((sum, order) => sum + order.amount, 0);
  const refundedTotal = orders
    .filter((order) => order.status === 'refunded')
    .reduce((sum, order) => sum + order.amount, 0);

  function startPrint(order: UnifiedOrder) {
    setPrintOrder(order);
    window.setTimeout(() => window.print(), 120);
  }

  return (
    <div>
      <div className="print:hidden">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <ReceiptText className="size-3.5" />
              {t('navOrders')}
            </p>
            <h1 className="mt-2 font-display text-[clamp(1.7rem,3.2vw,2.3rem)] font-extrabold tracking-tight text-ink">
              {t('ordersTitle')}
            </h1>
            <p className="mt-1.5 text-[11px] text-muted">{t('ordersSubtitle')}</p>
          </div>
          <Link href="/support" className="btn-base btn-outline !h-9 shrink-0 !text-[10px]">
            <LifeBuoy className="size-3.5" />
            {t('supportCta')}
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: isFa ? 'سفارش‌های پرداخت‌شده' : 'Paid orders',
              value: formatNumber(orders.filter((order) => order.status === 'paid').length, locale),
              note: isFa ? 'همه سفارش‌های موفق' : 'All successful orders',
              icon: CreditCard,
              tone: 'text-emerald-300 bg-emerald-400/10',
            },
            {
              label: isFa ? 'مجموع پرداخت' : 'Total paid',
              value: formatToman(paidTotal, locale, {compact: true}),
              note: isFa ? 'شامل مالیات و کارمزد' : 'Including fees and tax',
              icon: ReceiptText,
              tone: 'text-sky-300 bg-sky-400/10',
            },
            {
              label: isFa ? 'بازگشت وجه' : 'Refunded',
              value: formatToman(refundedTotal, locale, {compact: true}),
              note: isFa ? 'به حساب اصلی شما' : 'Back to your original card',
              icon: Download,
              tone: 'text-amber-300 bg-amber-400/10',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-line bg-surface p-4">
                <span className={cn('flex size-8 items-center justify-center rounded-lg', item.tone)}>
                  <Icon className="size-4" />
                </span>
                <p className="mt-3 font-display text-xl font-bold text-ink">{item.value}</p>
                <p className="mt-0.5 text-[9px] text-muted">{item.label}</p>
                <p className="mt-1 text-[8px] text-zinc-600">{item.note}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchOrders')}
              className="input-base ps-9"
              aria-label={t('searchOrders')}
            />
          </div>
          <div className="flex gap-1.5">
            {([
              ['all', t('ticketsAll')],
              ['paid', t('paidStatus')],
              ['refunded', t('refunded')],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-[9px] font-semibold transition',
                  filter === key ? 'bg-white text-zinc-900' : 'border border-line bg-surface text-muted hover:text-ink',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
          {apiLoading ? (
            <div className="space-y-3 p-4">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-white/[.03]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-surface-2 text-zinc-600">
                <ReceiptText className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-ink">{t('noOrders')}</p>
              <p className="mt-1 text-[10px] text-muted">{t('ordersSubtitle')}</p>
              <Link href="/events" className="btn-base btn-primary mt-4 !h-8 !text-[9px]">
                {t('browseEvents')}
              </Link>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,1.5fr)_120px_110px_100px_100px_90px] gap-3 border-b border-line px-4 py-2.5 text-[8px] uppercase tracking-wide text-zinc-600 md:grid">
                <span>{t('eventName')}</span>
                <span>{t('orderNumber')}</span>
                <span>{t('orderDate')}</span>
                <span>{t('paid')}</span>
                <span>{t('paidStatus')}</span>
                <span className="text-end">{t('viewReceipt')}</span>
              </div>
              <div className="divide-y divide-line-soft">
                {filtered.map((order) => (
                  <div
                    key={order.id}
                    className="grid gap-3 px-4 py-3 transition hover:bg-white/[.02] md:grid-cols-[minmax(0,1.5fr)_120px_110px_100px_100px_90px] md:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line">
                        <Image src={eventImage(order)} alt="" fill className="object-cover" sizes="44px" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-ink">{eventTitle(order)}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[8px] text-muted-2">
                          <Ticket className="size-2.5" />
                          {t('ticketCount', {count: order.ticketCount})}
                          <span>·</span>
                          <span className="truncate">{pick(order.method, locale)}</span>
                        </p>
                      </div>
                    </div>
                    <div className="font-mono text-[9px] text-muted" dir="ltr">{order.id}</div>
                    <div className="text-[9px] text-muted">{formatDate(order.date, locale, 'medium')}</div>
                    <div className="text-[10px] font-semibold text-ink">{formatToman(order.amount, locale)}</div>
                    <div>
                      <span className={cn('inline-flex rounded-full border px-2 py-0.5 text-[8px]', statusStyles[order.status])}>
                        {statusLabel(order.status)}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActive(order)}
                        className="btn-base btn-outline !h-7 !px-2 !text-[8px]"
                      >
                        {t('viewReceipt')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <LifeBuoy className="mt-0.5 size-4 shrink-0 text-rose-300/80" />
            <div>
              <p className="text-[10px] font-semibold text-ink">
                {isFa ? 'پرداختتان را پیدا نمی‌کنید؟' : "Can't find a payment?"}
              </p>
              <p className="mt-0.5 text-[9px] text-muted">
                {isFa
                  ? 'اگر مبلغی از حساب شما کسر شده اما سفارشی ثبت نشده، با کد پیگیری شاپرک با ما تماس بگیرید.'
                  : 'If your card was charged but no order appears, contact us with the Shaparak reference.'}
              </p>
            </div>
          </div>
          <Link href="/contact" className="btn-base btn-outline shrink-0 !h-8 !text-[9px]">
            {t('supportCta')}
          </Link>
        </div>

        <Dialog.Root open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm data-[state=open]:animate-fade-in" />
            <Dialog.Content className="mk-portal fixed inset-x-3 top-1/2 z-[90] mx-auto max-h-[92vh] w-auto max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/10 bg-[#151519] p-5 shadow-float outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
              {active && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.16em] text-rose-300">{t('receiptTitle')}</p>
                      <Dialog.Title className="mt-1 text-sm font-bold text-ink">{eventTitle(active)}</Dialog.Title>
                    </div>
                    <Dialog.Close asChild>
                      <button type="button" aria-label={isFa ? 'بستن' : 'Close'} className="icon-btn !size-8">
                        <X className="size-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="mt-4 rounded-xl border border-line bg-surface p-4">
                    <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                          <FileText className="size-3.5" />
                        </span>
                        <span className="font-mono text-[10px] text-muted" dir="ltr">{active.id}</span>
                      </div>
                      <span className={cn('rounded-full border px-2 py-0.5 text-[8px]', statusStyles[active.status])}>
                        {statusLabel(active.status)}
                      </span>
                    </div>
                    <dl className="mt-3 space-y-2 text-[9px]">
                      {[
                        {label: t('orderDate'), value: formatDate(active.date, locale, 'full')},
                        {label: t('paymentRef'), value: active.paymentRef},
                        {label: isFa ? 'روش پرداخت' : 'Payment method', value: pick(active.method, locale)},
                        {label: isFa ? 'تعداد بلیت' : 'Tickets', value: formatNumber(active.ticketCount, locale)},
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-3">
                          <dt className="text-muted-2">{row.label}</dt>
                          <dd className="max-w-[65%] truncate text-end font-medium text-ink" dir={row.label === t('paymentRef') ? 'ltr' : undefined}>
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {active.stored && (
                      <>
                        <div className="my-3 border-t border-dashed border-line" />
                        <dl className="space-y-1.5 text-[9px]">
                          <div className="flex justify-between gap-2">
                            <dt className="text-muted-2">{isFa ? 'جمع بلیت‌ها' : 'Subtotal'}</dt>
                            <dd className="text-muted">{formatToman(active.stored.subtotal, locale)}</dd>
                          </div>
                          {active.stored.discount > 0 && (
                            <div className="flex justify-between gap-2 text-emerald-300">
                              <dt>{isFa ? 'تخفیف' : 'Discount'} {active.stored.promoCode ? `(${active.stored.promoCode})` : ''}</dt>
                              <dd>− {formatToman(active.stored.discount, locale)}</dd>
                            </div>
                          )}
                          <div className="flex justify-between gap-2">
                            <dt className="text-muted-2">{isFa ? 'کارمزد خدمات' : 'Service fee'}</dt>
                            <dd className="text-muted">{formatToman(active.stored.serviceFee, locale)}</dd>
                          </div>
                        </dl>
                      </>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-[10px] font-semibold text-muted">{isFa ? 'مبلغ کل' : 'Total'}</span>
                      <span className="font-display text-base font-bold text-ink">{formatToman(active.amount, locale)}</span>
                    </div>
                  </div>

                  {active.status === 'refunded' && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-sky-400/15 bg-sky-400/[.06] p-3 text-[9px] leading-5 text-sky-200/80">
                      <CalendarDays className="mt-0.5 size-3.5 shrink-0" />
                      {isFa
                        ? 'بازگشت وجه تا ۷۲ ساعت کاری در حساب بانکی شما قابل مشاهده است.'
                        : 'Refunds appear on your bank statement within 3 working days.'}
                    </div>
                  )}

                  {active.stored?.attendee && (
                    <div className="mt-3 rounded-xl border border-line bg-surface p-3">
                      <p className="text-[8px] text-muted-2">{isFa ? 'بلیت به نام' : 'Ticket holder'}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-ink">{active.stored.attendee.fullName}</p>
                      <p className="mt-0.5 font-mono text-[8px] text-muted" dir="ltr">{active.stored.attendee.mobile}</p>
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        startPrint(active);
                        setActive(null);
                      }}
                      className="btn-base btn-primary flex-1 !h-9 !text-[10px]"
                    >
                      <Printer className="size-3.5" />
                      {t('receiptDownload')}
                    </button>
                    <Link href="/support" className="btn-base btn-outline !h-9 !text-[10px]">
                      <LifeBuoy className="size-3.5" />
                      {isFa ? 'پشتیبانی' : 'Support'}
                    </Link>
                  </div>
                  <p className="mt-2 text-center text-[8px] text-zinc-600">
                    {isFa ? 'برای ذخیره PDF، در پنجره چاپ «Save as PDF» را انتخاب کنید.' : 'In the print dialog, choose “Save as PDF”.'}
                  </p>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      {printOrder ? (() => {
        const event = getEvent(printOrder.eventSlug);
        return (
          <div className="hidden text-black print:block" dir={isFa ? 'rtl' : 'ltr'}>
            <div className="mx-auto max-w-lg border border-zinc-300 p-8">
              <div className="flex items-center justify-between border-b border-zinc-300 pb-4">
                <div>
                  <p className="text-xl font-black">ARYOTIK</p>
                  <p className="text-xs text-zinc-500">{isFa ? 'رسید پرداخت' : 'Payment receipt'}</p>
                </div>
                <p className="font-mono text-xs">{printOrder.id}</p>
              </div>
              <h1 className="mt-5 text-xl font-bold">{eventTitle(printOrder)}</h1>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-zinc-500">{t('orderDate')}</dt><dd className="mt-0.5">{formatDate(printOrder.date, locale, 'full')}</dd></div>
                <div><dt className="text-zinc-500">{t('paymentRef')}</dt><dd className="mt-0.5 font-mono text-xs">{printOrder.paymentRef}</dd></div>
                <div><dt className="text-zinc-500">{isFa ? 'روش پرداخت' : 'Method'}</dt><dd className="mt-0.5">{pick(printOrder.method, locale)}</dd></div>
                <div><dt className="text-zinc-500">{isFa ? 'وضعیت' : 'Status'}</dt><dd className="mt-0.5">{statusLabel(printOrder.status)}</dd></div>
              </dl>
              {printOrder.stored && (
                <div className="mt-5 space-y-1 border-t border-zinc-300 pt-4 text-sm">
                  <p className="flex justify-between"><span className="text-zinc-500">{isFa ? 'جمع بلیت‌ها' : 'Subtotal'}</span><span>{formatToman(printOrder.stored.subtotal, locale)}</span></p>
                  {printOrder.stored.discount > 0 && (
                    <p className="flex justify-between"><span className="text-zinc-500">{isFa ? 'تخفیف' : 'Discount'}</span><span>− {formatToman(printOrder.stored.discount, locale)}</span></p>
                  )}
                  <p className="flex justify-between"><span className="text-zinc-500">{isFa ? 'کارمزد' : 'Service fee'}</span><span>{formatToman(printOrder.stored.serviceFee, locale)}</span></p>
                </div>
              )}
              <p className="mt-4 flex justify-between border-t border-zinc-300 pt-4 text-lg font-bold">
                <span>{isFa ? 'مبلغ کل' : 'Total'}</span>
                <span>{formatToman(printOrder.amount, locale)}</span>
              </p>
              <p className="mt-6 text-xs leading-6 text-zinc-500">
                {isFa
                  ? 'این رسید به‌صورت الکترونیکی صادر شده و برای پیگیری مالی معتبر است.'
                  : 'This receipt is issued electronically and is valid for financial tracking.'}
              </p>
            </div>
          </div>
        );
      })() : null}
    </div>
  );
}
