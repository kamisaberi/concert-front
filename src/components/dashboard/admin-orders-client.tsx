'use client';

import {useEffect, useMemo, useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowDownRight,
  Check,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  ReceiptText,
  RotateCcw,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {adminOrders as seedOrders} from '@/data/dashboard';
import {formatDate, formatNumber, formatTime, formatToman, pick, toEnglishDigits} from '@/lib/format';
import {cn} from '@/lib/cn';
import {accessToken, apiFetchAuthed} from '@/lib/api';
import {text} from '@/lib/api-adapters';
import type {AppLocale} from '@/i18n/routing';
import type {AdminOrder} from '@/lib/types';

type OrderStatus = AdminOrder['status'];

const statusLabels: Record<OrderStatus, string> = {
  paid: 'statusPaid',
  pending: 'statusPending',
  refunded: 'statusRefunded',
  failed: 'statusFailed',
};

function mapApiAdminOrder(raw: Record<string, any>): AdminOrder {
  const status: OrderStatus =
    raw.status === 'paid' ||
    raw.status === 'pending' ||
    raw.status === 'refunded' ||
    raw.status === 'failed'
      ? raw.status
      : 'pending';
  const customer = String(raw.attendee?.full_name ?? '').trim();
  const ticketCount = Number(raw.ticket_count ?? 0);
  return {
    id: String(raw.order_id ?? raw.id),
    apiId: Number(raw.id),
    customer: {fa: customer, en: customer},
    mobile: String(raw.attendee?.phone ?? '—'),
    event: raw.event_title ? text(raw.event_title) : {fa: '', en: ''},
    amount: Number(raw.total_paid_toman ?? raw.total_toman ?? 0),
    date: String(raw.created_at ?? raw.date ?? ''),
    status,
    paymentRef: String(raw.shaparak_ref_id ?? '—'),
    method: {fa: 'شاپرک — پرداخت آنلاین', en: 'Shaparak — online payment'},
    seats: {
      fa: ticketCount > 0 ? `${ticketCount} بلیت` : '—',
      en: ticketCount > 0 ? `${ticketCount} tickets` : '—',
    },
  };
}

async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const orders: AdminOrder[] = [];
  let page = 1;
  for (let guard = 0; guard < 10; guard += 1) {
    const data = await apiFetchAuthed<{
      items: Record<string, any>[];
      pagination: {total_pages: number};
    }>(`/admin/orders?page=${page}&limit=100`);
    orders.push(...(data.items ?? []).map(mapApiAdminOrder));
    if (page >= (data.pagination?.total_pages ?? 1)) break;
    page += 1;
  }
  return orders;
}

export function AdminOrdersClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const [orders, setOrders] = useState<AdminOrder[]>(seedOrders);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [detail, setDetail] = useState<AdminOrder | null>(null);
  const [refundOrder, setRefundOrder] = useState<AdminOrder | null>(null);
  const [refundMode, setRefundMode] = useState<'full' | 'partial'>('full');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundError, setRefundError] = useState('');

  useEffect(() => {
    if (!accessToken()) return;
    let cancelled = false;
    void fetchAdminOrders()
      .then((rows) => {
        if (!cancelled) setOrders(rows);
      })
      .catch(() => {
        // Keep demo orders when the admin API is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== 'all' && order.status !== status) return false;
      if (!query) return true;
      return `${order.id} ${order.customer.fa} ${order.customer.en} ${order.mobile} ${order.event.fa} ${order.event.en} ${order.paymentRef}`
        .toLowerCase()
        .includes(query);
    });
  }, [orders, search, status]);

  const paidTotal = orders.filter((order) => order.status === 'paid').reduce((sum, order) => sum + order.amount, 0);
  const refundedTotal = orders.filter((order) => order.status === 'refunded').reduce((sum, order) => sum + order.amount, 0);

  function openRefund(order: AdminOrder) {
    setRefundOrder(order);
    setRefundMode('full');
    setRefundAmount(String(order.amount));
    setRefundReason('');
    setRefundError('');
  }

  async function submitRefund() {
    if (!refundOrder) return;
    const value = Number(toEnglishDigits(refundAmount.replaceAll(',', '')));
    if (!value || value <= 0 || value > refundOrder.amount) {
      setRefundError(
        isFa
          ? `مبلغ باید بین ۱ تا ${formatToman(refundOrder.amount, locale)} باشد.`
          : `Amount must be between 1 and ${formatToman(refundOrder.amount, locale)}.`,
      );
      return;
    }
    if (!refundReason.trim()) {
      setRefundError(t('reasonRequired'));
      return;
    }
    const snapshot = orders;
    const target = refundOrder;
    setOrders((current) =>
      current.map((order) =>
        order.id === target.id
          ? {...order, status: 'refunded' as const, amount: refundMode === 'full' ? order.amount : order.amount - value}
          : order,
      ),
    );
    setRefundOrder(null);

    if (accessToken() && target.apiId) {
      try {
        await apiFetchAuthed(`/admin/orders/${target.apiId}/refund`, {
          method: 'POST',
          body: {
            refund_reason: refundReason.trim(),
            refund_type: refundMode,
            ...(refundMode === 'partial' ? {amount_toman: value} : {}),
          },
        });
      } catch {
        setOrders(snapshot);
        toast.error(isFa ? 'بازپرداخت انجام نشد.' : 'The refund could not be processed.');
        return;
      }
    }

    toast.success(t('refundSuccess'), {description: t('refundSuccessText')});
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {label: t('totalOrders'), value: formatNumber(orders.length, locale), icon: ReceiptText, tone: 'bg-rose-500/10 text-rose-500'},
          {label: isFa ? 'مجموع پرداخت‌شده' : 'Paid volume', value: formatToman(paidTotal, locale, {compact: true}), icon: CircleDollarSign, tone: 'bg-emerald-500/10 text-emerald-500'},
          {label: t('statusRefunded'), value: formatToman(refundedTotal, locale, {compact: true}), icon: RotateCcw, tone: 'bg-sky-500/10 text-sky-500'},
          {label: t('statusPending'), value: formatNumber(orders.filter((order) => order.status === 'pending').length, locale), icon: Clock3, tone: 'bg-amber-500/10 text-amber-500'},
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', item.tone)}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[8px] text-muted-2">{item.label}</p>
                <p className="mt-0.5 truncate text-[13px] font-bold text-ink">{item.value}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-col gap-2 border-b border-line p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search className="absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchOrders')}
              className="admin-input w-full !py-1.5 !ps-8 !text-[10px]"
              aria-label={t('searchOrders')}
            />
          </label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | OrderStatus)}
            className="admin-input !py-1.5 !text-[9px]"
            aria-label={t('allStatuses')}
          >
            <option value="all">{t('allStatuses')}</option>
            {(['paid', 'pending', 'refunded', 'failed'] as const).map((item) => (
              <option key={item} value={item}>{t(statusLabels[item])}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-surface-2 text-muted-2">
              <ReceiptText className="size-5" />
            </span>
            <p className="mt-3 text-[11px] font-semibold text-ink">{t('noOrders')}</p>
            <p className="mt-1 text-[9px] text-muted">{isFa ? 'جستجو یا فیلتر وضعیت را تغییر دهید.' : 'Try a different search or status filter.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[980px] !text-[10px]">
              <thead>
                <tr>
                  <th>{t('orderId')}</th>
                  <th>{t('customer')}</th>
                  <th>{t('event')}</th>
                  <th>{t('seats')}</th>
                  <th>{t('method')}</th>
                  <th>{t('refId')}</th>
                  <th>{isFa ? 'مبلغ' : 'Amount'}</th>
                  <th>{isFa ? 'زمان' : 'Time'}</th>
                  <th>{t('userStatus')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <button type="button" onClick={() => setDetail(order)} className="font-mono text-[8px] font-semibold text-rose-500 hover:text-rose-600" dir="ltr">
                        {order.id}
                      </button>
                    </td>
                    <td>
                      <p className="font-medium text-ink">{pick(order.customer, locale)}</p>
                      <p className="font-mono text-[7px] text-muted-2" dir="ltr">{order.mobile}</p>
                    </td>
                    <td className="max-w-[170px] truncate text-muted">{pick(order.event, locale)}</td>
                    <td className="max-w-[180px] truncate text-muted">{pick(order.seats, locale)}</td>
                    <td className="text-muted">{pick(order.method, locale)}</td>
                    <td className="font-mono text-[8px] text-muted-2" dir="ltr">{order.paymentRef}</td>
                    <td className="whitespace-nowrap font-semibold text-ink">{formatToman(order.amount, locale)}</td>
                    <td className="whitespace-nowrap text-muted">
                      {formatDate(order.date, locale, 'medium')}
                      <span className="ms-1 font-mono text-[7px] text-muted-2">{formatTime(order.date.slice(11, 16), locale)}</span>
                    </td>
                    <td>
                      <StatusPill label={t(statusLabels[order.status])} status={order.status} />
                    </td>
                    <td className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setDetail(order)}
                          className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink"
                          aria-label={t('viewOrder')}
                        >
                          <Eye className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openRefund(order)}
                          disabled={order.status !== 'paid'}
                          className="flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[8px] text-muted transition hover:border-rose-500/30 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <RotateCcw className="size-3" />
                          {t('refund')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5 text-[8px] text-muted-2">
          <span>{t('totalRows', {count: formatNumber(filtered.length, locale)})}</span>
          <span className="flex items-center gap-1">
            <CreditCard className="size-3" />
            {isFa ? 'همه تراکنش‌ها از شاپرک' : 'All payments via Shaparak'}
          </span>
        </div>
      </section>

      <Dialog.Root open={detail !== null} onOpenChange={(open) => { if (!open) setDetail(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto max-h-[88vh] w-full max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[13px] font-bold">{t('orderDetails')}</Dialog.Title>
                <Dialog.Description className="mt-0.5 font-mono text-[9px] text-slate-500" dir="ltr">{detail?.id}</Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            {detail && (
              <div className="mt-3 space-y-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold">{pick(detail.customer, locale)}</p>
                      <p className="mt-0.5 font-mono text-[8px] text-slate-500" dir="ltr">{detail.mobile}</p>
                    </div>
                    <StatusPill label={t(statusLabels[detail.status])} status={detail.status} />
                  </div>
                  <p className="mt-2 text-[10px] font-medium">{pick(detail.event, locale)}</p>
                  <p className="mt-0.5 text-[8px] text-slate-500">{pick(detail.seats, locale)}</p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold text-slate-700">{t('ticketBreakdown')}</p>
                  <div className="mt-1.5 overflow-hidden rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 text-[8px] font-semibold text-slate-500">
                      <span>{isFa ? 'اقلام' : 'Items'}</span>
                      <span>{isFa ? 'مبلغ' : 'Amount'}</span>
                    </div>
                    <div className="flex items-center justify-between px-2.5 py-2 text-[9px]">
                      <span className="flex items-center gap-1.5 text-slate-600"><Ticket className="size-3" />{isFa ? 'بلیت‌ها' : 'Tickets'}</span>
                      <span className="font-mono">{formatToman(Math.round(detail.amount / 1.03), locale)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 px-2.5 py-2 text-[9px]">
                      <span className="text-slate-600">{isFa ? 'کارمزد خدمات (۳٪)' : 'Service fee (3%)'}</span>
                      <span className="font-mono">{formatToman(detail.amount - Math.round(detail.amount / 1.03), locale)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-2.5 py-2 text-[10px] font-semibold">
                      <span>{isFa ? 'مجموع' : 'Total'}</span>
                      <span className="font-mono">{formatToman(detail.amount, locale)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[8px]">
                  <div className="rounded-lg border border-slate-200 p-2.5">
                    <p className="text-slate-400">{t('gateway')}</p>
                    <p className="mt-0.5 font-medium">{pick(detail.method, locale)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5">
                    <p className="text-slate-400">{t('refId')}</p>
                    <p className="mt-0.5 truncate font-mono" dir="ltr">{detail.paymentRef}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-semibold text-slate-700">{t('timeline')}</p>
                  <ol className="mt-1.5 space-y-2 border-s-2 border-slate-100 ps-3">
                    {[
                      {label: isFa ? 'ایجاد سفارش' : 'Order created', time: detail.date, done: true},
                      {label: isFa ? 'پرداخت موفق شاپرک' : 'Shaparak payment captured', time: detail.date, done: detail.status !== 'failed' && detail.status !== 'pending'},
                      {label: isFa ? 'ارسال بلیت' : 'Tickets issued', time: detail.date, done: detail.status === 'paid' || detail.status === 'refunded'},
                      ...(detail.status === 'refunded' ? [{label: isFa ? 'بازگشت وجه' : 'Refund issued', time: '2026-12-12T18:10:00', done: true}] : []),
                    ].map((step) => (
                      <li key={step.label} className="relative text-[8px]">
                        <span className={cn('absolute -start-[17px] top-0.5 flex size-2.5 items-center justify-center rounded-full border-2 border-white', step.done ? 'bg-emerald-500' : 'bg-slate-300')} />
                        <div className="flex items-center justify-between gap-2">
                          <span className={step.done ? 'font-medium text-slate-700' : 'text-slate-400'}>{step.label}</span>
                          <span className="font-mono text-[7px] text-slate-400">{formatTime(step.time.slice(11, 16), locale)}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  {detail.status === 'paid' && (
                    <button type="button" onClick={() => { setDetail(null); openRefund(detail); }} className="flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-[9px] font-semibold text-rose-600 hover:bg-rose-100">
                      <RotateCcw className="size-3.5" />
                      {t('refund')}
                    </button>
                  )}
                  <Dialog.Close asChild>
                    <button type="button" className="btn-base btn-primary !h-8 !px-3 !text-[9px]">{isFa ? 'بستن' : 'Close'}</button>
                  </Dialog.Close>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={refundOrder !== null} onOpenChange={(open) => { if (!open) setRefundOrder(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <RotateCcw className="size-4" />
                </span>
                <div>
                  <Dialog.Title className="text-[13px] font-bold">{t('refundTitle')}</Dialog.Title>
                  <Dialog.Description className="mt-0.5 text-[9px] leading-4 text-slate-500">{t('refundSubtitle')}</Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            {refundOrder && (
              <div className="mt-3 space-y-3">
                <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                  <p className="font-mono text-[8px] text-slate-500" dir="ltr">{refundOrder.id}</p>
                  <p className="mt-0.5 text-[10px] font-semibold">{pick(refundOrder.customer, locale)} · {pick(refundOrder.event, locale)}</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">{formatToman(refundOrder.amount, locale)}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(['full', 'partial'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setRefundMode(mode);
                        setRefundAmount(mode === 'full' ? String(refundOrder.amount) : '');
                      }}
                      className={cn(
                        'rounded-lg border px-2.5 py-2 text-[9px] font-medium transition',
                        refundMode === mode ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      {mode === 'full' ? t('refundFull') : t('refundPartial')}
                    </button>
                  ))}
                </div>

                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('refundAmount')}</span>
                  <input
                    value={refundAmount}
                    onChange={(event) => setRefundAmount(event.target.value)}
                    readOnly={refundMode === 'full'}
                    dir="ltr"
                    inputMode="numeric"
                    className={cn(
                      'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400',
                      refundMode === 'full' && 'bg-slate-50 text-slate-500',
                    )}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('refundReason')}</span>
                  <textarea
                    value={refundReason}
                    onChange={(event) => { setRefundReason(event.target.value); setRefundError(''); }}
                    placeholder={t('refundReasonPlaceholder')}
                    className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </label>

                <div className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-[8px] leading-4 text-amber-700">
                  <ArrowDownRight className="mt-0.5 size-3.5 shrink-0" />
                  {t('refundNote')}
                </div>
                {refundError && <p className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[9px] text-rose-600">{refundError}</p>}
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={submitRefund} className="flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-3 text-[9px] font-semibold text-white hover:bg-rose-700">
                <Check className="size-3.5" />
                {t('refundConfirm')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
