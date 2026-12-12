'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';
import {QRCodeSVG} from 'qrcode.react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  LogOut,
  MapPin,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRound,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {LogoMark} from '@/components/brand/logo';
import {LanguageSwitcher} from '@/components/site/language-switcher';
import {scannerStaff} from '@/data/dashboard';
import {cn} from '@/lib/cn';
import {apiFetchAuthed, ApiError, authApi, writeTokens} from '@/lib/api';
import {mapApiUser, useAuthStore} from '@/lib/auth-store';
import {formatDate, formatNumber, formatTime, pick, toEnglishDigits} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {LocalizedText} from '@/lib/types';
import {
  ScannerWorkstation,
  posterForEvent,
  type ScannerShowtime,
} from './scanner-workstation';

const DEMO_PIN = '1234';
const SESSION_KEY = 'aryotik-scanner-session';

type Phase = 'login' | 'station' | 'scan';

function ScannerBrand({locale}: {locale: AppLocale}) {
  const t = useTranslations('Scanner');
  return (
    <Link
      href="/"
      aria-label={locale === 'fa' ? 'آریوتیک — صفحه اصلی' : 'Aryotik — Home'}
      className="flex items-center gap-2.5"
    >
      <LogoMark className="size-9 rounded-[0.7rem]" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-extrabold tracking-tight text-ink">
          {t('brand')}
        </span>
        <span className="mt-1 text-[8px] font-semibold tracking-[0.18em] text-muted-2 uppercase">
          {t('secureEntry')}
        </span>
      </span>
    </Link>
  );
}

function BootScreen({locale}: {locale: AppLocale}) {
  return (
    <div className="scanner-shell relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(225,29,72,.12),transparent_60%)]" />
      <LogoMark className="relative size-12" />
      <div className="relative flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] text-muted-2 uppercase">
        <Loader2 className="size-3.5 animate-spin text-rose-400" />
        {locale === 'fa' ? 'راه‌اندازی ایستگاه درب' : 'Starting gate station'}
      </div>
    </div>
  );
}

export function ScannerClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Scanner');
  const isFa = locale === 'fa';

  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>('login');
  const [showtimes, setShowtimes] = useState<ScannerShowtime[]>([]);
  const [showtimeId, setShowtimeId] = useState<number | null>(null);
  const [staffName, setStaffName] = useState<LocalizedText>(scannerStaff.name);
  const [staffIdInput, setStaffIdInput] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const selectedShowtime =
    showtimes.find((showtime) => showtime.id === showtimeId) ?? showtimes[0];

  async function fetchShowtimes(): Promise<ScannerShowtime[]> {
    const data = await apiFetchAuthed<{items?: any[]}>('/scanner/showtimes');
    return (data.items ?? []).map((item) => {
      const startAt = String(item.start_at ?? '');
      return {
        id: Number(item.showtime_id),
        event: item.event_title,
        venue: item.venue ?? {fa: item.hall ?? '', en: item.hall ?? ''},
        gate: scannerStaff.gate,
        date: startAt.slice(0, 10),
        time: startAt.slice(11, 16),
        totalSold: Number(item.total_sold ?? 0),
        checkedIn: Number(item.checked_in_count ?? 0),
        capacity: Number(item.capacity ?? item.total_sold ?? 0),
      };
    });
  }

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      let storedId: number | null = null;
      try {
        const raw = window.localStorage.getItem(SESSION_KEY);
        if (raw) {
          const stored = JSON.parse(raw) as {showtimeId?: number | string};
          const parsed = Number(stored.showtimeId);
          if (Number.isFinite(parsed)) storedId = parsed;
        }
      } catch {
        // A corrupted preview session simply lands on the login screen.
      }
      if (storedId === null) {
        if (!cancelled) setReady(true);
        return;
      }
      const restoredId = storedId;
      try {
        const [items] = await Promise.all([
          fetchShowtimes(),
          authApi
            .me()
            .then((me) => setStaffName({fa: me.full_name, en: me.full_name}))
            .catch(() => undefined),
        ]);
        if (cancelled) return;
        setShowtimes(items);
        if (items.length > 0) {
          setShowtimeId(
            items.some((item) => item.id === restoredId)
              ? restoredId
              : items[0].id,
          );
          setPhase('scan');
        }
      } catch {
        // Stale session or missing token — show the login screen.
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || phase !== 'scan' || showtimeId === null) return;
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({showtimeId}));
    } catch {
      // Storage can be unavailable in private windows; the session still works in memory.
    }
  }, [ready, phase, showtimeId]);

  function fillDemo() {
    setStaffIdInput(scannerStaff.id);
    setPin(DEMO_PIN);
    setLoginError('');
  }

  async function handleSignIn(event: React.FormEvent) {
    event.preventDefault();
    const id = toEnglishDigits(staffIdInput).trim().toUpperCase();
    const password = toEnglishDigits(pin).replace(/\s/g, '');
    if (id !== scannerStaff.id || password !== DEMO_PIN) {
      setLoginError(t('invalidLogin'));
      return;
    }
    setLoginError('');
    setSigningIn(true);
    try {
      const result = await authApi.loginEmail('staff@aryotik.com', '1234');
      writeTokens({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      useAuthStore.getState().signIn(mapApiUser(result.user));
      setStaffName({fa: result.user.full_name, en: result.user.full_name});
      const items = await fetchShowtimes();
      setShowtimes(items);
      setShowtimeId(items[0]?.id ?? null);
      setPhase('station');
    } catch (error) {
      writeTokens(null);
      setLoginError(
        error instanceof ApiError ? error.message : t('invalidLogin'),
      );
    } finally {
      setSigningIn(false);
    }
  }

  function endShift() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore unavailable storage.
    }
    useAuthStore.getState().signOut();
    setPhase('login');
    setStaffIdInput('');
    setPin('');
    setShowPin(false);
    setLoginError('');
    setShowtimes([]);
    setShowtimeId(null);
    setStaffName(scannerStaff.name);
    toast.success(t('shiftEnded'));
  }

  function startScanning() {
    if (!selectedShowtime) {
      toast.error(t('selectEventFirst'));
      return;
    }
    setPhase('scan');
  }

  function changePost() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore unavailable storage.
    }
    setPhase('station');
  }

  if (!ready) return <BootScreen locale={locale} />;

  if (phase === 'scan' && selectedShowtime) {
    return (
      <ScannerWorkstation
        showtime={selectedShowtime}
        staffName={staffName}
        staffId={scannerStaff.id}
        onEndShift={endShift}
        onChangePost={changePost}
      />
    );
  }

  if (phase === 'station' || phase === 'scan') {
    return (
      <div className="scanner-shell relative flex min-h-screen flex-col overflow-hidden bg-canvas text-ink">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.1),transparent_52%)]" />
        <div className="pointer-events-none absolute -bottom-48 end-0 size-[520px] rounded-full bg-rose-500/[.04] blur-3xl" />

        <header className="relative z-20 border-b border-white/[.07] bg-[#09090b]/75 backdrop-blur-xl">
          <div className="mx-auto flex h-[4.5rem] w-full max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <ScannerBrand locale={locale} />
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.03] py-1 pe-3 ps-1.5 sm:flex">
                <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-amber-500 text-[9px] font-black text-white">
                  {isFa ? 'ر' : 'R'}
                </span>
                <span className="text-[10px] font-medium text-zinc-400">
                  {t('staff')} · {pick(scannerStaff.name, locale)}
                </span>
              </div>
              <LanguageSwitcher compact />
              <button
                type="button"
                onClick={endShift}
                aria-label={t('logout')}
                title={t('logout')}
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[.03] text-muted transition hover:border-white/20 hover:text-ink"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-[1180px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-base border border-emerald-400/20 bg-emerald-400/[.08] text-emerald-300">
              <ShieldCheck className="size-3" />
              {t('secureEntry')}
            </span>
            <span className="badge-base border border-amber-400/15 bg-amber-400/[.06] text-amber-200/80">
              <Sparkles className="size-3" />
              {t('demoNote')}
            </span>
          </div>
          <h1 className="mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t('selectEventTitle')}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{t('selectEventText')}</p>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div>
              <div
                role="radiogroup"
                aria-label={t('eventSelector')}
                className="grid gap-3"
              >
                {showtimes.map((showtime) => {
                  const selected = showtime.id === showtimeId;
                  return (
                    <button
                      key={showtime.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setShowtimeId(showtime.id)}
                      className={cn(
                        'group relative flex w-full items-center gap-4 rounded-2xl border p-3 text-start transition duration-200 sm:p-4',
                        selected
                          ? 'border-rose-500/50 bg-rose-500/[.07] shadow-[0_0_40px_-20px_rgba(225,29,72,.6)]'
                          : 'border-white/[.08] bg-surface/70 hover:border-white/[.18] hover:bg-surface',
                      )}
                    >
                      <div className="relative h-[4.5rem] w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 sm:h-24 sm:w-20">
                        <Image
                          src={posterForEvent(showtime.event)}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                        <span className="absolute inset-x-0 bottom-1.5 text-center font-display text-[9px] font-bold text-white">
                          {formatTime(showtime.time, locale)}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] font-semibold tracking-[0.16em] text-rose-300 uppercase">
                          {t('showtimeLabel')} · {formatDate(showtime.date, locale, 'medium')}
                        </span>
                        <p className="mt-1 truncate font-display text-base font-bold text-ink">
                          {pick(showtime.event, locale)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3 text-zinc-500" />
                            {formatTime(showtime.time, locale)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3 text-zinc-500" />
                            {pick(showtime.venue, locale)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <QrCode className="size-3 text-zinc-500" />
                            {t('gateLabel')}{' '}
                            <span dir="ltr" className="font-mono text-zinc-400">
                              {showtime.gate}
                            </span>
                          </span>
                        </div>
                      </div>

                      <span
                        className={cn(
                          'grid size-6 shrink-0 place-items-center rounded-full border transition',
                          selected
                            ? 'border-rose-400 bg-rose-500 text-white'
                            : 'border-white/15 text-transparent',
                        )}
                        aria-hidden="true"
                      >
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {showtimes.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-white/10 bg-white/[.02] p-5 text-xs leading-6 text-muted">
                  {isFa
                    ? 'برای این شیفت نمایشی تعریف نشده است.'
                    : 'No showtimes are assigned to this shift.'}
                </div>
              ) : null}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-white/[.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-medium text-muted transition hover:bg-white/[.04] hover:text-ink"
                >
                  {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
                  {t('backToSite')}
                </Link>
                <button
                  type="button"
                  onClick={startScanning}
                  className="btn-base btn-primary h-12 px-6 text-sm"
                >
                  <ScanLine className="size-4" />
                  {t('startScanning')}
                </button>
              </div>
            </div>

            <aside className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/[.08] bg-surface/70 p-5">
                <p className="text-[9px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
                  {t('staff')}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-amber-500 text-sm font-black text-white shadow-[0_10px_30px_-12px_rgba(225,29,72,.8)]">
                    {isFa ? 'ر' : 'R'}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {pick(staffName, locale)}
                    </p>
                    <p dir="ltr" className="mt-0.5 font-mono text-[10px] text-muted-2">
                      {scannerStaff.id}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[.07] pt-4">
                  <div className="rounded-lg bg-white/[.03] px-3 py-2">
                    <p className="text-[8px] tracking-[0.12em] text-zinc-500 uppercase">{t('gateLabel')}</p>
                    <p dir="ltr" className="mt-1 font-mono text-sm font-semibold text-zinc-200">
                      {selectedShowtime?.gate ?? scannerStaff.gate}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/[.03] px-3 py-2">
                    <p className="text-[8px] tracking-[0.12em] text-zinc-500 uppercase">{t('checkedIn')}</p>
                    <p className="mt-1 font-display text-sm font-semibold text-zinc-200">
                      {formatNumber(selectedShowtime?.checkedIn ?? 0, locale)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[.04] p-5">
                <Sparkles className="size-5 text-amber-300" />
                <p className="mt-3 text-xs font-semibold text-amber-100">{t('demoNote')}</p>
                <p className="mt-1.5 font-mono text-[10px] leading-5 text-amber-200/60" dir="ltr">
                  {t('demoHint')}
                </p>
              </div>
            </aside>
          </div>
        </main>

        <footer className="relative z-10 border-t border-white/[.06]">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center justify-between gap-2 px-4 py-4 text-[9px] text-zinc-600 sm:flex-row sm:px-6 lg:px-8">
            <p>{isFa ? '© ۱۴۰۵ آریوتیک — نسخه نمایشی' : '© 2026 Aryotik — demo build'}</p>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3" />
              {t('secureEntry')}
            </span>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="scanner-shell relative flex min-h-screen flex-col overflow-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.13),transparent_55%)]" />
      <div className="pointer-events-none absolute -bottom-40 start-0 size-[480px] rounded-full bg-rose-500/[.04] blur-3xl" />

      <header className="relative z-10">
        <div className="mx-auto flex h-20 w-full max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <ScannerBrand locale={locale} />
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-medium text-muted transition hover:text-ink sm:flex"
            >
              {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
              {t('backToSite')}
            </Link>
            <LanguageSwitcher compact />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1180px] flex-1 items-center gap-8 px-4 pt-4 pb-8 sm:px-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:pt-2 lg:pb-12">
        <section className="mx-auto w-full max-w-[440px] rounded-3xl border border-white/[.09] bg-surface/80 p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl sm:p-7 lg:mx-0">
          <div className="flex items-center justify-between gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
              <LockKeyhole className="size-5" />
            </span>
            <span className="badge-base border border-emerald-400/20 bg-emerald-400/[.07] text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {t('secureEntry')}
            </span>
          </div>

          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">
            {t('loginTitle')}
          </h1>
          <p className="mt-1.5 text-xs leading-5 text-muted">{t('loginSubtitle')}</p>

          <form onSubmit={handleSignIn} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="staff-id" className="label-base">
                {t('operatorId')}
              </label>
              <div className="relative">
                <BadgeCheck className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="staff-id"
                  dir="ltr"
                  autoComplete="username"
                  spellCheck={false}
                  value={staffIdInput}
                  onChange={(event) => {
                    setStaffIdInput(event.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder={t('operatorPlaceholder')}
                  className="input-base h-12 ps-10 font-mono text-[12px] tracking-wide"
                />
              </div>
            </div>

            <div>
              <label htmlFor="staff-pin" className="label-base">
                {t('pin')}
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="staff-pin"
                  type={showPin ? 'text' : 'password'}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="current-password"
                  maxLength={8}
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder={t('pinPlaceholder')}
                  className="input-base h-12 pe-11 ps-10 font-mono text-sm tracking-[0.3em]"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((value) => !value)}
                  aria-label={showPin ? t('hidePin') : t('showPin')}
                  aria-pressed={showPin}
                  className="absolute end-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[.05] hover:text-zinc-200"
                >
                  {showPin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {loginError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-[11px] leading-5 text-rose-300"
              >
                <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                {loginError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={signingIn}
              className="btn-base btn-primary h-12 w-full text-sm"
            >
              {signingIn ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t('signIn')}
                </>
              ) : (
                <>
                  {t('signIn')}
                  {isFa ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </>
              )}
            </button>
          </form>

          <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-white/[.02] p-3.5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] leading-5 text-zinc-400">{t('demoHint')}</p>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="mt-1.5 text-[10px] font-semibold text-amber-300 underline decoration-amber-300/30 underline-offset-4 transition hover:text-amber-200"
                >
                  {t('useDemo')}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[9px] text-zinc-600">
            <ShieldCheck className="size-3" />
            {t('demoNote')}
          </p>
        </section>

        <div className="relative hidden min-h-[580px] overflow-hidden rounded-[2rem] border border-white/[.09] lg:block">
          <Image
            src="/images/poster-naser.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 620px, 0px"
            className="object-cover object-top opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-[#09090b]/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(225,29,72,.2),transparent_55%)]" />

          <div className="absolute inset-x-6 top-6 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-white/80 uppercase backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-rose-400" />
              {isFa ? 'دروازه زنده' : 'Live gate'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-mono text-[9px] text-white/70 backdrop-blur-md">
              <ScanLine className="size-3 text-rose-300" />
              ARY-GATE
            </span>
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-10 pb-28">
            <div className="w-[250px] rotate-2 rounded-2xl border border-white/20 bg-white/[.07] p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,.9)] backdrop-blur-2xl">
              <div className="flex items-center justify-between text-[8px] font-semibold tracking-[0.18em] text-white/50 uppercase">
                <span>{t('brand')}</span>
                <span>{t('scanTitle')}</span>
              </div>
              <div className="mt-3 rounded-xl bg-white p-3">
                <QRCodeSVG
                  value="ARYOTIK|ARY-8421-9902|nasser-zeynali-live"
                  size={178}
                  bgColor="#ffffff"
                  fgColor="#09090b"
                  level="M"
                  className="h-auto w-full"
                />
              </div>
              <p dir="ltr" className="mt-3 text-center font-mono text-[11px] tracking-[0.12em] text-white">
                ARY-8421-9902
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-dashed border-white/20 pt-3 text-[9px] text-white/60">
                <span className="inline-flex items-center gap-1">
                  <UserRound className="size-3" />
                  {pick(scannerStaff.name, locale)}
                </span>
                <span className="font-mono text-white/80">
                  {t('gateLabel')}{' '}
                  <span dir="ltr">{scannerStaff.gate}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="max-w-md font-display text-2xl leading-snug font-extrabold text-white">
              {isFa ? 'هر بلیت، یک ورود مطمئن.' : 'Every ticket, one confident entry.'}
            </p>
            <p className="mt-2 max-w-sm text-[11px] leading-5 text-zinc-400">
              {isFa
                ? 'اعتبارسنجی سریع، هشدار اسکن تکراری و همگام‌سازی آفلاین — ساخته‌شده برای شلوغ‌ترین شب‌های شهر.'
                : 'Instant validation, duplicate detection and offline sync — built for the busiest nights in town.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.05] px-2.5 py-1 text-[9px] text-zinc-300">
                <ShieldCheck className="size-3 text-emerald-400" />
                {isFa ? 'اعتبارسنجی امن' : 'Secure validation'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.05] px-2.5 py-1 text-[9px] text-zinc-300">
                <ScanLine className="size-3 text-rose-300" />
                {t('demoNote')}
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[.06]">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center justify-between gap-2 px-4 py-4 text-[9px] text-zinc-600 sm:flex-row sm:px-6 lg:px-8">
          <p>{isFa ? '© ۱۴۰۵ آریوتیک — نسخه نمایشی' : '© 2026 Aryotik — demo build'}</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3" />
              {t('secureEntry')}
            </span>
            <span>{t('demoHint')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
