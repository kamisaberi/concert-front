'use client';

import {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  BadgePercent,
  Banknote,
  Check,
  CircleDollarSign,
  Landmark,
  Percent,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {
  adminKpis,
  commissionCategories,
  pendingSettlements as seedSettlements,
  settlementHistory,
} from '@/data/dashboard';
import {formatDate, formatNumber, formatPercent, formatToman, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

type Settlement = (typeof seedSettlements)[number];

export function AdminFinanceClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const [globalRate, setGlobalRate] = useState('15');
  const [rates, setRates] = useState<Record<string, number>>(
    Object.fromEntries(commissionCategories.map((item) => [item.category.en, item.rate])),
  );
  const [pending, setPending] = useState<Settlement[]>(seedSettlements);
  const [settling, setSettling] = useState<Settlement | null>(null);

  const gatewayFees = Math.round(adminKpis.gmv * 0.004);
  const refunds = Math.round(adminKpis.gmv * 0.018);
  const net = adminKpis.netCommission - gatewayFees - Math.round(refunds * 0.15);

  function saveRates() {
    toast.success(t('commissionUpdated'));
  }

  function confirmSettle() {
    if (!settling) return;
    setPending((current) => current.filter((item) => item.id !== settling.id));
    toast.success(t('settleSuccess'), {description: t('settleSuccessText')});
    setSettling(null);
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {label: t('grossMerchandise'), value: formatToman(adminKpis.gmv, locale, {compact: true}), icon: CircleDollarSign, tone: 'bg-indigo-500/10 text-indigo-500'},
          {label: t('commissionEarned'), value: formatToman(adminKpis.netCommission, locale, {compact: true}), icon: BadgePercent, tone: 'bg-emerald-500/10 text-emerald-500'},
          {label: t('pendingSettlements'), value: formatNumber(pending.length, locale), icon: Landmark, tone: 'bg-amber-500/10 text-amber-500'},
          {label: t('netRevenue'), value: formatToman(net, locale, {compact: true}), icon: Wallet, tone: 'bg-sky-500/10 text-sky-500'},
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

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="border-b border-line p-3.5">
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Percent className="size-3.5 text-rose-500" />
              {t('commissionRules')}
            </h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('commissionRulesSubtitle')}</p>
          </div>
          <div className="p-3.5">
            <div className="flex items-end gap-2">
              <label className="flex-1">
                <span className="admin-label">{t('globalCommission')}</span>
                <div className="relative">
                  <input
                    value={globalRate}
                    onChange={(event) => setGlobalRate(event.target.value)}
                    dir="ltr"
                    inputMode="decimal"
                    className="admin-input w-full pe-9 font-mono"
                  />
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-2">%</span>
                </div>
              </label>
              <button type="button" onClick={saveRates} className="btn-base btn-primary !h-[38px] !px-3 !text-[9px]">
                <Check className="size-3.5" />
                {t('updateCommission')}
              </button>
            </div>

            <div className="mt-4">
              <p className="text-[8px] font-semibold uppercase tracking-wide text-muted-2">{t('categoryCommission')}</p>
              <div className="mt-2 overflow-hidden rounded-lg border border-line">
                {commissionCategories.map((category) => (
                  <div key={category.category.en} className="flex items-center gap-2 border-b border-line px-2.5 py-2 last:border-b-0">
                    <span className="min-w-0 flex-1 text-[9px] text-muted">{pick(category.category, locale)}</span>
                    <span className="font-mono text-[7px] text-muted-2">{formatNumber(category.events, locale)} {isFa ? 'رویداد' : 'events'}</span>
                    <div className="relative w-20">
                      <input
                        value={rates[category.category.en]}
                        onChange={(event) => setRates({...rates, [category.category.en]: Number(event.target.value) || 0})}
                        dir="ltr"
                        inputMode="numeric"
                        className="admin-input w-full !py-1 !pe-6 !text-[9px]"
                        aria-label={pick(category.category, locale)}
                      />
                      <span className="absolute end-2 top-1/2 -translate-y-1/2 text-[8px] text-muted-2">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-line bg-surface-2/40 p-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-semibold text-ink">{t('partnerCommission')}</p>
                  <p className="mt-0.5 text-[8px] text-muted-2">
                    {isFa ? 'نرخ اختصاصی برای همکاران کلیدی' : 'Negotiated rates for key partners'}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[8px] font-semibold text-indigo-600">
                  {isFa ? '۱۲٪ – ۱۵٪' : '12% – 15%'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="text-[12px] font-semibold text-ink">{t('revenueBreakdown')}</h2>
          <p className="mt-0.5 text-[8px] text-muted-2">{t('period')}: {formatDate('2026-11-12', locale, 'medium')} — {formatDate('2026-12-12', locale, 'medium')}</p>
          <div className="mt-3 space-y-2.5">
            {[
              {label: t('grossMerchandise'), value: adminKpis.gmv, tone: 'text-ink'},
              {label: t('commissionEarned'), value: adminKpis.netCommission, tone: 'text-emerald-600'},
              {label: t('refundsIssued'), value: -refunds, tone: 'text-rose-500'},
              {label: t('gatewayFees'), value: -gatewayFees, tone: 'text-rose-500'},
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-2 border-b border-line pb-2 text-[9px] last:border-b-0">
                <span className="text-muted">{item.label}</span>
                <span className={cn('font-mono font-semibold', item.tone)}>{formatToman(item.value, locale, {compact: true})}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-emerald-500/[.08] p-3">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold text-emerald-700">{t('netRevenue')}</p>
              <p className="font-display text-base font-bold text-emerald-700">{formatToman(net, locale, {compact: true})}</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-500/15">
              <div className="h-full w-[68%] rounded-full bg-emerald-500" />
            </div>
            <p className="mt-1.5 text-[7px] text-emerald-700/70">
              {isFa ? `حاشیه خالص ${formatPercent(Math.round((net / adminKpis.gmv) * 1000) / 10, locale)} از گردش` : `Net margin ${formatPercent(Math.round((net / adminKpis.gmv) * 1000) / 10, locale)} of GMV`}
            </p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
          <div>
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Banknote className="size-3.5 text-amber-500" />
              {t('pendingSettlements')}
            </h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('pendingSettlementsSubtitle')}</p>
          </div>
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[8px] font-semibold text-amber-600">
            {formatNumber(pending.length, locale)} {isFa ? 'در انتظار' : 'pending'}
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <Check className="size-5" />
            </span>
            <p className="mt-3 text-[11px] font-semibold text-ink">{t('noSettlements')}</p>
            <p className="mt-1 text-[9px] text-muted">{isFa ? 'همه تسویه‌ها انجام شده‌اند.' : 'All settlements are complete.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[860px] !text-[10px]">
              <thead>
                <tr>
                  <th>{t('settlementId')}</th>
                  <th>{t('partner')}</th>
                  <th>{isFa ? 'شبا' : 'Sheba'}</th>
                  <th>{isFa ? 'رویدادها' : 'Events'}</th>
                  <th>{t('requested')}</th>
                  <th>{isFa ? 'مبلغ' : 'Amount'}</th>
                  <th>{isFa ? 'بانک' : 'Bank'}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pending.map((item) => (
                  <tr key={item.id}>
                    <td className="font-mono text-[8px] text-muted-2" dir="ltr">{item.id}</td>
                    <td className="font-semibold text-ink">{pick(item.partner, locale)}</td>
                    <td className="font-mono text-[7px] text-muted-2" dir="ltr">{item.sheba}</td>
                    <td className="text-muted">{formatNumber(item.events, locale)}</td>
                    <td className="whitespace-nowrap text-muted">{formatDate(item.requested, locale, 'medium')}</td>
                    <td className="whitespace-nowrap font-semibold text-ink">{formatToman(item.amount, locale)}</td>
                    <td className="text-muted">{pick(item.bank, locale)}</td>
                    <td className="text-end">
                      <button type="button" onClick={() => setSettling(item)} className="flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2 text-[8px] font-semibold text-white transition hover:bg-emerald-700">
                        <Check className="size-3" />
                        {t('settlePayout')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="border-b border-line p-3.5">
          <h2 className="text-[12px] font-semibold text-ink">{isFa ? 'سابقه تسویه همکاران' : 'Partner settlement history'}</h2>
          <p className="mt-0.5 text-[8px] text-muted-2">{isFa ? 'آخرین انتقال‌های انجام‌شده به حساب شبای همکاران.' : 'Recent transfers to partner Sheba accounts.'}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[720px] !text-[10px]">
            <thead>
              <tr>
                <th>{t('settlementId')}</th>
                <th>{t('partner')}</th>
                <th>{isFa ? 'مبلغ' : 'Amount'}</th>
                <th>{t('requested')}</th>
                <th>{isFa ? 'تسویه' : 'Settled'}</th>
                <th>{isFa ? 'کد پیگیری' : 'Reference'}</th>
                <th className="text-end">{t('userStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {settlementHistory.map((item) => (
                <tr key={item.id}>
                  <td className="font-mono text-[8px] text-muted-2" dir="ltr">{item.id}</td>
                  <td className="font-medium text-ink">{pick(item.partner, locale)}</td>
                  <td className="whitespace-nowrap font-semibold text-ink">{formatToman(item.amount, locale)}</td>
                  <td className="whitespace-nowrap text-muted">{formatDate(item.requested, locale, 'medium')}</td>
                  <td className="whitespace-nowrap text-muted">{item.settled ? formatDate(item.settled, locale, 'medium') : '—'}</td>
                  <td className="font-mono text-[8px] text-muted-2" dir="ltr">{item.reference}</td>
                  <td className="text-end">
                    <StatusPill
                      label={item.status === 'paid' ? t('statusPaid') : t('statusPending')}
                      status={item.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog.Root open={settling !== null} onOpenChange={(open) => { if (!open) setSettling(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-sm -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="size-4" />
                </span>
                <div>
                  <Dialog.Title className="text-[13px] font-bold">{t('settleTitle')}</Dialog.Title>
                  <Dialog.Description className="mt-0.5 text-[9px] leading-4 text-slate-500">{t('settleText')}</Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            {settling && (
              <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2 text-[9px]">
                  <span className="text-slate-500">{t('partner')}</span>
                  <span className="font-semibold">{pick(settling.partner, locale)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[9px]">
                  <span className="text-slate-500">{isFa ? 'مبلغ' : 'Amount'}</span>
                  <span className="font-mono font-semibold">{formatToman(settling.amount, locale)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[9px]">
                  <span className="text-slate-500">{isFa ? 'شماره شبا' : 'Sheba'}</span>
                  <span className="max-w-[170px] truncate font-mono text-[7px]" dir="ltr">{settling.sheba}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[9px]">
                  <span className="text-slate-500">{isFa ? 'بانک' : 'Bank'}</span>
                  <span className="font-medium">{pick(settling.bank, locale)}</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={confirmSettle} className="flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-[9px] font-semibold text-white hover:bg-emerald-700">
                <Check className="size-3.5" />
                {t('settlePayout')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
