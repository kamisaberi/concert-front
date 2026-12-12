'use client';

import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Fingerprint,
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  Wifi,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import {formatNumber, formatToman, pick} from '@/lib/format';
import {useBookingStore} from '@/lib/booking-store';
import {orderCount, useOrderStore} from '@/lib/order-store';
import type {AppLocale} from '@/i18n/routing';

export function GatewayClient({orderId}: {orderId?: string}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Checkout');
  const tp = useTranslations('Payment');
  const router = useRouter();
  const orders = useOrderStore((state) => state.orders);
  const setStatus = useOrderStore((state) => state.setStatus);
  const clearReservation = useBookingStore((state) => state.clearReservation);
  const [hydrated, setHydrated] = useState(false);
  const [card, setCard] = useState('6037 9911 2233 4455');
  const [expiry, setExpiry] = useState('12/08');
  const [cvv, setCvv] = useState('1234');
  const [otp, setOtp] = useState('');
  const [processing, setProcessing] = useState<'paid' | 'pending' | 'failed' | null>(null);

  useEffect(() => {
    const unsub = useOrderStore.persist.onFinishHydration(() => setHydrated(true));
    if (useOrderStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  const order = orders.find((item) => item.id === orderId);

  function formatCard(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  async function complete(outcome: 'paid' | 'pending' | 'failed', reason = 'declined') {
    if (!order || processing) return;
    setProcessing(outcome);
    await new Promise((resolve) => window.setTimeout(resolve, 1300));
    if (outcome === 'paid') {
      setStatus(order.id, 'paid');
      clearReservation();
      router.push(`/${locale}/checkout/result?status=success&order=${order.id}`);
      return;
    }
    if (outcome === 'pending') {
      setStatus(order.id, 'pending');
      router.push(`/${locale}/checkout/result?status=pending&order=${order.id}`);
      return;
    }
    setStatus(order.id, 'failed');
    router.push(`/${locale}/checkout/result?status=failed&order=${order.id}&reason=${reason}`);
  }

  if (!hydrated) {
    return (
      <div className="container-content py-20">
        <div className="mx-auto h-72 max-w-2xl animate-pulse rounded-3xl bg-white/[.04]" />
      </div>
    );
  }

  if (!order || !orderId) {
    return (
      <div className="container-content flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[.04]">
            <CreditCard className="size-7 text-zinc-500" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-ink">
            {locale === 'fa' ? 'سفارش پیدا نشد' : 'Order not found'}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'این سفارش منقضی شده یا در دسترس نیست. لطفاً از ابتدا رزرو خود را ایجاد کنید.'
              : 'This order expired or is unavailable. Please start a new reservation.'}
          </p>
          <Link href="/events" className="btn-base btn-primary mt-6">
            {locale === 'fa' ? 'دیدن رویدادها' : 'Browse events'}
          </Link>
        </div>
      </div>
    );
  }

  if (order.status === 'paid') {
    return (
      <div className="container-content flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">
            <CheckCircle2 className="size-7 text-emerald-300" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-ink">
            {locale === 'fa' ? 'این سفارش پرداخت شده است' : 'This order is already paid'}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'بلیت‌های الکترونیکی شما صادر شده‌اند. برای دیدن رسید و بلیت‌ها ادامه دهید.'
              : 'Your e-tickets have been issued. Continue to see your receipt and tickets.'}
          </p>
          <Link
            href={`/checkout/result?status=success&order=${order.id}`}
            className="btn-base btn-primary mt-6"
          >
            {tp('viewOrder')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {processing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/93 px-6 backdrop-blur-md">
          <div className="max-w-sm text-center">
            <div className="relative mx-auto flex size-20 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full border border-sky-400/20" />
              <span className="flex size-16 items-center justify-center rounded-full border border-sky-400/25 bg-sky-500/10">
                <Loader2 className="size-7 animate-spin text-sky-300" />
              </span>
            </div>
            <h2 className="mt-5 font-display text-xl font-bold text-ink">
              {processing === 'pending'
                ? locale === 'fa'
                  ? 'در حال استعلام از بانک'
                  : 'Contacting the bank'
                : locale === 'fa'
                  ? 'در حال پردازش پرداخت'
                  : 'Processing payment'}
            </h2>
            <p className="mt-2 text-xs leading-6 text-muted">
              {locale === 'fa'
                ? 'لطفاً صفحه را نبندید. نتیجه به‌صورت خودکار نمایش داده می‌شود.'
                : 'Please do not close this page. The result will appear automatically.'}
            </p>
          </div>
        </div>
      )}

      <div className="container-content py-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.04]">
                <ShieldCheck className="size-5 text-emerald-400" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">
                  {locale === 'fa' ? 'درگاه پرداخت شاپرک' : 'Shaparak payment gateway'}
                </p>
                <p className="mt-0.5 font-mono text-[9px] text-zinc-600" dir="ltr">
                  PSP · BANK MELLAT · MERCHANT 8842190
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[9px] text-zinc-500">
              <span className="flex items-center gap-1.5">
                <LockKeyhole className="size-3.5 text-emerald-500" />
                {locale === 'fa' ? 'اتصال امن' : 'Secure connection'}
              </span>
              <span className="flex items-center gap-1.5">
                <Wifi className="size-3.5 text-sky-500" />
                {locale === 'fa' ? 'آنلاین' : 'Online'}
              </span>
            </div>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-[380px_1fr] lg:items-start">
            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="mk-media relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#14223b] via-[#0e1729] to-[#0a101c] p-5 shadow-float">
                <div className="pointer-events-none absolute -end-10 -top-10 size-44 rounded-full bg-sky-500/10 blur-2xl" />
                <div className="relative flex items-center justify-between">
                  <span className="text-[11px] font-black tracking-wide text-sky-200">BANK MELLAT</span>
                  <span className="text-[9px] text-sky-200/50">شاپرک</span>
                </div>
                <div className="relative mt-8 flex items-center gap-2">
                  <span className="h-7 w-9 rounded-md bg-gradient-to-br from-amber-300 to-amber-600" />
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                    <Wifi className="size-3 rotate-90 text-white/30" />
                  </span>
                </div>
                <p className="relative mt-4 font-mono text-lg tracking-[0.14em] text-white/90" dir="ltr">
                  {card || '•••• •••• •••• ••••'}
                </p>
                <div className="relative mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-[8px] uppercase tracking-wider text-white/35">
                      {locale === 'fa' ? 'صاحب کارت' : 'Card holder'}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase text-white/70" dir="ltr">
                      {order.attendee.fullName || 'ARYOTIK GUEST'}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-[8px] uppercase tracking-wider text-white/35">EXP</p>
                    <p className="mt-1 font-mono text-[10px] text-white/70" dir="ltr">
                      {expiry || 'MM/YY'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[9px] uppercase tracking-[0.14em] text-muted-2">
                  {locale === 'fa' ? 'پذیرنده' : 'Payee'}
                </p>
                <p className="mt-2 text-sm font-bold text-ink">ARYOTIK</p>
                <p className="mt-1 text-[10px] text-muted">
                  {locale === 'fa' ? 'فروش بلیت رویداد' : 'Event ticketing'}
                </p>
                <div className="mt-4 space-y-2 border-t border-line-soft pt-3 text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-2">{tp('reservationRef')}</span>
                    <span className="font-mono text-muted">{order.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-2">{locale === 'fa' ? 'تعداد بلیت' : 'Tickets'}</span>
                    <span className="text-muted">{formatNumber(orderCount(order), locale)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-2">{locale === 'fa' ? 'رویداد' : 'Event'}</span>
                    <span className="max-w-[170px] truncate text-end text-muted">
                      {pick(order.eventTitle, locale)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-sky-500/15 bg-sky-500/[.05] p-3 text-[9px] leading-5 text-sky-200/70">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-sky-400" />
                {t('shaparakHelp')}
              </div>
            </aside>

            <section className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft bg-surface-2 px-5 py-4">
                <div>
                  <p className="text-[10px] text-muted-2">
                    {locale === 'fa' ? 'مبلغ قابل پرداخت' : 'Amount due'}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-ink">
                    {formatToman(order.total, locale)}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/[.08] px-3 py-1.5 text-[9px] font-semibold text-amber-300">
                  <TriangleAlert className="size-3" />
                  {t('testMode')}
                </span>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void complete('paid');
                }}
                className="p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h1 className="text-base font-bold text-ink">
                      {locale === 'fa' ? 'اطلاعات کارت بانکی' : 'Card details'}
                    </h1>
                    <p className="mt-1 text-[10px] text-muted">
                      {locale === 'fa'
                        ? 'اطلاعات کارت را در بانک خود وارد کنید — این صفحه نمایشی است.'
                        : 'Enter your card details securely — this page is a demo.'}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-400/[.06] px-2 py-1 text-[8px] text-emerald-300">
                    <LockKeyhole className="size-2.5" />
                    HTTPS
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="gateway-card" className="label-base flex items-center gap-1.5">
                      <CreditCard className="size-3.5 text-sky-400" />
                      {locale === 'fa' ? 'شماره کارت ۱۶ رقمی' : '16-digit card number'}
                    </label>
                    <input
                      id="gateway-card"
                      value={card}
                      onChange={(event) => setCard(formatCard(event.target.value))}
                      inputMode="numeric"
                      dir="ltr"
                      autoComplete="cc-number"
                      className="input-base text-start font-mono tracking-[0.14em]"
                      placeholder="6037 •••• •••• ••••"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="gateway-expiry" className="label-base flex items-center gap-1.5">
                        <CalendarClock className="size-3.5 text-sky-400" />
                        {locale === 'fa' ? 'تاریخ انقضا' : 'Expiry'}
                      </label>
                      <input
                        id="gateway-expiry"
                        value={expiry}
                        onChange={(event) => setExpiry(event.target.value.replace(/[^\d/]/g, '').slice(0, 5))}
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="cc-exp"
                        className="input-base text-start font-mono"
                        placeholder="MM/YY"
                      />
                    </div>
                    <div>
                      <label htmlFor="gateway-cvv" className="label-base flex items-center gap-1.5">
                        <KeyRound className="size-3.5 text-sky-400" />
                        <span>CVV2</span>
                      </label>
                      <input
                        id="gateway-cvv"
                        value={cvv}
                        onChange={(event) => setCvv(event.target.value.replace(/\D/g, '').slice(0, 4))}
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="cc-csc"
                        className="input-base text-start font-mono"
                        placeholder="••••"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="gateway-otp" className="label-base flex items-center gap-1.5">
                      <Smartphone className="size-3.5 text-sky-400" />
                      {locale === 'fa' ? 'رمز یک‌بارمصرف (اختیاری)' : 'One-time password (optional)'}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="gateway-otp"
                        value={otp}
                        onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="one-time-code"
                        className="input-base text-start font-mono tracking-[0.3em]"
                        placeholder="• • • • •"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          toast.info(
                            locale === 'fa'
                              ? 'کد نمایشی ارسال شد — هر کدی را وارد کنید.'
                              : 'Demo code sent — enter any code.',
                          )
                        }
                        className="btn-base btn-outline shrink-0 !px-3 !text-[10px]"
                      >
                        <Smartphone className="size-3.5" />
                        {locale === 'fa' ? 'ارسال کد' : 'Send code'}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={Boolean(processing) || card.replace(/\D/g, '').length < 16}
                  className="btn-base btn-primary mt-6 w-full !py-3.5"
                >
                  <Fingerprint className="size-4" />
                  {locale === 'fa'
                    ? `پرداخت ${formatToman(order.total, locale)}`
                    : `Pay ${formatToman(order.total, locale)}`}
                </button>

                <button
                  type="button"
                  onClick={() => void complete('failed', 'cancelled')}
                  className="btn-base btn-ghost mt-1 w-full !text-[10px]"
                  disabled={Boolean(processing)}
                >
                  <ChevronLeft className="size-3.5 rtl:rotate-180" />
                  {locale === 'fa' ? 'انصراف و بازگشت به فروشگاه' : 'Cancel and return to store'}
                </button>

                <div className="mt-5 rounded-xl border border-dashed border-white/10 bg-surface-2 p-3">
                  <p className="flex items-center gap-1.5 text-[9px] font-semibold text-zinc-400">
                    <Banknote className="size-3.5 text-amber-400" />
                    {locale === 'fa' ? 'شبیه‌سازی نتیجه تراکنش' : 'Simulate transaction result'}
                  </p>
                  <p className="mt-1 text-[8px] leading-4 text-zinc-600">
                    {locale === 'fa'
                      ? 'در نسخه نهایی، نتیجه فقط از سوی بانک تعیین می‌شود.'
                      : 'In production the bank determines this result.'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void complete('pending')}
                      className="rounded-lg border border-amber-400/20 bg-amber-400/[.08] px-2.5 py-1 text-[9px] font-medium text-amber-300 transition hover:bg-amber-400/[.14]"
                    >
                      {tp('pendingStatus')}
                    </button>
                    <button
                      type="button"
                      onClick={() => void complete('failed', 'declined')}
                      className="rounded-lg border border-rose-400/20 bg-rose-400/[.08] px-2.5 py-1 text-[9px] font-medium text-rose-300 transition hover:bg-rose-400/[.14]"
                    >
                      {tp('failedStatus')}
                    </button>
                  </div>
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-5 py-3 text-[8px] text-zinc-600">
                <span className="flex items-center gap-1.5">
                  <LockKeyhole className="size-3" />
                  {tp('secureFooter')}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-3 text-emerald-500/80" />
                  PCI DSS · 3-D Secure
                </span>
              </div>
            </section>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 text-[9px] text-zinc-600">
            <Link href={`/checkout`} className="inline-flex items-center gap-1 hover:text-zinc-300">
              <ArrowLeft className="size-3 rtl:rotate-180" />
              {locale === 'fa' ? 'بازگشت به تسویه' : 'Back to checkout'}
            </Link>
            <span className="text-zinc-800">|</span>
            <Link href="/contact" className="inline-flex items-center gap-1 hover:text-zinc-300">
              {tp('contactSupport')}
              {locale === 'fa' ? <ArrowRight className="size-3" /> : <ArrowRight className="size-3" />}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
