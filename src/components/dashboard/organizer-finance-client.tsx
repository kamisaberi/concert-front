'use client';

import {useMemo, useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Check,
  Copy,
  Download,
  Landmark,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {MiniStat, StatusPill} from '@/components/dashboard/dashboard-ui';
import {
  organizerKpis,
  organizerPayouts as seedPayouts,
  organizerProfile,
  organizerTransactions,
} from '@/data/dashboard';
import {formatDate, formatNumber, formatToman, pick, toEnglishDigits} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

interface PayoutRow {
  id: string;
  amount: number;
  status: 'paid' | 'pending' | 'processing';
  requested: string;
  settled: string | null;
  reference: string;
  sheba: string;
}

export function OrganizerFinanceClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Organizer');
  const isFa = locale === 'fa';

  const [payouts, setPayouts] = useState<PayoutRow[]>(seedPayouts);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(organizerKpis.payoutReady));
  const [sheba, setSheba] = useState(organizerProfile.sheba);
  const [error, setError] = useState('');

  const pendingClearance = 620000000;
  const nextSettlement = 1840000000;
  const lifetime = organizerKpis.grossSales * 0.85;

  const totalPaid = useMemo(
    () => payouts.filter((payout) => payout.status === 'paid').reduce((sum, payout) => sum + payout.amount, 0),
    [payouts],
  );

  function copySheba() {
    if (navigator.clipboard) void navigator.clipboard.writeText(organizerProfile.sheba);
    toast.success(t('shebaCopied'));
  }

  function requestPayout() {
    const value = Number(toEnglishDigits(amount.replaceAll(',', '')));
    if (!/^IR\d{24}$/i.test(sheba.trim())) {
      setError(t('errorSheba'));
      return;
    }
    if (!value || value < 1_000_000 || value > organizerKpis.payoutReady) {
      setError(t('errorAmount', {max: formatToman(organizerKpis.payoutReady, locale)}));
      return;
    }
    setPayouts((current) => [
      {
        id: `PAY-${1100 + current.length}`,
        amount: value,
        status: 'pending',
        requested: '2026-12-12',
        settled: null,
        reference: `MEL-SH-${900000 + current.length * 137}`,
        sheba: sheba.trim(),
      },
      ...current,
    ]);
    setOpen(false);
    setError('');
    toast.success(t('payoutRequested'), {description: t('payoutRequestedText')});
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[.09] to-surface p-3.5">
          <p className="text-[8px] text-muted-2">{t('availableBalance')}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatToman(organizerKpis.payoutReady, locale, {compact: true})}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[8px] text-emerald-600">
            <Wallet className="size-2.5" />
            {t('walletNote')}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{t('pendingClearance')}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatToman(pendingClearance, locale, {compact: true})}</p>
          <p className="mt-0.5 text-[8px] text-muted-2">{t('paymentCycle')}: T+2</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{t('nextSettlement')}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatToman(nextSettlement, locale, {compact: true})}</p>
          <p className="mt-0.5 text-[8px] text-muted-2">{formatDate('2026-12-18', locale, 'medium')}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <p className="text-[8px] text-muted-2">{t('lifetimeEarnings')}</p>
          <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatToman(lifetime, locale, {compact: true})}</p>
          <p className="mt-0.5 text-[8px] text-muted-2">
            {formatToman(totalPaid, locale, {compact: true})} {isFa ? 'تسویه‌شده' : 'paid out'}
          </p>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
            <div>
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <Landmark className="size-3.5 text-emerald-500" />
                {t('payoutMethod')}
              </h2>
              <p className="mt-0.5 text-[8px] text-muted-2">{t('walletNote')}</p>
            </div>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[7px] font-semibold text-emerald-600">
              {isFa ? 'تأییدشده' : 'Verified'}
            </span>
          </div>
          <div className="p-3.5">
            <div className="rounded-xl border border-line bg-surface-2/50 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[8px] text-muted-2">{t('registeredSheba')}</p>
                  <p className="mt-1 font-mono text-[12px] font-semibold tracking-wide text-ink" dir="ltr">
                    {organizerProfile.sheba.replace(/(.{8})/g, '$1 ')}
                  </p>
                  <p className="mt-1 text-[8px] text-muted">
                    {pick(organizerProfile.bank, locale)} · {pick(organizerProfile.fullName, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={copySheba}
                    className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink"
                    aria-label={t('copyCode')}
                  >
                    <Copy className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info(isFa ? 'تغییر شبا نیازمند تأیید هویت است (نمایشی).' : 'Changing Sheba requires identity verification (demo).')}
                    className="h-7 rounded-md border border-line px-2 text-[8px] text-muted transition hover:text-ink"
                  >
                    {t('changeSheba')}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <MiniStat label={t('availableBalance')} value={formatToman(organizerKpis.payoutReady, locale)} icon={Wallet} />
              <MiniStat label={t('minPayout')} value={formatToman(1_000_000, locale)} icon={ShieldCheck} />
            </div>

            <button
              type="button"
              onClick={() => { setError(''); setAmount(String(organizerKpis.payoutReady)); setOpen(true); }}
              className="btn-base btn-primary mt-3 w-full !h-9 !text-[10px]"
            >
              <Banknote className="size-4" />
              {t('requestPayoutTitle')}
            </button>
            <p className="mt-2 text-center text-[8px] leading-4 text-muted-2">{t('payoutNote')}</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="border-b border-line p-3.5">
            <h2 className="text-[12px] font-semibold text-ink">{t('payoutHistory')}</h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('payoutHistorySubtitle')}</p>
          </div>
          <div className="divide-y divide-line">
            {payouts.slice(0, 5).map((payout) => (
              <div key={payout.id} className="flex items-center gap-2.5 p-3">
                <span className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-md',
                  payout.status === 'paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600',
                )}>
                  {payout.status === 'paid' ? <Check className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-semibold text-ink">{formatToman(payout.amount, locale, {compact: true})}</p>
                  <p className="truncate font-mono text-[7px] text-muted-2" dir="ltr">{payout.id} · {payout.reference}</p>
                </div>
                <div className="text-end">
                  <StatusPill
                    label={payout.status === 'paid' ? t('paidStatus') : t('processing')}
                    status={payout.status === 'paid' ? 'paid' : 'processing'}
                  />
                  <p className="mt-0.5 text-[7px] text-muted-2">{formatDate(payout.requested, locale, 'medium')}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-line bg-surface-2/40 px-3 py-2 text-[8px] text-muted-2">
            <span>{isFa ? 'درخواست‌ها سه‌شنبه و پنجشنبه' : 'Payouts run Tue & Thu'}</span>
            <button
              type="button"
              onClick={() => toast.info(isFa ? 'صورت‌حساب تسویه در نسخه نهایی قابل دانلود است.' : 'Settlement statements become downloadable in production.')}
              className="flex items-center gap-1 text-rose-500 hover:text-rose-600"
            >
              <Download className="size-3" />
              {t('downloadInvoice')}
            </button>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3.5">
          <div>
            <h2 className="text-[12px] font-semibold text-ink">{t('transactionHistory')}</h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('transactionHistorySubtitle')}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[8px] text-muted">
              {t('commissionRate')}: {isFa ? '۱۵٪' : '15%'}
            </span>
            <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[8px] text-muted">
              {formatDate('2026-11-12', locale, 'medium')} — {formatDate('2026-12-12', locale, 'medium')}
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[760px] !text-[10px]">
            <thead>
              <tr>
                <th>{t('transaction')}</th>
                <th>{isFa ? 'تاریخ' : 'Date'}</th>
                <th>{isFa ? 'نوع' : 'Type'}</th>
                <th>{t('credit')}</th>
                <th>{t('debit')}</th>
                <th className="text-end">{t('payoutStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {organizerTransactions.map((transaction) => {
                const isCredit = transaction.direction === 'credit';
                return (
                  <tr key={transaction.id}>
                    <td>
                      <p className="max-w-[280px] truncate font-medium text-ink">{pick(transaction.title, locale)}</p>
                      <p className="font-mono text-[7px] text-muted-2" dir="ltr">{transaction.id}</p>
                    </td>
                    <td className="whitespace-nowrap text-muted">{formatDate(transaction.date, locale, 'medium')}</td>
                    <td>
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[7px] font-semibold',
                        transaction.type === 'sale'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : transaction.type === 'commission'
                            ? 'bg-amber-500/10 text-amber-600'
                            : transaction.type === 'refund'
                              ? 'bg-sky-500/10 text-sky-600'
                              : 'bg-violet-500/10 text-violet-600',
                      )}>
                        {t(transaction.type)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap font-semibold text-emerald-600">
                      {isCredit ? formatToman(transaction.amount, locale) : '—'}
                    </td>
                    <td className="whitespace-nowrap font-semibold text-rose-500">
                      {!isCredit ? formatToman(Math.abs(transaction.amount), locale) : '—'}
                    </td>
                    <td className="text-end">
                      <StatusPill
                        label={
                          transaction.status === 'completed'
                            ? t('paidStatus')
                            : transaction.status === 'pending'
                              ? t('processing')
                              : t('failed')
                        }
                        status={transaction.status === 'completed' ? 'completed' : transaction.status}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5 text-[8px] text-muted-2">
          <span>{isFa ? `${formatNumber(organizerTransactions.length, locale)} تراکنش` : `${organizerTransactions.length} transactions`}</span>
          <span className="flex items-center gap-1">
            <ArrowDownLeft className="size-3" />
            {isFa ? 'خالص دوره' : 'Period net'}: {formatToman(organizerTransactions.reduce((sum, item) => sum + item.amount, 0), locale)}
          </span>
        </div>
      </section>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[13px] font-bold">{t('requestPayoutTitle')}</Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[9px] text-slate-500">{t('payoutNote')}</Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg bg-emerald-50 p-2.5 text-[9px] font-medium text-emerald-700">
                {t('payoutAvailable', {amount: formatToman(organizerKpis.payoutReady, locale)})}
              </div>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('payoutAmount')}</span>
                <input
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  dir="ltr"
                  inputMode="numeric"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[12px] text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('payoutSheba')}</span>
                <input
                  value={sheba}
                  onChange={(event) => setSheba(event.target.value.toUpperCase())}
                  dir="ltr"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] tracking-wide text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[8px] text-slate-500">
                <ShieldCheck className="size-3.5 shrink-0 text-emerald-500" />
                {isFa ? 'مبلغ فقط به حساب شبای ثبت‌شده به نام صاحب حساب واریز می‌شود.' : 'Funds are only sent to the verified Sheba account in the account holder’s name.'}
              </div>
              {error && <p className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[9px] text-rose-600">{error}</p>}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={requestPayout} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
                <Banknote className="size-3.5" />
                {t('submitRequest')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
