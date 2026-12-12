'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  BadgeCheck,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe2,
  KeyRound,
  Laptop,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import {toast} from 'sonner';
import {Link, usePathname, useRouter} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {cities} from '@/data/catalog';
import {demoUser} from '@/data/account';
import {formatDate, formatNumber, pick, toEnglishDigits} from '@/lib/format';
import {useAuthStore, mapApiUser} from '@/lib/auth-store';
import {useFavoritesStore} from '@/lib/favorites-store';
import {accessToken, authApi} from '@/lib/api';
import type {AppLocale} from '@/i18n/routing';

interface ProfileForm {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  city: string;
}

function Toggle({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="cursor-pointer text-[11px] font-medium text-ink">{label}</label>
        <p className="mt-0.5 text-[9px] leading-5 text-muted">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition',
          checked ? 'border-rose-400/40 bg-rose-500' : 'border-line bg-surface-3',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-3.5 rounded-full bg-white transition-all',
            checked ? 'start-[18px]' : 'start-0.5',
          )}
        />
      </button>
    </div>
  );
}

export function AccountProfileClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Account');
  const isFa = locale === 'fa';
  const router = useRouter();
  const pathname = usePathname();
  const authUser = useAuthStore((state) => state.user);
  const signIn = useAuthStore((state) => state.signIn);
  const signOut = useAuthStore((state) => state.signOut);
  const clearFavorites = useFavoritesStore((state) => state.clear);

  const [form, setForm] = useState<ProfileForm>({
    firstName: authUser?.firstName ?? pick(demoUser.firstName, locale),
    lastName: authUser?.lastName ?? pick(demoUser.lastName, locale),
    mobile: authUser?.mobile ?? demoUser.mobile,
    email: authUser?.email ?? demoUser.email,
    city: authUser?.city ?? demoUser.city,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState({email: true, sms: true, marketing: false});
  const [avatar, setAvatar] = useState(demoUser.avatar);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({current: '', next: '', confirm: ''});
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    if (!authUser) return;
    setForm({
      firstName: authUser.firstName,
      lastName: authUser.lastName,
      mobile: authUser.mobile,
      email: authUser.email,
      city: authUser.city,
    });
  }, [authUser]);

  function update<K extends keyof ProfileForm>(key: K, value: string) {
    setForm((current) => ({...current, [key]: value}));
    setErrors((current) => ({...current, [key]: undefined}));
  }

  function validate() {
    const next: typeof errors = {};
    if (form.firstName.trim().length < 2) next.firstName = isFa ? 'نام را وارد کنید.' : 'Enter your first name.';
    if (form.lastName.trim().length < 2) next.lastName = isFa ? 'نام خانوادگی را وارد کنید.' : 'Enter your last name.';
    if (!/^09\d{9}$/.test(toEnglishDigits(form.mobile).replace(/\s/g, ''))) {
      next.mobile = isFa ? 'شماره موبایل معتبر ایران وارد کنید.' : 'Enter a valid Iranian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = isFa ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (accessToken()) {
        const apiUser = await authApi.updateMe({
          full_name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          email: form.email.trim(),
          city: form.city,
          preferred_lang: locale,
        });
        signIn(mapApiUser(apiUser));
      } else {
        signIn({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          mobile: toEnglishDigits(form.mobile).replace(/\s/g, ''),
          email: form.email.trim(),
          city: form.city,
        });
      }
      toast.success(t('saveSuccess'));
    } catch {
      toast.error(
        isFa
          ? 'ذخیره اطلاعات انجام نشد. دوباره تلاش کنید.'
          : 'Could not save your profile. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  function changeLanguage(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, {locale: nextLocale});
    toast.success(nextLocale === 'fa' ? 'زبان فارسی انتخاب شد.' : 'English selected.');
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (passwordForm.current.length < 8) {
      next.current = isFa ? 'رمز فعلی را وارد کنید.' : 'Enter your current password.';
    }
    if (passwordForm.next.length < 8) {
      next.next = isFa ? 'رمز تازه باید حداقل ۸ کاراکتر باشد.' : 'New password must be at least 8 characters.';
    }
    if (passwordForm.next !== passwordForm.confirm) {
      next.confirm = isFa ? 'تکرار رمز مطابقت ندارد.' : 'Passwords do not match.';
    }
    setPasswordErrors(next);
    if (Object.keys(next).length > 0) return;
    setPasswordSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    setPasswordSaving(false);
    setPasswordOpen(false);
    setPasswordForm({current: '', next: '', confirm: ''});
    toast.success(isFa ? 'رمز عبور به‌روزرسانی شد.' : 'Password updated.');
  }

  function signOutEverywhere() {
    signOut();
    toast.success(isFa ? 'از همه دستگاه‌ها خارج شدید.' : 'Signed out of all devices.');
    router.replace('/login');
  }

  function deleteAccount() {
    signOut();
    clearFavorites();
    setDeleteOpen(false);
    toast.success(isFa ? 'حساب نمایشی حذف شد.' : 'Demo account deleted.');
    router.replace('/');
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <UserRound className="size-3.5" />
            {t('navProfile')}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,3.2vw,2.3rem)] font-extrabold tracking-tight text-ink">
            {t('profileTitle')}
          </h1>
          <p className="mt-1.5 text-[11px] text-muted">{t('profileSubtitle')}</p>
        </div>
        <span className="flex items-center gap-1.5 self-start rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[9px] font-medium text-emerald-300 sm:self-auto">
          <ShieldCheck className="size-3" />
          {isFa ? 'حساب تأییدشده' : 'Verified account'}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="space-y-4">
          <form onSubmit={saveProfile} noValidate className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">{t('personalInfo')}</h2>
                <p className="mt-1 text-[9px] text-muted">{t('personalInfoSubtitle')}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-full border border-white/15">
                  <Image src={avatar} alt="" fill className="object-cover" sizes="56px" />
                </div>
                <div>
                  <label className="btn-base btn-outline cursor-pointer !h-8 !px-3 !text-[9px]">
                    <Camera className="size-3.5" />
                    {t('changeAvatar')}
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        if (file.size > 2 * 1024 * 1024) {
                          toast.error(isFa ? 'حجم تصویر باید کمتر از ۲ مگابایت باشد.' : 'Image must be under 2 MB.');
                          return;
                        }
                        setAvatar(URL.createObjectURL(file));
                        toast.success(isFa ? 'تصویر پیش‌نمایش تغییر کرد (نمایشی).' : 'Preview photo updated (demo).');
                      }}
                    />
                  </label>
                  <p className="mt-1 text-[8px] text-zinc-600">{t('avatarHelp')}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-first" className="label-base">{t('firstName')}</label>
                <input
                  id="profile-first"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(event) => update('firstName', event.target.value)}
                  className={cn('input-base', errors.firstName && 'input-error')}
                  aria-invalid={Boolean(errors.firstName)}
                />
                {errors.firstName && <p className="mt-1.5 text-[10px] text-rose-400">{errors.firstName}</p>}
              </div>
              <div>
                <label htmlFor="profile-last" className="label-base">{t('lastName')}</label>
                <input
                  id="profile-last"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(event) => update('lastName', event.target.value)}
                  className={cn('input-base', errors.lastName && 'input-error')}
                  aria-invalid={Boolean(errors.lastName)}
                />
                {errors.lastName && <p className="mt-1.5 text-[10px] text-rose-400">{errors.lastName}</p>}
              </div>
              <div>
                <label htmlFor="profile-mobile" className="label-base">
                  {isFa ? 'شماره موبایل' : 'Mobile number'}
                </label>
                <div className="relative">
                  <Smartphone className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                  <input
                    id="profile-mobile"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    value={form.mobile}
                    onChange={(event) => update('mobile', event.target.value)}
                    className={cn('input-base ps-9 text-start font-mono', errors.mobile && 'input-error')}
                    aria-invalid={Boolean(errors.mobile)}
                  />
                  <span className="absolute end-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full bg-emerald-400/10 px-1.5 py-0.5 text-[7px] font-medium text-emerald-300">
                    <BadgeCheck className="size-2.5" />
                    {isFa ? 'تأییدشده' : 'Verified'}
                  </span>
                </div>
                {errors.mobile && <p className="mt-1.5 text-[10px] text-rose-400">{errors.mobile}</p>}
              </div>
              <div>
                <label htmlFor="profile-email" className="label-base">{t('emailLabel')}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                  <input
                    id="profile-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    className={cn('input-base ps-9 text-start', errors.email && 'input-error')}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && <p className="mt-1.5 text-[10px] text-rose-400">{errors.email}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profile-city" className="label-base">{t('preferredCity')}</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                  <select
                    id="profile-city"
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

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
              <p className="hidden text-[8px] text-zinc-600 sm:block">
                {isFa ? 'آخرین به‌روزرسانی: امروز' : 'Last updated: today'}
              </p>
              <button type="submit" disabled={saving} className="btn-base btn-primary !h-9 !px-5 !text-[10px]">
                {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                {isFa ? 'ذخیره تغییرات' : 'Save changes'}
              </button>
            </div>
          </form>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">{t('preferences')}</h2>
            <p className="mt-1 text-[9px] text-muted">{t('preferencesSubtitle')}</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <span className="label-base">{t('preferredLanguage')}</span>
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2 p-1">
                  {([
                    ['fa', 'فارسی'],
                    ['en', 'English'],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => changeLanguage(value)}
                      className={cn(
                        'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-medium transition',
                        locale === value ? 'bg-white text-zinc-900' : 'text-muted hover:text-ink',
                      )}
                    >
                      {locale === value && <Check className="size-3" />}
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[8px] text-zinc-600">{t('savedNote')}</p>
              </div>
              <div>
                <span className="label-base">{t('preferredCity')}</span>
                <div className="relative">
                  <Globe2 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
                  <select
                    value={form.city}
                    onChange={(event) => update('city', event.target.value)}
                    className="input-base ps-9"
                    aria-label={t('preferredCity')}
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

            <div className="mt-3 divide-y divide-line-soft border-t border-line-soft">
              <Toggle
                id="pref-email"
                checked={prefs.email}
                onChange={(value) => setPrefs((current) => ({...current, email: value}))}
                label={t('emailUpdates')}
                description={isFa ? 'ایمیل‌های پیش‌فروش و تغییر زمان رویداد.' : 'Presale emails and event time changes.'}
              />
              <Toggle
                id="pref-sms"
                checked={prefs.sms}
                onChange={(value) => setPrefs((current) => ({...current, sms: value}))}
                label={t('smsUpdates')}
                description={isFa ? 'یک یادآوری کوتاه، ۲۴ ساعت قبل از اجرا.' : 'A short reminder 24 hours before the show.'}
              />
              <Toggle
                id="pref-marketing"
                checked={prefs.marketing}
                onChange={(value) => setPrefs((current) => ({...current, marketing: value}))}
                label={t('marketing')}
                description={isFa ? 'حداکثر دو ایمیل در ماه، بدون اسپم.' : 'At most two emails a month. No spam.'}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/[.12] via-surface to-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-amber-300">
                <Star className="size-3 fill-amber-300" />
                {demoUser.plan[locale]}
              </span>
              <Sparkles className="size-4 text-amber-300/60" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-ink">
              {formatNumber(authUser?.points ?? demoUser.points, locale)}
            </p>
            <p className="mt-0.5 text-[9px] text-muted">{t('points')}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/20">
              <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-amber-400 to-amber-300" />
            </div>
            <p className="mt-1.5 text-[8px] text-amber-200/50">
              {isFa ? '۳۶۰ امتیاز تا پاداش بعدی' : '360 points to your next reward'}
            </p>
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[8px] text-zinc-500">{t('currentPlan')}</p>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">{t('security')}</h2>
            <p className="mt-1 text-[9px] leading-5 text-muted">{t('securitySubtitle')}</p>
            <button
              type="button"
              onClick={() => setPasswordOpen(true)}
              className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2.5 text-[10px] font-medium text-ink transition hover:border-white/20"
            >
              <span className="flex items-center gap-2">
                <KeyRound className="size-3.5 text-rose-300" />
                {t('changePassword')}
              </span>
              {isFa ? <ChevronLeft className="size-3.5 text-zinc-600" /> : <ChevronRight className="size-3.5 text-zinc-600" />}
            </button>

            <div className="mt-3 rounded-xl border border-line bg-surface-2/40 p-3">
              <p className="text-[9px] font-semibold text-ink">{t('activeSessions')}</p>
              <div className="mt-2 space-y-2">
                {[
                  {icon: Laptop, name: isFa ? 'کروم · ویندوز' : 'Chrome · Windows', meta: isFa ? 'تهران · همین حالا' : 'Tehran · active now'},
                  {icon: MonitorSmartphone, name: isFa ? 'اپلیکیشن آریوتیک · آیفون' : 'Aryotik app · iPhone', meta: isFa ? 'آخرین ورود ۳ روز پیش' : 'Last seen 3 days ago'},
                ].map((session) => {
                  const Icon = session.icon;
                  return (
                    <div key={session.name} className="flex items-center gap-2 text-[8px]">
                      <Icon className="size-3 text-zinc-600" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[9px] text-zinc-300">{session.name}</p>
                        <p className="text-zinc-600">{session.meta}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={signOutEverywhere}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-2 py-1.5 text-[8px] font-medium text-muted transition hover:border-rose-400/20 hover:text-rose-300"
              >
                <LogOut className="size-3 rtl:-scale-x-100" />
                {t('signOutAll')}
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-rose-500/20 bg-rose-500/[.04] p-5">
            <h2 className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
              <AlertTriangle className="size-3.5" />
              {t('dangerZone')}
            </h2>
            <p className="mt-1.5 text-[8px] leading-5 text-muted">{t('dangerText')}</p>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 px-2.5 py-1.5 text-[8px] font-semibold text-rose-300 transition hover:bg-rose-500/10"
            >
              <Trash2 className="size-3" />
              {t('dangerZone')}
            </button>
          </section>
        </aside>
      </div>

      <Dialog.Root open={passwordOpen} onOpenChange={setPasswordOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="mk-portal fixed inset-x-3 top-1/2 z-[90] mx-auto w-auto max-w-sm -translate-y-1/2 rounded-2xl border border-white/10 bg-[#151519] p-5 shadow-float outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-sm font-bold text-ink">{t('changePassword')}</Dialog.Title>
                <Dialog.Description className="mt-1 text-[9px] text-muted">{t('securitySubtitle')}</Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" aria-label={isFa ? 'بستن' : 'Close'} className="icon-btn !size-8">
                  <X className="size-4" />
                </button>
              </Dialog.Close>
            </div>
            <form onSubmit={savePassword} className="mt-4 space-y-3" noValidate>
              {[
                {key: 'current' as const, label: isFa ? 'رمز فعلی' : 'Current password'},
                {key: 'next' as const, label: isFa ? 'رمز تازه' : 'New password'},
                {key: 'confirm' as const, label: isFa ? 'تکرار رمز تازه' : 'Confirm new password'},
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`password-${field.key}`} className="label-base">{field.label}</label>
                  <input
                    id={`password-${field.key}`}
                    type="password"
                    dir="ltr"
                    value={passwordForm[field.key]}
                    onChange={(event) => {
                      setPasswordForm((current) => ({...current, [field.key]: event.target.value}));
                      setPasswordErrors((current) => ({...current, [field.key]: ''}));
                    }}
                    className={cn('input-base text-start', passwordErrors[field.key] && 'input-error')}
                  />
                  {passwordErrors[field.key] && <p className="mt-1 text-[9px] text-rose-400">{passwordErrors[field.key]}</p>}
                </div>
              ))}
              <button type="submit" disabled={passwordSaving} className="btn-base btn-primary mt-1 w-full !h-9 !text-[10px]">
                {passwordSaving ? <Loader2 className="size-3.5 animate-spin" /> : <KeyRound className="size-3.5" />}
                {isFa ? 'به‌روزرسانی رمز' : 'Update password'}
              </button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={deleteOpen} onOpenChange={setDeleteOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="mk-portal fixed inset-x-3 top-1/2 z-[90] mx-auto w-auto max-w-sm -translate-y-1/2 rounded-2xl border border-rose-500/20 bg-[#151519] p-5 shadow-float outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
              <Trash2 className="size-4" />
            </span>
            <Dialog.Title className="mt-3 text-sm font-bold text-ink">{t('dangerZone')}</Dialog.Title>
            <Dialog.Description className="mt-1.5 text-[9px] leading-6 text-muted">{t('dangerText')}</Dialog.Description>
            <div className="mt-4 flex gap-2">
              <Dialog.Close asChild>
                <button type="button" className="btn-base btn-outline flex-1 !h-9 !text-[10px]">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={deleteAccount} className="btn-base flex-1 !h-9 bg-rose-600 !text-[10px] text-white hover:bg-rose-700">
                {isFa ? 'حذف قطعی' : 'Delete account'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
