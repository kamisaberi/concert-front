'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {
  CalendarDays,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock3,
  CloudOff,
  DoorOpen,
  Flashlight,
  FlipHorizontal2,
  Loader2,
  LogOut,
  MapPin,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRound,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {LogoMark} from '@/components/brand/logo';
import {LanguageSwitcher} from '@/components/site/language-switcher';
import {apiFetchAuthed, ApiError} from '@/lib/api';
import {cn} from '@/lib/cn';
import {
  formatDate,
  formatNumber,
  formatPercent,
  formatTime,
  pick,
  toEnglishDigits,
} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {LocalizedText} from '@/lib/types';

type ScanStatus = 'valid' | 'duplicate' | 'wrong' | 'invalid';

/** Showtime shape handed to the workstation by the scanner client. */
export interface ScannerShowtime {
  id: number;
  event: LocalizedText;
  venue: LocalizedText;
  gate: string;
  date: string;
  time: string;
  totalSold: number;
  checkedIn: number;
  capacity: number;
}

interface ScanEntry {
  code: string;
  time: string;
  status: ScanStatus;
  name: LocalizedText | null;
  tier: string | null;
  seat: string | null;
  previousScanTime?: string | null;
  queued?: boolean;
}

interface ScanResponse {
  scan_result: 'VALID' | 'ALREADY_SCANNED' | 'WRONG_SHOWTIME' | 'INVALID';
  ticket_code?: string | null;
  ticket_tier?: string | null;
  seat_label?: string | null;
  attendee_name?: string | null;
  previous_scan_time?: string | null;
  gate?: string | null;
  total_sold?: number;
  checked_in_count?: number;
}

// Posters are matched by event title because the scanner API returns titles, not slugs.
export function posterForEvent(event: LocalizedText) {
  const title = `${event.fa} ${event.en}`.toLowerCase();
  if (title.includes('ناصر') || title.includes('nasser') || title.includes('zeynali')) {
    return '/images/poster-naser.jpg';
  }
  if (title.includes('بنیامین') || title.includes('benyamin')) {
    return '/images/poster-benyamin.jpg';
  }
  return '/images/poster-show.jpg';
}

const demoSamples: {status: ScanStatus; code: string}[] = [
  {status: 'valid', code: 'ARY-5510-2284'},
  {status: 'duplicate', code: 'ARY-7712-0099'},
  {status: 'invalid', code: 'ARY-0000-1111'},
];

const statusLabelKey = {
  valid: 'validTitle',
  duplicate: 'duplicateTitle',
  wrong: 'warningTitle',
  invalid: 'invalidTitle',
} as const;

export function ScannerWorkstation({
  showtime,
  staffName,
  staffId,
  onEndShift,
  onChangePost,
}: {
  showtime: ScannerShowtime;
  staffName: LocalizedText;
  staffId: string;
  onEndShift: () => void;
  onChangePost: () => void;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Scanner');
  const isFa = locale === 'fa';

  const [scans, setScans] = useState<ScanEntry[]>([]);
  const [result, setResult] = useState<ScanEntry | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [cameraOn, setCameraOn] = useState(true);
  const [torch, setTorch] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [online, setOnline] = useState(true);
  const [validating, setValidating] = useState(false);
  const [checkedIn, setCheckedIn] = useState(showtime.checkedIn);
  const [totalSold, setTotalSold] = useState(showtime.totalSold);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [lastSync, setLastSync] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!result) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setResult(null);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [result]);

  function timeNow() {
    return new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  }

  /** Format a backend ISO timestamp (with `Z`) into the local clock used in the UI. */
  function isoTime(iso: string | null | undefined) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  }

  function playTone(status: ScanStatus) {
    if (!soundOn) return;
    try {
      const AudioContextClass =
        window.AudioContext ??
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const now = context.currentTime;
      const gain = context.createGain();
      gain.connect(context.destination);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      const oscillator = context.createOscillator();
      oscillator.type = status === 'invalid' ? 'sawtooth' : 'sine';
      oscillator.frequency.setValueAtTime(
        status === 'valid' ? 760 : status === 'invalid' ? 190 : 460,
        now,
      );
      if (status === 'valid') oscillator.frequency.setValueAtTime(1140, now + 0.09);
      if (status === 'duplicate' || status === 'wrong') {
        oscillator.frequency.setValueAtTime(380, now + 0.13);
      }
      oscillator.connect(gain);
      oscillator.start(now);
      oscillator.stop(now + 0.3);
      window.setTimeout(() => {
        void context.close().catch(() => undefined);
      }, 420);
    } catch {
      // Sound is a progressive enhancement; scan feedback always stays visual.
    }
  }

  async function validate(rawCode: string) {
    const value = toEnglishDigits(rawCode).trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    if (validating) return;

    setValidating(true);
    let response: ScanResponse;
    try {
      response = await apiFetchAuthed<ScanResponse>('/scanner/validate', {
        method: 'POST',
        body: value.includes('|')
          ? {showtime_id: showtime.id, qr_payload: value}
          : {showtime_id: showtime.id, ticket_code: value.toUpperCase().replace(/\s+/g, '')},
      });
    } catch (error) {
      setValidating(false);
      toast.error(t('invalidTitle'), {
        description: error instanceof ApiError ? error.message : t('invalidText'),
      });
      inputRef.current?.focus();
      return;
    }
    setValidating(false);

    const status: ScanStatus =
      response.scan_result === 'VALID'
        ? 'valid'
        : response.scan_result === 'ALREADY_SCANNED'
          ? 'duplicate'
          : response.scan_result === 'WRONG_SHOWTIME'
            ? 'wrong'
            : 'invalid';

    const code =
      response.ticket_code ??
      (value.includes('|') ? value : value.toUpperCase().replace(/\s+/g, ''));
    const timestamp = timeNow();
    const entry: ScanEntry = {
      code,
      time: timestamp,
      status,
      name: response.attendee_name
        ? {fa: response.attendee_name, en: response.attendee_name}
        : null,
      tier: response.ticket_tier ?? null,
      seat: response.seat_label ?? null,
      previousScanTime: response.previous_scan_time ?? null,
    };

    if (typeof response.checked_in_count === 'number') setCheckedIn(response.checked_in_count);
    if (typeof response.total_sold === 'number') setTotalSold(response.total_sold);

    if (status === 'valid') {
      toast.success(t('scanSuccess'));
    } else if (status === 'duplicate') {
      setDuplicateCount((value) => value + 1);
      toast.warning(t('duplicateTitle'), {description: t('duplicateText')});
    } else if (status === 'wrong') {
      toast.warning(t('warningTitle'), {description: t('warningText')});
    } else {
      toast.error(t('invalidTitle'), {description: t('invalidText')});
    }

    setScans((previous) => [entry, ...previous].slice(0, 40));
    setResult(entry);
    setManualCode('');
    setLastSync(timestamp);
    playTone(status);
  }

  function resetResult() {
    setResult(null);
    setManualCode('');
    window.setTimeout(() => inputRef.current?.focus(), 60);
  }

  function toggleConnection() {
    const next = !online;
    setOnline(next);
    if (next) {
      setLastSync(timeNow());
      toast.success(t('syncedBack'));
    } else {
      toast.info(t('offlineBanner'));
    }
  }

  const remaining = Math.max(0, totalSold - checkedIn);
  const occupancy = totalSold > 0 ? Math.round((checkedIn / totalSold) * 1000) / 10 : 0;
  const duplicateRate = Math.round((duplicateCount / Math.max(checkedIn, 1)) * 1000) / 10;

  const resultTitle =
    result?.status === 'valid'
      ? t('validTitle')
      : result?.status === 'duplicate'
        ? t('duplicateTitle')
        : result?.status === 'wrong'
          ? t('warningTitle')
          : t('invalidTitle');
  const resultText =
    result?.status === 'valid'
      ? t('validText')
      : result?.status === 'duplicate'
        ? t('duplicateText')
        : result?.status === 'wrong'
          ? t('warningText')
          : t('invalidText');

  const controlClass =
    'inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.03] px-2.5 text-[10px] font-medium text-muted transition hover:bg-white/[.06] hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 sm:px-3';

  return (
    <div className="scanner-shell relative min-h-screen overflow-x-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.08),transparent_48%)]" />
      <div className="pointer-events-none absolute top-1/3 -end-48 size-[520px] rounded-full bg-emerald-500/[.03] blur-3xl" />

      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#09090b]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1380px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              aria-label={isFa ? 'آریوتیک — صفحه اصلی' : 'Aryotik — Home'}
              className="shrink-0"
            >
              <LogoMark className="size-9 rounded-[0.7rem]" />
            </Link>
            <div className="hidden min-w-0 flex-col leading-none sm:flex">
              <span className="truncate font-display text-[13px] font-extrabold tracking-tight">
                {t('brand')}
              </span>
              <span className="mt-1 text-[8px] font-semibold tracking-[0.16em] text-muted-2 uppercase">
                {t('secureEntry')}
              </span>
            </div>
            <span className="mx-1 hidden h-7 w-px bg-white/[.08] md:block" />
            <div className="hidden min-w-0 flex-col leading-none md:flex">
              <span className="truncate text-[11px] font-semibold text-zinc-300">
                {pick(showtime.event, locale)}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-[9px] text-zinc-500">
                <Clock3 className="size-2.5" />
                {formatDate(showtime.date, locale, 'medium')} · {formatTime(showtime.time, locale)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleConnection}
              aria-pressed={online}
              aria-label={online ? t('online') : t('offline')}
              title={online ? t('online') : t('offline')}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold transition',
                online
                  ? 'border-emerald-400/25 bg-emerald-400/[.08] text-emerald-300 hover:bg-emerald-400/[.12]'
                  : 'border-amber-400/30 bg-amber-400/[.08] text-amber-300 hover:bg-amber-400/[.12]',
              )}
            >
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  online ? 'glow-dot bg-emerald-400' : 'animate-pulse bg-amber-400',
                )}
              />
              <span className="hidden sm:inline">{online ? t('online') : t('offline')}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundOn((value) => !value)}
              aria-pressed={soundOn}
              aria-label={soundOn ? t('soundOn') : t('soundOff')}
              title={soundOn ? t('soundOn') : t('soundOff')}
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[.03] text-muted transition hover:border-white/20 hover:text-ink"
            >
              {soundOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            </button>

            <LanguageSwitcher compact />

            <span className="mx-1 hidden h-7 w-px bg-white/[.08] lg:block" />

            <span className="hidden items-center gap-2 lg:flex">
              <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-amber-500 text-[9px] font-black text-white">
                {isFa ? 'ر' : 'R'}
              </span>
              <span className="hidden max-w-28 truncate text-[10px] font-medium text-zinc-400 xl:block">
                {pick(staffName, locale)}
              </span>
            </span>

            <button
              type="button"
              onClick={onEndShift}
              aria-label={t('logout')}
              title={t('logout')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-2.5 text-[10px] font-medium text-muted transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300 sm:px-3"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">{t('logout')}</span>
            </button>
          </div>
        </div>
      </header>

      {!online ? (
        <div
          role="status"
          className="border-b border-amber-400/20 bg-amber-400/[.07] text-amber-200"
        >
          <div className="mx-auto flex w-full max-w-[1380px] items-start gap-2 px-4 py-2.5 text-[10px] leading-5 sm:items-center sm:px-5 lg:px-7">
            <WifiOff className="mt-0.5 size-3.5 shrink-0 sm:mt-0" />
            <p>{t('offlineBanner')}</p>
            <button
              type="button"
              onClick={toggleConnection}
              className="ms-auto hidden shrink-0 rounded-md border border-amber-400/30 px-2 py-1 text-[9px] font-semibold text-amber-200 transition hover:bg-amber-400/10 sm:inline-flex"
            >
              {t('online')}
            </button>
          </div>
        </div>
      ) : null}

      <main className="relative z-10 mx-auto w-full max-w-[1380px] flex-1 px-3 py-4 sm:px-5 sm:py-6 lg:px-7 lg:py-7">
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[.08] bg-surface/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10">
              <Image
                src={posterForEvent(showtime.event)}
                alt=""
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="size-1.5 animate-pulse rounded-full bg-rose-400" />
                <span className="text-[8px] font-semibold tracking-[0.18em] text-rose-300 uppercase">
                  {t('scanTitle')}
                </span>
              </div>
              <p className="mt-0.5 truncate font-display text-sm font-bold text-ink sm:text-base">
                {pick(showtime.event, locale)}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[9px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-2.5 text-zinc-500" />
                  {formatDate(showtime.date, locale, 'medium')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-2.5 text-zinc-500" />
                  {formatTime(showtime.time, locale)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-2.5 text-zinc-500" />
                  {pick(showtime.venue, locale)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
            <span className="badge-base border border-white/10 bg-white/[.04] text-zinc-300">
              <QrCode className="size-3 text-zinc-500" />
              {t('gateLabel')}
              <span dir="ltr" className="font-mono">
                {showtime.gate}
              </span>
            </span>
            <span className="badge-base hidden border border-white/10 bg-white/[.04] text-zinc-400 sm:inline-flex">
              <UserRound className="size-3 text-zinc-500" />
              {pick(staffName, locale)}
            </span>
            <button
              type="button"
              onClick={onChangePost}
              className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 bg-white/[.03] px-2.5 text-[9px] font-semibold text-muted transition hover:border-white/20 hover:text-ink"
            >
              <DoorOpen className="size-3" />
              {t('changePost')}
            </button>
          </div>
        </div>

        <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
          <section className="overflow-hidden rounded-2xl border border-white/[.08] bg-surface/80">
            <div className="flex items-center justify-between gap-3 border-b border-white/[.07] px-3.5 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-rose-300">
                  <ScanLine className="size-4" />
                </span>
                <div>
                  <h1 className="font-display text-sm font-bold text-ink">{t('scanTitle')}</h1>
                  <p className="mt-0.5 text-[9px] text-muted-2">{t('scanSubtitle')}</p>
                </div>
              </div>
              <span className="badge-base hidden border border-amber-400/15 bg-amber-400/[.06] text-amber-200/75 sm:inline-flex">
                <Sparkles className="size-3" />
                {t('demoNote')}
              </span>
            </div>

            <div className="p-3 sm:p-4 lg:p-5">
              <div className="relative overflow-hidden rounded-2xl border border-white/[.08] bg-[#070a10]">
                <div className="pointer-events-none absolute inset-0 bg-dots opacity-25" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(225,29,72,.12),transparent_58%)]" />

                <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden p-6 sm:aspect-[16/10] sm:min-h-0">
                  {cameraOn ? (
                    <div className="relative flex size-44 items-center justify-center sm:size-52">
                      <span className="absolute inset-0 rounded-2xl border border-dashed border-white/10 bg-white/[.02]" />
                      <span className="scan-frame-corner start-0 top-0 rounded-ss-xl border-s-2 border-t-2" />
                      <span className="scan-frame-corner end-0 top-0 rounded-se-xl border-e-2 border-t-2" />
                      <span className="scan-frame-corner bottom-0 start-0 rounded-es-xl border-s-2 border-b-2" />
                      <span className="scan-frame-corner end-0 bottom-0 rounded-ee-xl border-e-2 border-b-2" />
                      <QrCode className="size-16 text-white/[.12] sm:size-20" strokeWidth={1} />
                      <div className="animate-scan-line absolute inset-x-4 h-px bg-gradient-to-r from-transparent via-rose-400 to-transparent shadow-[0_0_22px_3px_rgba(251,113,133,.35)]" />
                    </div>
                  ) : (
                    <div className="text-center">
                      <span className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 bg-white/[.03] text-zinc-500">
                        <CameraOff className="size-6" />
                      </span>
                      <p className="mt-3 text-xs font-medium text-zinc-400">{t('cameraOff')}</p>
                      <p className="mt-1 text-[9px] text-zinc-600">{t('cameraError')}</p>
                      <button
                        type="button"
                        onClick={() => setCameraOn(true)}
                        className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[.06] px-3 text-[10px] font-semibold text-zinc-200 transition hover:bg-white/[.1]"
                      >
                        <Camera className="size-3.5" />
                        {t('enableCamera')}
                      </button>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 text-[8px] font-semibold tracking-[0.12em] text-zinc-400 uppercase backdrop-blur-md">
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          cameraOn ? 'animate-pulse bg-rose-400' : 'bg-zinc-600',
                        )}
                      />
                      {cameraOn ? (isFa ? 'دوربین زنده' : 'Camera live') : t('cameraOff')}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-semibold backdrop-blur-md',
                        online
                          ? 'border-emerald-400/20 bg-emerald-400/[.08] text-emerald-300'
                          : 'border-amber-400/25 bg-amber-400/[.08] text-amber-300',
                      )}
                    >
                      {online ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
                      {online ? t('online') : t('offline')}
                    </span>
                  </div>

                  <p className="pointer-events-none absolute inset-x-6 bottom-3 text-center text-[9px] text-zinc-600">
                    {t('scanSubtitle')} · {t('demoNote')}
                  </p>

                  {result ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className={cn(
                        'absolute inset-0 z-20 flex animate-scale-in flex-col items-center justify-center px-4 py-5 text-center backdrop-blur-xl',
                        result.status === 'valid' && 'bg-[#04120d]/95',
                        result.status === 'duplicate' && 'bg-[#150f03]/95',
                        result.status === 'invalid' && 'bg-[#150607]/95',
                      )}
                    >
                      {result.status === 'valid' ? (
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(16,185,129,.16),transparent_60%)]" />
                      ) : result.status === 'duplicate' ? (
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,158,11,.14),transparent_60%)]" />
                      ) : (
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(244,63,94,.14),transparent_60%)]" />
                      )}

                      <div className="relative flex flex-col items-center">
                        <span
                          className={cn(
                            'grid size-14 place-items-center rounded-full border-2 sm:size-16',
                            result.status === 'valid' &&
                              'border-emerald-400/50 bg-emerald-400/10 text-emerald-300',
                            result.status === 'duplicate' &&
                              'border-amber-400/50 bg-amber-400/10 text-amber-300',
                            result.status === 'invalid' &&
                              'border-rose-400/50 bg-rose-400/10 text-rose-300',
                          )}
                        >
                          {result.status === 'valid' ? (
                            <CheckCircle2 className="size-7 sm:size-8" />
                          ) : result.status === 'duplicate' ? (
                            <TriangleAlert className="size-7 sm:size-8" />
                          ) : (
                            <XCircle className="size-7 sm:size-8" />
                          )}
                        </span>
                        <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                          {resultTitle}
                        </h2>
                        <p className="mt-1 text-[10px] text-zinc-400">{resultText}</p>

                        {result.name && result.tier && result.seat ? (
                          <div className="mt-3 w-full max-w-xs rounded-xl border border-white/10 bg-white/[.04] px-3 py-2.5 text-start">
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[8px] tracking-[0.14em] text-zinc-500 uppercase">
                                  {t('ticketFor')}
                                </p>
                                <p className="truncate text-xs font-semibold text-white">
                                  {pick(result.name, locale)}
                                </p>
                              </div>
                              <span className="badge-base shrink-0 border border-white/15 bg-white/[.06] text-zinc-300">
                                {result.tier}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/[.08] pt-2 text-[9px]">
                              <span dir="ltr" className="font-mono text-zinc-400">
                                {result.code}
                              </span>
                              <span className="text-zinc-500">
                                {t('seat')}{' '}
                                <span dir="ltr" className="font-mono text-zinc-300">
                                  {result.seat}
                                </span>
                              </span>
                            </div>
                          </div>
                        ) : null}

                        <button
                          type="button"
                          onClick={resetResult}
                          className={cn(
                            'btn-base relative mt-3 h-9 px-4 text-[11px]',
                            result.status === 'valid' &&
                              'bg-emerald-400 text-emerald-950 hover:bg-emerald-300',
                            result.status === 'duplicate' &&
                              'bg-amber-400 text-amber-950 hover:bg-amber-300',
                            result.status === 'invalid' &&
                              'bg-rose-500 text-white hover:bg-rose-400',
                          )}
                        >
                          <ScanLine className="size-3.5" />
                          {t('scanAgain')}
                        </button>
                        <p className="mt-2 text-[8px] text-zinc-600">
                          {t('scannedAt')}{' '}
                          <span dir="ltr" className="font-mono">
                            {formatTime(result.time, locale)}
                          </span>{' '}
                          · Esc
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setTorch((value) => !value)}
                  aria-pressed={torch}
                  disabled={!cameraOn}
                  title={t('torch')}
                  className={cn(
                    controlClass,
                    torch && 'border-amber-400/30 bg-amber-400/10 text-amber-300',
                  )}
                >
                  <Flashlight className="size-3.5" />
                  <span className="hidden sm:inline">{t('torch')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((value) => !value)}
                  aria-pressed={flipped}
                  disabled={!cameraOn}
                  title={t('flipCamera')}
                  className={cn(controlClass, flipped && 'border-sky-400/25 text-sky-300')}
                >
                  <FlipHorizontal2 className="size-3.5" />
                  <span className="hidden sm:inline">{t('flipCamera')}</span>
                </button>

                <div className="ms-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="hidden items-center gap-1.5 text-[9px] text-zinc-600 sm:inline-flex">
                    <Clock3 className="size-3" />
                    {t('lastSync')}{' '}
                    <span dir="ltr" className="font-mono text-zinc-500">
                      {formatTime(lastSync, locale)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCameraOn((value) => !value)}
                    aria-pressed={cameraOn}
                    className={cn(
                      controlClass,
                      cameraOn
                        ? 'border-white/10 text-zinc-300'
                        : 'border-rose-400/25 bg-rose-500/10 text-rose-300',
                    )}
                  >
                    {cameraOn ? <CameraOff className="size-3.5" /> : <Camera className="size-3.5" />}
                    {cameraOn ? t('cameraOff') : t('enableCamera')}
                  </button>
                </div>
              </div>

              <div className="mt-3 rounded-2xl border border-white/[.07] bg-black/20 p-3 sm:p-3.5">
                <label
                  htmlFor="manual-code"
                  className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-zinc-500 uppercase"
                >
                  <ShieldCheck className="size-3" />
                  {t('manualEntry')}
                </label>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    validate(manualCode);
                  }}
                  className="mt-2 flex flex-col gap-2 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <QrCode className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      ref={inputRef}
                      id="manual-code"
                      dir="ltr"
                      autoComplete="off"
                      spellCheck={false}
                      value={manualCode}
                      onChange={(event) => setManualCode(event.target.value.toUpperCase())}
                      placeholder={t('manualPlaceholder')}
                      className="input-base h-11 bg-[#0c0c11] ps-10 font-mono text-[11px] tracking-[0.12em] uppercase placeholder:tracking-normal"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-base btn-primary h-11 shrink-0 px-5 text-[11px]"
                  >
                    <ScanLine className="size-3.5" />
                    {t('validate')}
                  </button>
                </form>
                <p className="mt-2 text-[8px] text-zinc-600">{t('validFormat')}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 text-[8px] font-semibold tracking-[0.12em] text-zinc-600 uppercase">
                  <Sparkles className="size-3" />
                  {t('tryDemo')}
                </span>
                {demoSamples.map((sample) => {
                  const label =
                    sample.status === 'valid'
                      ? t('demoValid')
                      : sample.status === 'duplicate'
                        ? t('demoDuplicate')
                        : t('demoInvalid');
                  return (
                    <button
                      key={sample.code}
                      type="button"
                      onClick={() => validate(sample.code)}
                      title={sample.code}
                      className={cn(
                        'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[9px] font-medium transition',
                        sample.status === 'valid' &&
                          'border-emerald-400/20 bg-emerald-400/[.06] text-emerald-300/90 hover:bg-emerald-400/[.12]',
                        sample.status === 'duplicate' &&
                          'border-amber-400/20 bg-amber-400/[.06] text-amber-300/90 hover:bg-amber-400/[.12]',
                        sample.status === 'invalid' &&
                          'border-rose-400/20 bg-rose-400/[.06] text-rose-300/90 hover:bg-rose-400/[.12]',
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 xl:self-start">
            <section className="rounded-2xl border border-white/[.08] bg-surface/80 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[8px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">
                    {t('statsToday')}
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink">
                    {formatNumber(checkedIn, locale)}
                  </p>
                </div>
                <span className="badge-base border border-emerald-400/20 bg-emerald-400/[.07] text-emerald-300">
                  <span className="glow-dot size-1.5 rounded-full bg-emerald-400" />
                  {t('checkedIn')}
                </span>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-500"
                  style={{width: `${Math.min(100, occupancy)}%`}}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[8px] text-zinc-500">
                <span>{formatPercent(occupancy, locale)}</span>
                <span>
                  {formatNumber(showtime.capacity, locale)} {t('totalCapacity')}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-white/[.07] pt-4">
                <div className="rounded-lg bg-white/[.03] px-2 py-2">
                  <p className="text-[7px] tracking-[0.1em] text-zinc-500 uppercase">
                    {t('remaining')}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-zinc-200">
                    {formatNumber(remaining, locale)}
                  </p>
                </div>
                <div className="rounded-lg bg-white/[.03] px-2 py-2">
                  <p className="text-[7px] tracking-[0.1em] text-zinc-500 uppercase">
                    {t('totalCapacity')}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-zinc-200">
                    {formatNumber(showtime.capacity, locale)}
                  </p>
                </div>
                <div className="rounded-lg bg-white/[.03] px-2 py-2" title={String(duplicateCount)}>
                  <p className="text-[7px] tracking-[0.1em] text-zinc-500 uppercase">
                    {t('duplicatePct')}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-amber-300/90">
                    {formatPercent(duplicateRate, locale)}
                  </p>
                </div>
              </div>
            </section>

            <section className="flex min-h-0 flex-col rounded-2xl border border-white/[.08] bg-surface/80">
              <div className="flex items-center justify-between gap-3 border-b border-white/[.07] px-4 py-3">
                <div>
                  <h2 className="font-display text-xs font-bold text-ink">{t('recentScans')}</h2>
                  <p className="mt-0.5 text-[8px] text-zinc-500">{t('recentScansSubtitle')}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/[.06] px-2 py-0.5 text-[8px] font-semibold text-emerald-300">
                  <span className="size-1 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              <ul className="max-h-[380px] min-h-[260px] overflow-y-auto p-1.5 xl:max-h-[430px]">
                {scans.length === 0 ? (
                  <li className="flex min-h-[240px] flex-col items-center justify-center gap-2 px-6 text-center">
                    <span className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/[.03] text-zinc-600">
                      <ScanLine className="size-4" />
                    </span>
                    <p className="text-[10px] text-zinc-500">{t('noScans')}</p>
                  </li>
                ) : (
                  scans.map((scan, index) => (
                    <li
                      key={`${scan.code}-${scan.time}-${index}`}
                      className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-white/[.03]"
                    >
                      <span
                        title={t(statusLabelKey[scan.status])}
                        className={cn(
                          'grid size-7 shrink-0 place-items-center rounded-full border',
                          scan.status === 'valid' &&
                            'border-emerald-400/20 bg-emerald-400/[.07] text-emerald-300',
                          scan.status === 'duplicate' &&
                            'border-amber-400/20 bg-amber-400/[.07] text-amber-300',
                          scan.status === 'invalid' &&
                            'border-rose-400/20 bg-rose-400/[.07] text-rose-300',
                        )}
                      >
                        {scan.status === 'valid' ? (
                          <CheckCircle2 className="size-3.5" />
                        ) : scan.status === 'duplicate' ? (
                          <TriangleAlert className="size-3.5" />
                        ) : (
                          <XCircle className="size-3.5" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              'truncate text-[10px] font-semibold',
                              scan.status === 'invalid' ? 'text-rose-300/80' : 'text-zinc-200',
                            )}
                          >
                            {scan.name ? pick(scan.name, locale) : t('invalidTitle')}
                          </p>
                          <span className="flex shrink-0 items-center gap-1">
                            {scan.queued ? (
                              <CloudOff className="size-2.5 text-amber-400" />
                            ) : null}
                            <time dir="ltr" className="font-mono text-[8px] text-zinc-600">
                              {formatTime(scan.time, locale)}
                            </time>
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <span
                            dir="ltr"
                            className="truncate font-mono text-[8px] tracking-wide text-zinc-600"
                          >
                            {scan.code}
                          </span>
                          {scan.tier && scan.seat ? (
                            <span
                              dir="ltr"
                              className="shrink-0 font-mono text-[8px] text-zinc-600"
                            >
                              {scan.tier} · {scan.seat}
                            </span>
                          ) : (
                            <span className="shrink-0 text-[8px] text-rose-400/60">
                              {t('invalidTitle')}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[.06]">
        <div className="mx-auto flex w-full max-w-[1380px] flex-col items-center justify-between gap-2 px-3 py-3.5 text-[8px] text-zinc-600 sm:flex-row sm:px-5 lg:px-7">
          <p>
            {isFa ? '© ۱۴۰۵ آریوتیک — نسخه نمایشی' : '© 2026 Aryotik — demo build'} ·{' '}
            {t('demoNote')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="size-2.5" />
              {t('secureEntry')}
            </span>
            <span dir="ltr" className="font-mono text-zinc-700">
              {staffId}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
