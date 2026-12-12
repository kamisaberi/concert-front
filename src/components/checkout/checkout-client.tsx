'use client';

import Image from 'next/image';
import {useEffect, useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
  Ticket,
  UserRound,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {useRouter} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {
  formatCountdown,
  formatMonthDay,
  formatNumber,
  formatTime,
  formatToman,
  formatWeekday,
  pick,
  toEnglishDigits,
} from '@/lib/format';
import {
  reservationCount,
  reservationSubtotal,
  useBookingStore,
} from '@/lib/booking-store';
import {
  evaluatePromo,
  orderTotals,
  useOrderStore,
  type PromoResult,
} from '@/lib/order-store';
import {accessToken} from '@/lib/api';
import {
  applyPromo as applyPromoApi,
  clearPromo as clearPromoApi,
  initiateCheckout,
  isUnauthorized,
} from '@/lib/booking-api';
import {demoUser} from '@/data/account';
import type {AppLocale} from '@/i18n/routing';

type FormValues = {
  fullName: string;
  mobile: string;
  email: string;
  terms: boolean;
};

export function CheckoutClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Checkout');
  const common = useTranslations('Common');
  const router = useRouter();
  const reservation = useBookingStore((state) => state.reservation);
  const clearReservation = useBookingStore((state) => state.clearReservation);
  const updateEmail = useBookingStore((state) => state.updateEmail);
  const createOrder = useOrderStore((state) => state.createOrder);
  const [hydrated, setHydrated] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<PromoResult | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoBusy, setPromoBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const subtotal = reservation?.subtotal ?? reservationSubtotal(reservation);
  const totals = useMemo(
    () => orderTotals(subtotal, promo?.discount ?? 0),
    [subtotal, promo],
  );
  const count = reservationCount(reservation);
  const expired = reservation ? remaining !== null && remaining <= 0 : false;
  const urgent = remaining !== null && remaining <= 120;

  useEffect(() => {
    const unsub = useBookingStore.persist.onFinishHydration(() => setHydrated(true));
    if (useBookingStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!reservation) return;
    function tick() {
      setRemaining(Math.max(0, Math.ceil((reservation!.expiresAt - Date.now()) / 1000)));
    }
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [reservation]);

  const schema = useMemo(
    () =>
      z.object({
        fullName: z
          .string()
          .trim()
          .min(3, {
            message: locale === 'fa' ? 'نام و نام خانوادگی را کامل وارد کنید.' : 'Enter your full name.',
          }),
        mobile: z
          .string()
          .trim()
          .refine((value) => /^09\d{9}$/.test(toEnglishDigits(value)), {
            message:
              locale === 'fa'
                ? 'شماره موبایل معتبر ایران وارد کنید (۰۹xxxxxxxxx).'
                : 'Enter a valid Iranian mobile number (09xxxxxxxxx).',
          }),
        email: z.string().trim().email({
          message: locale === 'fa' ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email address.',
        }),
        terms: z.boolean().refine((value) => value, {
          message: t('termsError'),
        }),
      }),
    [locale, t],
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: {errors, isSubmitting},
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {fullName: '', mobile: '', email: '', terms: false},
    mode: 'onTouched',
  });

  function fillDemo() {
    setValue('fullName', pick(demoUser.fullName, locale), {shouldValidate: true});
    setValue('mobile', demoUser.mobile, {shouldValidate: true});
    setValue('email', demoUser.email, {shouldValidate: true});
  }

  async function applyPromo() {
    setPromoError('');
    if (!promoInput.trim() || promoBusy) {
      if (!promoInput.trim()) setPromoError(t('promoInvalid'));
      return;
    }
    const code = promoInput.trim().toUpperCase();
    setPromoBusy(true);
    try {
      if (reservation?.apiId && accessToken()) {
        const result = await applyPromoApi(reservation.apiId, code);
        if (!result.is_valid) {
          setPromoError(t('promoInvalid'));
          setPromo(null);
          return;
        }
        const applied: PromoResult = {
          valid: true,
          discount: Number(result.discount_amount_toman ?? 0),
          label: code,
        };
        setPromo(applied);
        toast.success(t('promoApplied', {code}));
        return;
      }

      const result = evaluatePromo(code, subtotal);
      if (!result.valid) {
        setPromoError(t('promoInvalid'));
        setPromo(null);
        return;
      }
      setPromo(result);
      toast.success(t('promoApplied', {code: result.label ?? code}));
    } catch {
      setPromoError(t('promoInvalid'));
    } finally {
      setPromoBusy(false);
    }
  }

  async function removePromo() {
    if (promoBusy) return;
    setPromoBusy(true);
    try {
      if (reservation?.apiId && accessToken()) {
        await clearPromoApi(reservation.apiId);
      }
      setPromo(null);
      setPromoInput('');
      setPromoError('');
    } catch {
      setPromoError(
        locale === 'fa'
          ? 'حذف کد تخفیف انجام نشد. دوباره تلاش کنید.'
          : 'Could not remove the promo. Please try again.',
      );
    } finally {
      setPromoBusy(false);
    }
  }

  async function onSubmit(values: FormValues) {
    if (!reservation) return;
    const numericMobile = toEnglishDigits(values.mobile);

    if (!accessToken()) {
      toast.error(
        locale === 'fa'
          ? 'برای پرداخت ابتدا وارد حساب خود شوید.'
          : 'Sign in before paying.',
      );
      router.push(`/${locale}/login?next=${encodeURIComponent('/checkout')}`);
      return;
    }

    if (!reservation.apiId) {
      toast.error(
        locale === 'fa'
          ? 'این رزرو معتبر نیست. لطفاً صندلی‌ها را دوباره انتخاب کنید.'
          : 'This reservation is no longer valid. Please pick your seats again.',
      );
      router.push(
        `/${locale}/events/${reservation.eventSlug}/book?showtime=${reservation.showtimeId}`,
      );
      return;
    }

    updateEmail(values.email);
    setRedirecting(true);
    try {
      const result = await initiateCheckout({
        reservationId: reservation.apiId,
        attendeeName: values.fullName,
        attendeePhone: numericMobile,
        attendeeEmail: values.email,
      });

      createOrder({
        id: result.order_code,
        paymentRef: result.shaparak_token,
        reservationId: reservation.reservationId,
        status: 'pending',
        attendee: {
          fullName: values.fullName,
          mobile: numericMobile,
          email: values.email,
        },
        eventSlug: reservation.eventSlug,
        eventTitle: reservation.eventTitle,
        showtimeId: reservation.showtimeId,
        date: reservation.date,
        time: reservation.time,
        venueName: reservation.venueName,
        venueSlug: reservation.venueSlug,
        image: reservation.image,
        lines: reservation.lines,
        subtotal: totals.subtotal,
        discount: totals.discount,
        serviceFee: totals.serviceFee,
        total: Number(result.amount_toman ?? totals.total),
        promoCode: promo?.label,
        method: 'shaparak',
      });

      window.location.assign(result.payment_gateway_url);
    } catch (error) {
      setRedirecting(false);
      if (isUnauthorized(error)) {
        toast.error(
          locale === 'fa'
            ? 'نشست شما منقضی شده است؛ دوباره وارد شوید.'
            : 'Your session expired. Please sign in again.',
        );
        router.push(`/${locale}/login?next=${encodeURIComponent('/checkout')}`);
        return;
      }
      const code = (error as {code?: string}).code ?? '';
      if (code.startsWith('reservation_') || code === 'not_found') {
        clearReservation();
        toast.error(
          locale === 'fa'
            ? 'زمان نگهداری صندلی‌ها تمام شده است. لطفاً دوباره انتخاب کنید.'
            : 'Your seat hold expired. Please choose your seats again.',
        );
        router.push(`/${locale}/events/${reservation.eventSlug}/book?showtime=${reservation.showtimeId}`);
        return;
      }
      toast.error(
        locale === 'fa'
          ? 'اتصال به درگاه پرداخت انجام نشد. دوباره تلاش کنید.'
          : 'Could not open the payment gateway. Please try again.',
      );
    }
  }
  if (!hydrated) {
    return (
      <div className="container-content py-20">
        <div className="mx-auto max-w-lg space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-white/[.05]" />
          <div className="h-56 animate-pulse rounded-2xl bg-white/[.04]" />
        </div>
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="container-content flex min-h-[62vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[.04]">
            <Ticket className="size-7 text-zinc-500" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-ink">
            {locale === 'fa' ? 'رزرو فعالی ندارید' : 'No active reservation'}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'برای شروع، یک رویداد انتخاب کنید و صندلی‌های خود را رزرو کنید. صندلی‌ها به مدت ۱۰ دقیقه برای شما نگه داشته می‌شوند.'
              : 'Pick an event and reserve your seats to begin. Seats are held for 10 minutes while you complete payment.'}
          </p>
          <Link href="/events" className="btn-base btn-primary mt-6">
            {common('explore')}
            {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
          </Link>
        </div>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="container-content py-12">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-rose-500/20 bg-surface">
          <div className="spotlight-glow border-b border-line-soft px-6 py-10 text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10">
              <Clock3 className="size-7 text-amber-300" />
            </span>
            <h1 className="mt-6 font-display text-2xl font-bold text-ink">
              {t('expiredTitle')}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
              {t('expiredDescription')}
            </p>
          </div>
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Image
                src={reservation.image}
                alt={pick(reservation.eventTitle, locale)}
                width={56}
                height={56}
                className="size-14 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-ink">{pick(reservation.eventTitle, locale)}</p>
                <p className="mt-1 text-[11px] text-muted">
                  {formatWeekday(reservation.date, locale)}، {formatMonthDay(reservation.date, locale)} ·{' '}
                  {formatTime(reservation.time, locale)}
                </p>
              </div>
            </div>
            <Link
              href={`/events/${reservation.eventSlug}`}
              onClick={clearReservation}
              className="btn-base btn-primary shrink-0"
            >
              {t('recheck')}
              {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalSeconds = Math.max(1, Math.ceil((reservation.expiresAt - reservation.createdAt) / 1000));
  const timerPercent = remaining !== null ? Math.max(0, Math.min(100, (remaining / totalSeconds) * 100)) : 100;

  return (
    <div className="relative pb-16">
      {redirecting && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/92 px-6 backdrop-blur-md">
          <div className="max-w-sm text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-rose-400/20 bg-rose-500/10">
              <Loader2 className="size-7 animate-spin text-rose-300" />
            </span>
            <h2 className="mt-5 font-display text-xl font-bold text-ink">{t('redirectingTitle')}</h2>
            <p className="mt-2 text-xs leading-6 text-muted">{t('redirectingText')}</p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[10px] text-zinc-500">
              <ShieldCheck className="size-3.5 text-emerald-400" />
              {t('redirectingNote')}
            </p>
          </div>
        </div>
      )}

      <div className="border-b border-line-soft bg-[#0b0b0e]">
        <div className="container-content py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/events/${reservation.eventSlug}/book?showtime=${reservation.showtimeId}`}
              className="inline-flex items-center gap-1.5 text-[10px] text-muted transition hover:text-white"
            >
              <ArrowLeft className="size-3.5 rtl:rotate-180" />
              {t('backToBooking')}
            </Link>
            <span className="text-[10px] font-medium text-rose-300">
              {t('step')}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <span key={step} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/[.08]">
                <span
                  className={cn(
                    'block h-full rounded-full bg-rose-500 transition-all',
                    step < 3 && 'w-full',
                  )}
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container-content pt-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">{t('secureCheckout')}</p>
            <h1 className="section-heading mt-3">{t('title')}</h1>
            <p className="mt-2 text-sm text-muted">{t('subtitle')}</p>
          </div>
          <div
            className={cn(
              'w-full max-w-sm rounded-2xl border bg-surface p-4 transition-colors lg:w-[320px]',
              urgent ? 'border-amber-400/30' : 'border-line',
            )}
            role="timer"
            aria-label={t('timerLabel')}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full',
                    urgent ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300',
                  )}
                >
                  <Clock3 className="size-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-ink">
                    {urgent ? t('timerExpiring') : t('timerLabel')}
                  </p>
                  <p className="mt-0.5 text-[9px] text-muted-2">{t('timerDescription')}</p>
                </div>
              </div>
              <span
                className={cn(
                  'font-mono text-xl font-bold tabular-nums',
                  urgent ? 'text-amber-300' : 'text-ink',
                )}
              >
                {remaining === null ? '--:--' : formatCountdown(remaining, locale)}
              </span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[.07]">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-1000',
                  urgent ? 'bg-amber-400' : 'bg-emerald-400',
                )}
                style={{width: `${timerPercent}%`}}
              />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit, () => toast.error(t('formError')))}
          className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start"
          noValidate
        >
          <div className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                    <UserRound className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-ink">{t('attendeeTitle')}</h2>
                    <p className="mt-0.5 text-[10px] text-muted">{t('attendeeSubtitle')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/15 px-2.5 py-1.5 text-[9px] text-zinc-500 transition hover:border-rose-400/30 hover:text-rose-300"
                >
                  <Sparkles className="size-3" />
                  {locale === 'fa' ? 'استفاده از اطلاعات نمونه' : 'Use demo details'}
                </button>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="label-base">
                    {t('fullNameLabel')}
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
                    <input
                      id="fullName"
                      autoComplete="name"
                      className={cn('input-base ps-9', errors.fullName && 'input-error')}
                      placeholder={t('fullNamePlaceholder')}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      {...register('fullName')}
                    />
                  </div>
                  {errors.fullName && (
                    <p id="fullName-error" className="mt-1.5 text-[10px] text-rose-400">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="mobile" className="label-base">
                    {t('mobileLabel')}
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
                    <input
                      id="mobile"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      autoComplete="tel"
                      className={cn('input-base ps-9 text-start', errors.mobile && 'input-error')}
                      placeholder={t('mobilePlaceholder')}
                      aria-invalid={Boolean(errors.mobile)}
                      aria-describedby={errors.mobile ? 'mobile-error' : undefined}
                      {...register('mobile')}
                    />
                  </div>
                  {errors.mobile && (
                    <p id="mobile-error" className="mt-1.5 text-[10px] text-rose-400">
                      {errors.mobile.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="label-base">
                    {t('emailLabel')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
                    <input
                      id="email"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      className={cn('input-base ps-9 text-start', errors.email && 'input-error')}
                      placeholder={t('emailPlaceholder')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby="email-help"
                      {...register('email')}
                    />
                  </div>
                  {errors.email ? (
                    <p className="mt-1.5 text-[10px] text-rose-400">{errors.email.message}</p>
                  ) : (
                    <p id="email-help" className="mt-1.5 text-[9px] text-muted-2">
                      {t('emailHelp')}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                  <BadgePercent className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-ink">{t('promoTitle')}</h2>
                  <p className="mt-0.5 text-[10px] text-muted">{t('promoHint')}</p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
                  <input
                    value={promoInput}
                    onChange={(event) => {
                      setPromoInput(event.target.value);
                      setPromoError('');
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        void applyPromo();
                      }
                    }}
                    disabled={Boolean(promo)}
                    className={cn(
                      'input-base ps-9 font-mono text-xs uppercase tracking-wider',
                      promoError && 'input-error',
                    )}
                    placeholder={t('promoPlaceholder')}
                    aria-label={t('promoTitle')}
                    aria-invalid={Boolean(promoError)}
                  />
                </div>
                {promo ? (
                  <button
                    type="button"
                    onClick={() => void removePromo()}
                    disabled={promoBusy}
                    className="btn-base btn-outline !px-4 disabled:opacity-50"
                  >
                    {promoBusy ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
                    {t('remove')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void applyPromo()}
                    disabled={promoBusy}
                    className="btn-base btn-soft !px-5 disabled:opacity-50"
                  >
                    {promoBusy ? <Loader2 className="size-4 animate-spin" /> : t('apply')}
                  </button>
                )}
              </div>
              {promoError && <p className="mt-2 text-[10px] text-rose-400">{promoError}</p>}
              {promo && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-400/[.06] px-3 py-2.5">
                  <p className="flex items-center gap-2 text-[10px] text-emerald-300">
                    <Check className="size-3.5" />
                    {t('promoApplied', {code: promo.label ?? ''})} ·{' '}
                    {t('promoSuccess', {amount: formatToman(promo.discount, locale)})}
                  </p>
                  <span className="font-mono text-[10px] font-bold text-emerald-300">{promo.label}</span>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                  <CreditCard className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-ink">{t('paymentTitle')}</h2>
                  <p className="mt-0.5 text-[10px] text-muted">{t('paymentSubtitle')}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-white/[.07] bg-surface-2 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-14 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 text-[9px] font-black tracking-wide text-white">
                    شاپرک
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-ink">{t('shaparakBadge')}</p>
                    <p className="mt-0.5 text-[9px] text-muted-2">{t('shaparakHelp')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 self-start rounded-full border border-emerald-500/20 bg-emerald-400/[.07] px-2.5 py-1 text-[8px] font-semibold text-emerald-300 sm:self-center">
                  <LockKeyhole className="size-2.5" />
                  {t('secureIcons')}
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-[9px] text-zinc-600">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-500/80" />
                {t('secureIcons')}
              </span>
              <span>{t('testModeNote')}</span>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line-soft px-4 py-3.5">
                <h2 className="text-xs font-semibold text-ink">{t('summaryTitle')}</h2>
                <span className="font-mono text-[9px] text-muted-2" dir="ltr">
                  {reservation.reservationId}
                </span>
              </div>

              <div className="border-b border-line-soft p-4">
                <div className="flex gap-3">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={reservation.image}
                      alt={pick(reservation.eventTitle, locale)}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[11px] font-semibold leading-5 text-ink">
                      {pick(reservation.eventTitle, locale)}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[9px] text-muted">
                      <CalendarDays className="size-3 text-rose-300/80" />
                      {formatWeekday(reservation.date, locale)}،{' '}
                      {formatMonthDay(reservation.date, locale)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted">
                      <Clock3 className="size-3 text-rose-300/80" />
                      {formatTime(reservation.time, locale)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted">
                      <MapPin className="size-3 shrink-0 text-rose-300/80" />
                      <span className="truncate">{pick(reservation.venueName, locale)}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto border-b border-line-soft px-4 py-3">
                <div className="space-y-2.5">
                  {reservation.lines.map((line) => (
                    <div key={line.key} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-medium text-ink">
                          {pick(line.tierName, locale)}
                        </p>
                        <p className="mt-0.5 text-[9px] text-muted-2">
                          {line.kind === 'seat'
                            ? locale === 'fa'
                              ? `ردیف ${line.row} · صندلی ${line.seat}`
                              : `Row ${line.row} · Seat ${line.seat}`
                            : `${t('quantityShort')} ${formatNumber(line.quantity, locale)}`}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[9px] text-muted">
                        {formatToman(line.price * line.quantity, locale, {compact: true})}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 px-4 py-4 text-[10px]">
                <div className="flex items-center justify-between text-muted">
                  <span>{t('subtotal')}</span>
                  <span className="font-mono text-ink">{formatToman(totals.subtotal, locale)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <BadgePercent className="size-3" />
                      {t('discount')} · {promo?.label}
                    </span>
                    <span className="font-mono">−{formatToman(totals.discount, locale)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-muted">
                  <span>{t('serviceFee')}</span>
                  <span className="font-mono text-ink">{formatToman(totals.serviceFee, locale)}</span>
                </div>
                <div className="!mt-3 flex items-end justify-between border-t border-line-soft pt-3">
                  <div>
                    <span className="text-[11px] font-semibold text-ink">{t('total')}</span>
                    <p className="mt-0.5 text-[8px] text-muted-2">
                      {formatNumber(count, locale)} {locale === 'fa' ? 'بلیت' : 'tickets'}
                    </p>
                  </div>
                  <span className="font-mono text-lg font-bold text-rose-300">
                    {formatToman(totals.total, locale)}
                  </span>
                </div>
              </div>

              <div className="border-t border-line-soft p-4">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-surface-2 accent-rose-500"
                    aria-invalid={Boolean(errors.terms)}
                    {...register('terms')}
                  />
                  <span className="text-[9px] leading-5 text-muted">
                    {t('termsLabel')}{' '}
                    <Link
                      href="/terms"
                      className="text-rose-300 underline decoration-rose-400/30 underline-offset-2 hover:text-rose-200"
                    >
                      {t('termsLink')}
                    </Link>
                  </span>
                </label>
                {errors.terms && (
                  <p className="mt-1.5 text-[9px] text-rose-400">{errors.terms.message}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || redirecting}
                  className="btn-base btn-primary mt-4 w-full"
                >
                  {isSubmitting || redirecting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  {t('payAmount', {amount: formatToman(totals.total, locale)})}
                </button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[8px] text-zinc-600">
                  <LockKeyhole className="size-3" />
                  {t('secureIcons')}
                </div>
                <p className="mt-2 text-center text-[8px] text-zinc-700">{t('testModeNote')}</p>
              </div>
            </div>

            <p className="mt-4 text-center text-[9px] leading-5 text-zinc-600">
              {t('supportLine')}
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
