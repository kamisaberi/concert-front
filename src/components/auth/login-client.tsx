'use client';

import {useEffect, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck, Smartphone} from 'lucide-react';
import {toast} from 'sonner';
import {Link, useRouter} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {toEnglishDigits, toPersianDigits} from '@/lib/format';
import {useAuthStore, mapApiUser} from '@/lib/auth-store';
import {authApi, writeTokens, ApiError, type AuthResult} from '@/lib/api';
import type {AppLocale} from '@/i18n/routing';
import {OtpInput} from './otp-input';

type Tab = 'sms' | 'email';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.86-.08-1.7-.22-2.48H12v4.7h6.46a5.5 5.5 0 0 1-2.39 3.6v3h3.86c2.26-2.08 3.57-5.15 3.57-8.82Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-3c-1.07.72-2.44 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.58 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
    </svg>
  );
}

export function LoginClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Auth');
  const router = useRouter();
  const signIn = useAuthStore((state) => state.signIn);
  const isFa = locale === 'fa';

  const [tab, setTab] = useState<Tab>('sms');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobile, setMobile] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setInterval(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  /** Resolve the post-login destination from a `?next=` return URL. */
  function returnTarget() {
    if (typeof window === 'undefined') return '/';
    const raw = (new URLSearchParams(window.location.search).get('next') ?? '').trim();
    if (!raw) return '/';
    // The localized router adds the locale prefix itself, so strip a leading one.
    const stripped = raw.replace(new RegExp(`^/${locale}(?=/|$)`), '');
    return stripped && stripped.startsWith('/') ? stripped : '/';
  }

  function completeAuth(result: AuthResult) {
    writeTokens({
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    });
    signIn(mapApiUser(result.user));
    toast.success(t('loginSuccess'));
    router.push(returnTarget());
  }

  function completeDemoLogin() {
    signIn({
      firstName: isFa ? 'سارا' : 'Sara',
      lastName: isFa ? 'احمدی' : 'Ahmadi',
      mobile: '09121234567',
      email: 'sara.ahmadi@example.com',
      city: 'tehran',
    });
    toast.success(t('loginSuccess'));
    router.push(returnTarget());
  }

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    const normalized = toEnglishDigits(mobile).replace(/\s/g, '');
    if (!/^09\d{9}$/.test(normalized)) {
      setMobileError(t('invalidMobile'));
      return;
    }
    setMobileError('');
    setSending(true);
    try {
      const result = await authApi.requestOtp(normalized);
      setMobile(normalized);
      setOtp('');
      setOtpError('');
      setStep('otp');
      setResendIn(30);
      const hint = result.otp_hint || '1234';
      toast.success(
        isFa
          ? `کد ورود پیامک شد. کد پیش‌نمایش: ${toPersianDigits(hint)}`
          : `Code sent. Preview code: ${hint}`,
      );
    } catch (error) {
      setMobileError(
        error instanceof ApiError
          ? error.message
          : isFa
            ? 'ارسال کد ناموفق بود.'
            : 'Could not send the code.',
      );
    } finally {
      setSending(false);
    }
  }

  async function verifyOtp(event?: React.FormEvent) {
    event?.preventDefault();
    if (otp.length !== 4) {
      setOtpError(isFa ? 'کد ۴ رقمی را کامل وارد کنید.' : 'Enter all 4 digits.');
      return;
    }
    setOtpError('');
    setVerifying(true);
    try {
      const result = await authApi.verifyOtp(mobile, otp, locale);
      completeAuth(result);
    } catch (error) {
      setOtpError(error instanceof ApiError ? error.message : t('invalidOtp'));
    } finally {
      setVerifying(false);
    }
  }

  async function loginWithEmail(event: React.FormEvent) {
    event.preventDefault();
    let invalid = false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(t('emailSubtitle'));
      invalid = true;
    } else {
      setEmailError('');
    }
    if (!password) {
      setPasswordError(t('passwordPlaceholder'));
      invalid = true;
    } else {
      setPasswordError('');
    }
    if (invalid) return;

    setEmailLoading(true);
    try {
      const result = await authApi.loginEmail(email.trim(), password);
      completeAuth(result);
    } catch (error) {
      setPasswordError(
        error instanceof ApiError
          ? error.message
          : isFa
            ? 'ورود ناموفق بود.'
            : 'Sign-in failed.',
      );
    } finally {
      setEmailLoading(false);
    }
  }

  function switchTab(next: Tab) {
    setTab(next);
    setMobileError('');
    setOtpError('');
    setEmailError('');
    setPasswordError('');
  }

  function tryLoginWithGoogle() {
    toast.message(isFa ? 'ورود نمایشی با گوگل' : 'Demo Google sign-in');
    completeDemoLogin();
  }

  return (
    <div>
      <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-muted">
        <ShieldCheck className="size-3 text-emerald-400" />
        {isFa ? 'ورود امن و سریع' : 'Secure, quick access'}
      </div>
      <h1 className="mt-4 font-display text-[clamp(1.9rem,4vw,2.7rem)] font-extrabold leading-tight tracking-tight text-ink">
        {t('loginTitle')}
      </h1>
      <p className="mt-2.5 text-[12px] leading-6 text-muted">{t('loginSubtitle')}</p>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1">
        {(
          [
            {key: 'sms' as const, label: t('smsTab'), icon: Smartphone},
            {key: 'email' as const, label: t('emailTab'), icon: Mail},
          ]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => switchTab(item.key)}
              className={cn(
                'flex h-10 items-center justify-center gap-2 rounded-lg text-[11px] font-semibold transition',
                tab === item.key
                  ? 'bg-rose-500 text-white shadow-[0_8px_20px_-10px_rgba(225,29,72,.9)]'
                  : 'text-muted hover:text-ink',
              )}
              aria-pressed={tab === item.key}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'sms' ? (
        <div className="mt-6">
          {step === 'mobile' ? (
            <form onSubmit={sendCode} noValidate>
              <div className="flex items-center gap-2 text-ink">
                <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
                  <Smartphone className="size-4" />
                </span>
                <h2 className="text-sm font-bold">{t('mobileTitle')}</h2>
              </div>
              <p className="mt-2 text-[11px] leading-6 text-muted">{t('mobileSubtitle')}</p>

              <div className="mt-5">
                <label htmlFor="login-mobile" className="label-base">{t('mobile')}</label>
                <div dir="ltr" className="relative">
                  <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted-2">
                    +98
                  </span>
                  <input
                    id="login-mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="912 345 6789"
                    value={mobile}
                    onChange={(event) => {
                      setMobile(event.target.value);
                      setMobileError('');
                    }}
                    className={cn('input-base ps-12 font-mono tracking-wide', mobileError && 'input-error')}
                    aria-invalid={Boolean(mobileError)}
                    aria-describedby={mobileError ? 'login-mobile-error' : undefined}
                  />
                </div>
                {mobileError && (
                  <p id="login-mobile-error" role="alert" className="mt-1.5 text-[10px] text-rose-400">
                    {mobileError}
                  </p>
                )}
                <p className="mt-2 text-[9px] text-zinc-600">{t('secure')}</p>
              </div>

              <button type="submit" disabled={sending} className="btn-base btn-primary mt-5 w-full !py-3">
                {sending ? <Loader2 className="size-4 animate-spin" /> : <Smartphone className="size-4" />}
                {sending ? t('sending') : t('sendCode')}
              </button>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[.06] p-3">
                <span className="mt-0.5 font-mono text-[9px] font-bold text-amber-300">DEMO</span>
                <p className="text-[9px] leading-5 text-amber-200/70">
                  {isFa
                    ? 'دمو: شماره ۰۹۱۲۱۲۳۴۵۶۷ و کد ۱۲۳۴ قابل استفاده است.'
                    : 'Demo: use 09121234567 and code 1234.'}
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={verifyOtp} noValidate>
              <button
                type="button"
                onClick={() => {
                  setStep('mobile');
                  setOtp('');
                  setOtpError('');
                }}
                className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted transition hover:text-ink"
              >
                {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
                {t('changeNumber')}
              </button>

              <div className="mt-4 flex items-center gap-2 text-ink">
                <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
                  <Smartphone className="size-4" />
                </span>
                <h2 className="text-sm font-bold">{t('otpTitle')}</h2>
              </div>
              <p className="mt-2 text-[11px] leading-6 text-muted">
                {t('otpSubtitle', {
                  mobile: isFa ? toPersianDigits(mobile || '09121234567') : mobile || '09121234567',
                })}
              </p>

              <div className="mt-5">
                <span className="label-base">{t('otp')}</span>
                <OtpInput
                  value={otp}
                  onChange={(value) => {
                    setOtp(value);
                    setOtpError('');
                  }}
                  error={otpError}
                  disabled={verifying}
                  label={t('otp')}
                />
                <p className="mt-3 text-center text-[9px] text-zinc-600">{t('demoHint')}</p>
              </div>

              <button type="submit" disabled={verifying} className="btn-base btn-primary mt-5 w-full !py-3">
                {verifying ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
                {verifying ? t('verifying') : t('verify')}
              </button>

              <div className="mt-4 text-center">
                {resendIn > 0 ? (
                  <p className="text-[10px] text-muted-2">
                    {t('resendIn', {seconds: isFa ? toPersianDigits(resendIn) : resendIn})}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOtp('');
                      setOtpError('');
                      setResendIn(30);
                      toast.success(isFa ? 'کد تازه پیامک شد.' : 'A fresh code was sent.');
                    }}
                    className="text-[10px] font-semibold text-rose-300 hover:text-rose-200"
                  >
                    {t('resend')}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      ) : (
        <form onSubmit={loginWithEmail} className="mt-6" noValidate>
          <div className="flex items-center gap-2 text-ink">
            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
              <Mail className="size-4" />
            </span>
            <h2 className="text-sm font-bold">{t('emailTitle')}</h2>
          </div>
          <p className="mt-2 text-[11px] leading-6 text-muted">{t('emailSubtitle')}</p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className="label-base">{t('email')}</label>
              <input
                id="login-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError('');
                }}
                className={cn('input-base text-start', emailError && 'input-error')}
                aria-invalid={Boolean(emailError)}
              />
              {emailError && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{emailError}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="login-password" className="label-base">{t('password')}</label>
                <button
                  type="button"
                  onClick={() => {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                      setEmailError(t('emailSubtitle'));
                      return;
                    }
                    toast.success(isFa ? 'لینک بازیابی ارسال شد (نمایشی).' : 'Recovery link sent (demo).');
                  }}
                  className="text-[9px] text-muted transition hover:text-rose-300"
                >
                  {t('forgot')}
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  placeholder={t('passwordPlaceholder')}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setPasswordError('');
                  }}
                  className={cn('input-base pe-10 text-start', passwordError && 'input-error')}
                  aria-invalid={Boolean(passwordError)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                  className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-2 transition hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {passwordError && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{passwordError}</p>}
            </div>
          </div>

          <button type="submit" disabled={emailLoading} className="btn-base btn-primary mt-5 w-full !py-3">
            {emailLoading ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
            {t('loginBtn')}
          </button>
          <p className="mt-2.5 text-center text-[8px] text-zinc-600">{t('demoNote')}</p>
        </form>
      )}

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[9px] uppercase tracking-[0.14em] text-zinc-600">{t('or')}</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={tryLoginWithGoogle}
        className="btn-base btn-outline w-full !py-2.5"
      >
        <GoogleIcon />
        {t('google')}
      </button>

      <p className="mt-5 text-center text-[10px] text-muted">
        {t('noAccount')}{' '}
        <Link href="/register" className="font-semibold text-rose-300 hover:text-rose-200">
          {t('createAccount')}
        </Link>
      </p>

      <p className="mt-4 text-center text-[8px] leading-5 text-zinc-600">
        {t('terms')}{' '}
        <Link href="/terms" className="underline decoration-zinc-700 underline-offset-2 hover:text-zinc-400">
          {t('termsLink')}
        </Link>{' '}
        {t('and')}{' '}
        <Link href="/privacy" className="underline decoration-zinc-700 underline-offset-2 hover:text-zinc-400">
          {t('privacyLink')}
        </Link>
      </p>
    </div>
  );
}
