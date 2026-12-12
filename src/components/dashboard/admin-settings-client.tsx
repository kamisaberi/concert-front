'use client';

import {useEffect, useState} from 'react';
import {
  AlertTriangle,
  Check,
  CreditCard,
  Lock,
  MessageSquare,
  Percent,
  RotateCcw,
  Save,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

interface Settings {
  psp: string;
  terminalId: string;
  callbackUrl: string;
  sandbox: boolean;
  lockDuration: string;
  serviceFee: string;
  maxTickets: string;
  smsOtp: string;
  smsTicket: string;
  smsReminder: string;
  twoFactor: boolean;
  ipAllowlist: string;
  auditLog: string;
}

const defaults: Settings = {
  psp: 'mellat',
  terminalId: 'ARY-SHK-884012',
  callbackUrl: 'https://aryotik.com/checkout/result',
  sandbox: true,
  lockDuration: '10',
  serviceFee: '3',
  maxTickets: '8',
  smsOtp: 'کد ورود شما به آریوتیک: {code}\nاعتبار: ۲ دقیقه',
  smsTicket: 'بلیت شما برای {event} صادر شد.\nکد ورود: {code}',
  smsReminder: 'یادآوری: {event} امشب ساعت {time} آغاز می‌شود. درب‌ها ۳۰ دقیقه قبل باز می‌شوند.',
  twoFactor: true,
  ipAllowlist: '185.55.44.0/24\n91.99.10.12',
  auditLog: '90',
};

const tabs = [
  {key: 'payments', label: 'paymentsSection', icon: CreditCard},
  {key: 'ticketing', label: 'ticketingSection', icon: Ticket},
  {key: 'sms', label: 'smsSection', icon: MessageSquare},
  {key: 'security', label: 'securitySection', icon: ShieldCheck},
] as const;

type TabKey = (typeof tabs)[number]['key'];

export function AdminSettingsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';
  const [tab, setTab] = useState<TabKey>('payments');
  const [settings, setSettings] = useState<Settings>(defaults);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem('aryotik-platform-settings');
    if (!raw) return;
    try {
      setSettings({...defaults, ...(JSON.parse(raw) as Partial<Settings>)});
    } catch {
      // ignore malformed demo settings
    }
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({...current, [key]: value}));
    setSaved(false);
  }

  function save() {
    window.localStorage.setItem('aryotik-platform-settings', JSON.stringify(settings));
    setSaved(true);
    toast.success(t('settingsSaved'), {description: t('settingsSavedText')});
  }

  function reset() {
    setSettings(defaults);
    window.localStorage.removeItem('aryotik-platform-settings');
    setSaved(false);
    toast.success(isFa ? 'تنظیمات نمایشی بازنشانی شد.' : 'Demo settings reset.');
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[190px_minmax(0,1fr)]">
      <aside className="h-fit rounded-xl border border-line bg-surface p-1.5">
        <nav className="grid grid-cols-2 gap-1 sm:grid-cols-4 xl:grid-cols-1" aria-label={t('settingsTitle')}>
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-2 text-[9px] font-medium transition',
                  tab === item.key ? 'bg-rose-500/10 text-rose-600' : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
                aria-current={tab === item.key ? 'page' : undefined}
              >
                <Icon className={cn('size-3.5', tab === item.key ? 'text-rose-500' : 'text-muted-2')} />
                {t(item.label)}
              </button>
            );
          })}
        </nav>
        <div className="mt-1.5 hidden rounded-lg border border-line bg-surface-2/50 p-2.5 xl:block">
          <p className="text-[8px] font-semibold text-ink">{isFa ? 'نسخه نمایشی' : 'Demo build'}</p>
          <p className="mt-1 text-[7px] leading-4 text-muted-2">
            {isFa ? 'تغییرات محلی ذخیره می‌شوند و روی سرور اعمال نمی‌شوند.' : 'Changes persist locally only and do not touch a server.'}
          </p>
        </div>
      </aside>

      <div className="min-w-0 space-y-4">
        {tab === 'payments' && (
          <section className="rounded-xl border border-line bg-surface">
            <div className="border-b border-line p-4">
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <CreditCard className="size-3.5 text-rose-500" />
                {t('paymentsSection')}
              </h2>
              <p className="mt-0.5 text-[8px] text-muted-2">{t('paymentsText')}</p>
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <label className="block">
                <span className="admin-label">{t('pspProvider')}</span>
                <select value={settings.psp} onChange={(event) => update('psp', event.target.value)} className="admin-input w-full">
                  <option value="mellat">{isFa ? 'شاپرک — بانک ملت' : 'Shaparak — Mellat'}</option>
                  <option value="saman">{isFa ? 'شاپرک — بانک سامان' : 'Shaparak — Saman'}</option>
                  <option value="pasargad">{isFa ? 'شاپرک — بانک پاسارگاد' : 'Shaparak — Pasargad'}</option>
                  <option value="zarinpal">{isFa ? 'زرین‌پال (آزمایشی)' : 'Zarinpal (sandbox)'}</option>
                </select>
              </label>
              <label className="block">
                <span className="admin-label">{t('terminalId')}</span>
                <input value={settings.terminalId} onChange={(event) => update('terminalId', event.target.value)} dir="ltr" className="admin-input w-full font-mono !text-[10px]" />
              </label>
              <label className="block sm:col-span-2">
                <span className="admin-label">{t('callbackUrl')}</span>
                <input value={settings.callbackUrl} onChange={(event) => update('callbackUrl', event.target.value)} dir="ltr" className="admin-input w-full font-mono !text-[10px]" />
              </label>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-2/40 p-3">
                  <div>
                    <p className="text-[10px] font-semibold text-ink">{t('sandboxMode')}</p>
                    <p className="mt-0.5 text-[8px] text-muted-2">{t('sandboxHint')}</p>
                  </div>
                  <Switch checked={settings.sandbox} onChange={(value) => update('sandbox', value)} label={t('sandboxMode')} />
                </div>
              </div>
              <div className="sm:col-span-2 rounded-lg border border-sky-500/20 bg-sky-500/[.05] p-3 text-[8px] leading-4 text-muted">
                {isFa
                  ? 'کلیدهای API هرگز در مرورگر ذخیره نمی‌شوند. این صفحه فقط پیکربندی نمایشی درگاه را نشان می‌دهد.'
                  : 'API keys never live in the browser. This screen only demonstrates gateway configuration.'}
              </div>
            </div>
          </section>
        )}

        {tab === 'ticketing' && (
          <section className="rounded-xl border border-line bg-surface">
            <div className="border-b border-line p-4">
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <Ticket className="size-3.5 text-rose-500" />
                {t('ticketingSection')}
              </h2>
              <p className="mt-0.5 text-[8px] text-muted-2">{isFa ? 'قوانین رزرو، قفل صندلی و کارمزد.' : 'Reservation rules, seat locks and service fees.'}</p>
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <label className="block">
                <span className="admin-label">{t('lockDuration')}</span>
                <div className="relative">
                  <input value={settings.lockDuration} onChange={(event) => update('lockDuration', event.target.value)} dir="ltr" inputMode="numeric" className="admin-input w-full pe-16 font-mono" />
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[9px] text-muted-2">{t('minutesLabel')}</span>
                </div>
                <span className="mt-1 block text-[8px] text-muted-2">{t('lockDurationHint')}</span>
              </label>
              <label className="block">
                <span className="admin-label">{t('serviceFee')}</span>
                <div className="relative">
                  <input value={settings.serviceFee} onChange={(event) => update('serviceFee', event.target.value)} dir="ltr" inputMode="decimal" className="admin-input w-full pe-16 font-mono" />
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[9px] text-muted-2">{t('percentLabel')}</span>
                </div>
              </label>
              <label className="block">
                <span className="admin-label">{t('maxTickets')}</span>
                <input value={settings.maxTickets} onChange={(event) => update('maxTickets', event.target.value)} dir="ltr" inputMode="numeric" className="admin-input w-full font-mono" />
              </label>
              <div className="rounded-lg border border-line bg-surface-2/40 p-3">
                <p className="text-[8px] font-semibold text-ink">{isFa ? 'پیش‌نمایش کارمزد' : 'Fee preview'}</p>
                <div className="mt-1.5 space-y-1 text-[8px] text-muted">
                  <div className="flex justify-between gap-2">
                    <span>{isFa ? 'بلیت ۱٬۰۰۰٬۰۰۰ تومانی' : '1,000,000 Toman ticket'}</span>
                    <span className="font-mono text-ink">
                      {new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(Math.round(1_000_000 * ((Number(settings.serviceFee) || 0) / 100)))}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>{isFa ? 'مجموع پرداختی' : 'Customer total'}</span>
                    <span className="font-mono text-ink">
                      {new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(Math.round(1_000_000 * (1 + (Number(settings.serviceFee) || 0) / 100)))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {tab === 'sms' && (
          <section className="rounded-xl border border-line bg-surface">
            <div className="border-b border-line p-4">
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <MessageSquare className="size-3.5 text-rose-500" />
                {t('smsSection')}
              </h2>
              <p className="mt-0.5 text-[8px] text-muted-2">{t('smsText')}</p>
            </div>
            <div className="space-y-3 p-4">
              <label className="block">
                <span className="admin-label">{t('smsOtp')}</span>
                <textarea value={settings.smsOtp} onChange={(event) => update('smsOtp', event.target.value)} dir="rtl" className="admin-input min-h-20 w-full resize-y !text-[10px]" />
              </label>
              <label className="block">
                <span className="admin-label">{t('smsTicket')}</span>
                <textarea value={settings.smsTicket} onChange={(event) => update('smsTicket', event.target.value)} dir="rtl" className="admin-input min-h-20 w-full resize-y !text-[10px]" />
              </label>
              <label className="block">
                <span className="admin-label">{t('smsReminder')}</span>
                <textarea value={settings.smsReminder} onChange={(event) => update('smsReminder', event.target.value)} dir="rtl" className="admin-input min-h-20 w-full resize-y !text-[10px]" />
              </label>
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2/40 p-2.5 text-[8px] text-muted">
                {['{code}', '{event}', '{time}', '{seat}'].map((token) => (
                  <span key={token} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[7px] text-rose-500" dir="ltr">{token}</span>
                ))}
                <span className="ms-auto">{isFa ? 'متغیرهای قابل استفاده' : 'Available variables'}</span>
              </div>
            </div>
          </section>
        )}

        {tab === 'security' && (
          <section className="rounded-xl border border-line bg-surface">
            <div className="border-b border-line p-4">
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <ShieldCheck className="size-3.5 text-rose-500" />
                {t('securitySection')}
              </h2>
              <p className="mt-0.5 text-[8px] text-muted-2">{isFa ? 'دسترسی مدیران، ورود دومرحله‌ای و نگهداری گزارش‌ها.' : 'Admin access, two-factor sign-in and audit retention.'}</p>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-2/40 p-3">
                <div className="flex items-start gap-2">
                  <Lock className="mt-0.5 size-4 text-muted-2" />
                  <div>
                    <p className="text-[10px] font-semibold text-ink">{t('twoFactor')}</p>
                    <p className="mt-0.5 text-[8px] text-muted-2">{isFa ? 'ورود بدون کد یک‌بارمصرف برای نقش مدیر مجاز نیست.' : 'Admins cannot sign in without a one-time code.'}</p>
                  </div>
                </div>
                <Switch checked={settings.twoFactor} onChange={(value) => update('twoFactor', value)} label={t('twoFactor')} />
              </div>
              <label className="block">
                <span className="admin-label">{t('ipAllowlist')}</span>
                <textarea value={settings.ipAllowlist} onChange={(event) => update('ipAllowlist', event.target.value)} dir="ltr" className="admin-input min-h-20 w-full resize-y font-mono !text-[10px]" />
              </label>
              <label className="block">
                <span className="admin-label">{t('auditLog')}</span>
                <div className="relative">
                  <input value={settings.auditLog} onChange={(event) => update('auditLog', event.target.value)} dir="ltr" inputMode="numeric" className="admin-input w-full pe-16 font-mono" />
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[9px] text-muted-2">{isFa ? 'روز' : 'days'}</span>
                </div>
              </label>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={save} className={cn('btn-base !h-9 !px-4 !text-[10px]', saved ? 'bg-emerald-600 text-white' : 'btn-primary')}>
            {saved ? <Check className="size-3.5" /> : <Save className="size-3.5" />}
            {saved ? (isFa ? 'ذخیره شد' : 'Saved') : t('saveSettings')}
          </button>
          {saved && <span className="text-[8px] text-emerald-600">{isFa ? 'آخرین ذخیره: همین حالا' : 'Last saved: just now'}</span>}
        </div>

        <section className="rounded-xl border border-rose-500/25 bg-rose-500/[.04] p-4">
          <h2 className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
            <AlertTriangle className="size-3.5" />
            {t('dangerZone')}
          </h2>
          <p className="mt-1 max-w-lg text-[8px] leading-4 text-muted">
            {isFa
              ? 'بازنشانی تنظیمات نمایشی، همه تغییرات محلی این صفحه را پاک می‌کند. داده رویدادها و سفارش‌ها دست‌نخورده می‌ماند.'
              : 'Resetting demo settings clears local changes on this page only. Event and order data stay untouched.'}
          </p>
          <button type="button" onClick={reset} className="mt-2.5 flex h-8 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-surface px-3 text-[9px] font-medium text-rose-600 transition hover:bg-rose-500/10">
            <RotateCcw className="size-3.5" />
            {t('resetSettings')}
          </button>
        </section>

        <div className="flex items-center gap-1.5 text-[7px] text-muted-2">
          <Percent className="size-3" />
          {isFa ? 'تنظیمات نمایشی آریوتیک · بدون اتصال به سرور' : 'Aryotik demo settings · no server connection'}
        </div>
      </div>
    </div>
  );
}

function Switch({checked, onChange, label}: {checked: boolean; onChange: (value: boolean) => void; label: string}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-5 w-9 shrink-0 rounded-full transition', checked ? 'bg-emerald-500' : 'bg-surface-3')}
    >
      <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', checked ? 'start-[18px]' : 'start-0.5')} />
    </button>
  );
}
