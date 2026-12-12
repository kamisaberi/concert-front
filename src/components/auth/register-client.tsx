'use client';

import {useMemo, useState, type FormEvent} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link, useRouter} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {cities} from '@/data/catalog';
import {pick, toEnglishDigits, toPersianDigits} from '@/lib/format';
import {useAuthStore, mapApiUser} from '@/lib/auth-store';
import {authApi, writeTokens, ApiError} from '@/lib/api';
import type {AppLocale} from '@/i18n/routing';
import {OtpInput} from './otp-input';

interface FormState {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  password: string;
  city: string;
  agree: boolean;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const DEMO_OTP = '1234';

export function RegisterClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Auth');
  const account = useTranslations('Account');
  const router = useRouter();
  const signIn = useAuthStore((state) => state.signIn);
  const isFa = locale === 'fa';

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [form, setForm] = useState<FormState>({
    firstName: '',
    lastName: '',
    mobile: '',
    email: '',
    password: '',
    city: 'tehran',
    agree: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [formError, setFormError] = useState('');

  const strength = useMemo(() => {
    const value = form.password;
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;
    return score;
  }, [form.password]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({...current, [key]: value}));
    setErrors((current) => ({...current, [key]: undefined}));
    setFormError('');
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (form.firstName.trim().length < 2) next.firstName = isFa ? 'نام را وارد کنید.' : 'Enter your first name.';
    if (form.lastName.trim().length < 2) next.lastName = isFa ? 'نام خانوادگی را وارد کنید.' : 'Enter your last name.';
    if (!/^09\d{9}$/.test(toEnglishDigits(form.mobile).replace(/\s/g, ''))) next.mobile = t('invalidMobile');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t('emailSubtitle');
    if (form.password.length < 8) next.password = t('passwordPlaceholder');
    if (!form.agree) next.agree = isFa ? 'پذیرش قوانین الزامی است.' : 'Please accept the terms.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function continueToOtp(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setSending(true);
    setFormError('');
    try {
      const result = await authApi.registerEmail({
        full_name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        password: form.password,
        preferred_lang: locale,
        phone_number: toEnglishDigits(form.mobile).replace(/\s/g, ''),
      });
      writeTokens({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      signIn(mapApiUser(result.user));
      toast.success(isFa ? 'حساب شما ساخته شد. خوش آمدید!' : 'Your account is ready. Welcome!');
      router.replace('/account');
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : isFa
            ? 'ساخت حساب ناموفق بود.'
            : 'Could not create the account.',
      );
    } finally {
      setSending(false);
    }
  }

  async function verifyOtp(event: FormEvent) {
    event.preventDefault();
    if (otp.length !== 4) {
      setOtpError(isFa ? 'کد ۴ رقمی را کامل وارد کنید.' : 'Enter all 4 digits.');
      return;
    }
    if (otp !== DEMO_OTP) {
      setOtpError(t('invalidOtp'));
      return;
    }
    setOtpError('');
    setVerifying(true);
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    setVerifying(false);
    signIn({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      mobile: toEnglishDigits(form.mobile).replace(/\s/g, ''),
      email: form.email.trim(),
      city: form.city,
    });
    toast.success(isFa ? 'حساب شما ساخته شد. خوش آمدید!' : 'Your account is ready. Welcome!');
    router.replace('/account');
  }

  return (
    <div>
      <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-muted">
        <Sparkles className="size-3 text-rose-300" />
        {isFa ? 'عضویت رایگان' : 'Free to join'}
      </div>
      <h1 className="mt-4 font-display text-[clamp(1.9rem,4vw,2.7rem)] font-extrabold leading-tight tracking-tight text-ink">
        {isFa ? 'حساب خود را بسازید' : 'Create your account'}
      </h1>
      <p className="mt-2.5 text-[12px] leading-6 text-muted">
        {isFa
          ? 'بلیت‌ها، علاقه‌مندی‌ها و یادآوری‌ها را یک‌جا نگه دارید. در کمتر از یک دقیقه.'
          : 'Keep tickets, favorites and reminders in one place. It takes under a minute.'}
      </p>

      <div className="mt-5 flex items-center gap-2">
        {[
          {key: 'details', label: isFa ? 'اطلاعات' : 'Details'},
          {key: 'otp', label: isFa ? 'تأیید موبایل' : 'Verify mobile'},
        ].map((item, index) => {
          const active = step === item.key;
          const done = item.key === 'details' && step === 'otp';
          return (
            <div key={item.key} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold',
                  active
                    ? 'border-rose-400/50 bg-rose-500 text-white'
                    : done
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-line bg-surface text-muted-2',
                )}
              >
                {done ? <CheckCircle2 className="size-3.5" /> : index + 1}
              </span>
              <span className={cn('text-[10px] font-medium', active ? 'text-ink' : 'text-muted-2')}>
                {item.label}
              </span>
              {index === 0 && <span className="h-px flex-1 bg-line" />}
            </div>
          );
        })}
      </div>

      {step === 'details' ? (
        <form onSubmit={continueToOtp} className="mt-5" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="register-first" className="label-base">{account('firstName')}</label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                <input
                  id="register-first"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(event) => update('firstName', event.target.value)}
                  className={cn('input-base ps-9', errors.firstName && 'input-error')}
                  aria-invalid={Boolean(errors.firstName)}
                />
              </div>
              {errors.firstName && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.firstName}</p>}
            </div>
            <div>
              <label htmlFor="register-last" className="label-base">{account('lastName')}</label>
              <input
                id="register-last"
                autoComplete="family-name"
                value={form.lastName}
                onChange={(event) => update('lastName', event.target.value)}
                className={cn('input-base', errors.lastName && 'input-error')}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.lastName}</p>}
            </div>
          </div>

          <div className="mt-3">
            <label htmlFor="register-mobile" className="label-base">{t('mobile')}</label>
            <div className="relative">
              <Smartphone className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
              <input
                id="register-mobile"
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="09xxxxxxxxx"
                value={form.mobile}
                onChange={(event) => update('mobile', event.target.value)}
                className={cn('input-base ps-9 text-start font-mono', errors.mobile && 'input-error')}
                aria-invalid={Boolean(errors.mobile)}
              />
            </div>
            {errors.mobile && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.mobile}</p>}
          </div>

          <div className="mt-3">
            <label htmlFor="register-email" className="label-base">{t('email')}</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
              <input
                id="register-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                className={cn('input-base ps-9 text-start', errors.email && 'input-error')}
                aria-invalid={Boolean(errors.email)}
              />
            </div>
            {errors.email && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.email}</p>}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_150px]">
            <div>
              <label htmlFor="register-password" className="label-base">{t('password')}</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  placeholder={t('passwordPlaceholder')}
                  value={form.password}
                  onChange={(event) => update('password', event.target.value)}
                  className={cn('input-base ps-9 pe-10 text-start', errors.password && 'input-error')}
                  aria-invalid={Boolean(errors.password)}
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
              {errors.password ? (
                <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.password}</p>
              ) : form.password ? (
                <div className="mt-2 flex items-center gap-1.5">
                  {[0, 1, 2].map((index) => (
                    <span
                      key={index}
                      className={cn(
                        'h-1 flex-1 rounded-full transition',
                        index < strength
                          ? strength === 1
                            ? 'bg-rose-400'
                            : strength === 2
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          : 'bg-line',
                      )}
                    />
                  ))}
                  <span className="ms-1 text-[8px] text-muted-2">
                    {strength <= 1
                      ? isFa ? 'ضعیف' : 'Weak'
                      : strength === 2
                        ? isFa ? 'خوب' : 'Good'
                        : isFa ? 'قوی' : 'Strong'}
                  </span>
                </div>
              ) : null}
            </div>
            <div>
              <label htmlFor="register-city" className="label-base">{account('preferredCity')}</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                <select
                  id="register-city"
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  className="input-base ps-9"
                >
                  {cities.map((city) => (
                    <option key={city.key} value={city.key}>
                      {pick(city.name, locale)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(event) => update('agree', event.target.checked)}
              className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-surface-2 accent-rose-500"
              aria-invalid={Boolean(errors.agree)}
            />
            <span className="text-[9px] leading-5 text-muted">
              {isFa ? 'با ساخت حساب،' : 'By creating an account, I agree to the'}{' '}
              <Link href="/terms" className="text-rose-300 underline decoration-rose-400/30 underline-offset-2">
                {isFa ? 'قوانین' : 'terms'}
              </Link>{' '}
              {isFa ? 'و' : 'and'}{' '}
              <Link href="/privacy" className="text-rose-300 underline decoration-rose-400/30 underline-offset-2">
                {isFa ? 'حریم خصوصی' : 'privacy policy'}
              </Link>{' '}
              {isFa ? 'آریوتیک موافقم.' : 'of Aryotik.'}
            </span>
          </label>
          {errors.agree && <p role="alert" className="mt-1.5 text-[10px] text-rose-400">{errors.agree}</p>}

          <button type="submit" disabled={sending} className="btn-base btn-primary mt-5 w-full !py-3">
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Smartphone className="size-4" />}
            {sending ? t('sending') : isFa ? 'ادامه و تأیید موبایل' : 'Continue to verify mobile'}
          </button>
          {formError && (
            <p role="alert" className="mt-2 text-center text-[10px] text-rose-400">{formError}</p>
          )}
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[8px] text-zinc-600">
            <ShieldCheck className="size-3 text-emerald-400/70" />
            {t('secure')}
          </p>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="mt-6" noValidate>
          <button
            type="button"
            onClick={() => {
              setStep('details');
              setOtp('');
              setOtpError('');
            }}
            className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted transition hover:text-ink"
          >
            {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
            {isFa ? 'ویرایش اطلاعات' : 'Edit details'}
          </button>

          <div className="mt-4 flex items-center gap-2 text-ink">
            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
              <Smartphone className="size-4" />
            </span>
            <h2 className="text-sm font-bold">{t('otpTitle')}</h2>
          </div>
          <p className="mt-2 text-[11px] leading-6 text-muted">
            {t('otpSubtitle', {
              mobile: isFa ? toPersianDigits(form.mobile) : form.mobile,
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

          <div className="mt-4 rounded-xl border border-line bg-surface p-3">
            <p className="text-[9px] text-muted-2">{isFa ? 'حساب برای' : 'Account for'}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-ink">
              {form.firstName} {form.lastName}
            </p>
            <p className="mt-0.5 font-mono text-[9px] text-muted" dir="ltr">{form.email}</p>
          </div>

          <button type="submit" disabled={verifying} className="btn-base btn-primary mt-4 w-full !py-3">
            {verifying ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {verifying ? t('verifying') : isFa ? 'ساخت حساب' : 'Create account'}
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-[10px] text-muted">
        {isFa ? 'حساب دارید؟' : 'Already have an account?'}{' '}
        <Link href="/login" className="font-semibold text-rose-300 hover:text-rose-200">
          {t('loginBtn')}
        </Link>
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          {icon: Smartphone, label: isFa ? 'بلیت موبایل' : 'Mobile tickets'},
          {icon: ShieldCheck, label: isFa ? 'پرداخت امن' : 'Secure payment'},
          {icon: Sparkles, label: isFa ? 'امتیاز جایزه' : 'Reward points'},
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-surface px-2 py-3 text-center">
              <Icon className="size-3.5 text-rose-300/80" />
              <span className="text-[8px] text-muted-2">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
