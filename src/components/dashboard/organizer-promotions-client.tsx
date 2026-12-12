'use client';

import {useMemo, useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  BadgePercent,
  Check,
  Copy,
  Gift,
  Plus,
  Ticket,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {guestPasses as seedGuests, promoCodeRows as seedPromos} from '@/data/dashboard';
import {formatDate, formatNumber, formatPercent, formatToman, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

interface PromoRow {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  uses: number;
  maxUses: number;
  discountGiven: number;
  minOrder: number;
  validUntil: string;
  status: 'active' | 'inactive';
}

interface GuestRow {
  id: string;
  name: {fa: string; en: string};
  tier: string;
  seat: string;
  note: {fa: string; en: string};
  added: string;
}

export function OrganizerPromotionsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Organizer');
  const isFa = locale === 'fa';

  const [promos, setPromos] = useState<PromoRow[]>(seedPromos);
  const [guests, setGuests] = useState<GuestRow[]>(seedGuests);
  const [promoOpen, setPromoOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);

  const [promoForm, setPromoForm] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: '',
    maxUses: '200',
    minOrder: '500000',
    validUntil: '2027-01-31',
  });
  const [guestForm, setGuestForm] = useState({name: '', tier: 'VIP', seat: '', note: ''});
  const [formError, setFormError] = useState('');

  const activePromos = promos.filter((promo) => promo.status === 'active').length;
  const totalUses = promos.reduce((sum, promo) => sum + promo.uses, 0);
  const discountGiven = promos.reduce((sum, promo) => sum + promo.discountGiven, 0);

  const sortedPromos = useMemo(
    () => [...promos].sort((a, b) => (a.status === b.status ? 0 : a.status === 'active' ? -1 : 1)),
    [promos],
  );

  function copyCode(code: string) {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code);
    }
    toast.success(t('codeCopied'));
  }

  function togglePromo(id: string) {
    setPromos((current) =>
      current.map((promo) =>
        promo.id === id
          ? {...promo, status: promo.status === 'active' ? ('inactive' as const) : ('active' as const)}
          : promo,
      ),
    );
  }

  function createPromo() {
    const code = promoForm.code.trim().toUpperCase();
    const value = Number(promoForm.value.replaceAll(',', ''));
    if (!/^[A-Z0-9]{4,16}$/.test(code)) {
      setFormError(isFa ? 'کد باید ۴ تا ۱۶ حرف انگلیسی یا رقم باشد.' : 'Code must be 4–16 letters or digits.');
      return;
    }
    if (promos.some((promo) => promo.code === code)) {
      setFormError(isFa ? 'این کد قبلاً ساخته شده است.' : 'This code already exists.');
      return;
    }
    if (!value || value <= 0) {
      setFormError(isFa ? 'مقدار تخفیف را وارد کنید.' : 'Enter a discount value.');
      return;
    }
    setPromos((current) => [
      {
        id: `promo-${Date.now()}`,
        code,
        type: promoForm.type,
        value,
        uses: 0,
        maxUses: Number(promoForm.maxUses) || 200,
        discountGiven: 0,
        minOrder: Number(promoForm.minOrder) || 0,
        validUntil: promoForm.validUntil,
        status: 'active' as const,
      },
      ...current,
    ]);
    setPromoForm({code: '', type: 'percentage', value: '', maxUses: '200', minOrder: '500000', validUntil: '2027-01-31'});
    setFormError('');
    setPromoOpen(false);
    toast.success(t('promoCreated'));
  }

  function addGuest() {
    if (!guestForm.name.trim()) {
      setFormError(isFa ? 'نام مهمان را وارد کنید.' : 'Enter the guest name.');
      return;
    }
    setGuests((current) => [
      {
        id: `guest-${Date.now()}`,
        name: {fa: guestForm.name, en: guestForm.name},
        tier: guestForm.tier,
        seat: guestForm.seat || '—',
        note: {fa: guestForm.note, en: guestForm.note},
        added: '2026-12-12',
      },
      ...current,
    ]);
    setGuestForm({name: '', tier: 'VIP', seat: '', note: ''});
    setFormError('');
    setGuestOpen(false);
    toast.success(t('guestAdded'));
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {label: t('activePromos'), value: formatNumber(activePromos, locale), icon: TicketPercent, tone: 'bg-rose-500/10 text-rose-500'},
          {label: t('totalUses'), value: formatNumber(totalUses, locale), icon: Ticket, tone: 'bg-sky-500/10 text-sky-500'},
          {label: t('discountGiven'), value: formatToman(discountGiven, locale, {compact: true}), icon: BadgePercent, tone: 'bg-amber-500/10 text-amber-500'},
          {label: t('compPasses'), value: formatNumber(guests.length, locale), icon: Gift, tone: 'bg-emerald-500/10 text-emerald-500'},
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

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
          <div>
            <h2 className="text-[12px] font-semibold text-ink">{t('activePromos')}</h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('promoHint')}</p>
          </div>
          <button type="button" onClick={() => { setFormError(''); setPromoOpen(true); }} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
            <Plus className="size-3.5" />
            {t('newPromo')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table min-w-[880px] !text-[10px]">
            <thead>
              <tr>
                <th>{t('promoCode')}</th>
                <th>{t('promoType')}</th>
                <th>{t('promoValue')}</th>
                <th>{t('minOrder')}</th>
                <th>{t('uses')}</th>
                <th>{t('discountGiven')}</th>
                <th>{t('validUntil')}</th>
                <th>{t('promoStatus')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sortedPromos.map((promo) => {
                const usage = Math.round((promo.uses / Math.max(promo.maxUses, 1)) * 100);
                return (
                  <tr key={promo.id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => copyCode(promo.code)}
                        className="group inline-flex items-center gap-1.5 rounded-md border border-dashed border-line bg-surface-2/60 px-2 py-1 font-mono text-[10px] font-bold tracking-wider text-ink transition hover:border-rose-500/40 hover:text-rose-600"
                        title={t('copyCode')}
                      >
                        {promo.code}
                        <Copy className="size-3 text-muted-2 group-hover:text-rose-500" />
                      </button>
                    </td>
                    <td className="text-muted">{promo.type === 'percentage' ? t('percentage') : t('fixed')}</td>
                    <td className="font-semibold text-ink">
                      {promo.type === 'percentage' ? formatPercent(promo.value, locale) : formatToman(promo.value, locale, {compact: true})}
                    </td>
                    <td className="text-muted">{formatToman(promo.minOrder, locale, {compact: true})}</td>
                    <td>
                      <div className="w-28">
                        <div className="mb-1 flex items-center justify-between font-mono text-[7px] text-muted-2">
                          <span>{formatNumber(promo.uses, locale)}</span>
                          <span>{formatNumber(promo.maxUses, locale)}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                          <div
                            className={cn('h-full rounded-full', usage > 90 ? 'bg-rose-500' : 'bg-emerald-500')}
                            style={{width: `${Math.min(100, usage)}%`}}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold text-ink">{formatToman(promo.discountGiven, locale, {compact: true})}</td>
                    <td className="whitespace-nowrap text-muted">{formatDate(promo.validUntil, locale, 'medium')}</td>
                    <td>
                      <StatusPill
                        label={promo.status === 'active' ? (isFa ? 'فعال' : 'Active') : isFa ? 'غیرفعال' : 'Inactive'}
                        status={promo.status}
                      />
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={() => togglePromo(promo.id)}
                        className={cn(
                          'h-7 rounded-md border px-2 text-[8px] font-medium transition',
                          promo.status === 'active'
                            ? 'border-line text-muted hover:border-rose-500/30 hover:text-rose-500'
                            : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15',
                        )}
                      >
                        {promo.status === 'active' ? t('disable') : t('enable')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {promos.length === 0 && (
          <div className="px-4 py-10 text-center text-[10px] text-muted">{t('promoEmpty')}</div>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
          <div>
            <h2 className="text-[12px] font-semibold text-ink">{t('guestList')}</h2>
            <p className="mt-0.5 text-[8px] text-muted-2">
              {isFa ? 'بلیت‌های مهمان برای رسانه، اسپانسر و تیم شما.' : 'Complimentary tickets for press, sponsors and your team.'}
            </p>
          </div>
          <button type="button" onClick={() => { setFormError(''); setGuestOpen(true); }} className="btn-base btn-outline !h-8 !px-3 !text-[9px]">
            <Plus className="size-3.5" />
            {t('addGuest')}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[640px] !text-[10px]">
            <thead>
              <tr>
                <th>{t('guestName')}</th>
                <th>{t('guestTier')}</th>
                <th>{t('guestSeat')}</th>
                <th>{t('guestNote')}</th>
                <th>{isFa ? 'تاریخ افزودن' : 'Added'}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {guests.map((guest) => (
                <tr key={guest.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-emerald-500/10 text-[8px] font-bold text-emerald-600">
                        {pick(guest.name, locale).slice(0, 2)}
                      </span>
                      <span className="font-semibold text-ink">{pick(guest.name, locale)}</span>
                    </div>
                  </td>
                  <td className="text-muted">{guest.tier}</td>
                  <td className="font-mono text-muted">{guest.seat}</td>
                  <td className="max-w-[220px] truncate text-muted">{pick(guest.note, locale) || '—'}</td>
                  <td className="whitespace-nowrap text-muted">{formatDate(guest.added, locale, 'medium')}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      onClick={() => {
                        setGuests((current) => current.filter((item) => item.id !== guest.id));
                        toast.success(isFa ? 'بلیت مهمان حذف شد.' : 'Guest pass removed.');
                      }}
                      className="flex size-7 items-center justify-center rounded-md border border-line text-muted-2 transition hover:border-rose-500/30 hover:text-rose-500"
                      aria-label={isFa ? 'حذف مهمان' : 'Remove guest'}
                    >
                      <X className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog.Root open={promoOpen} onOpenChange={setPromoOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[13px] font-bold">{t('newPromo')}</Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[9px] text-slate-500">{t('promoHint')}</Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('promoCode')}</span>
                <input
                  value={promoForm.code}
                  onChange={(event) => setPromoForm({...promoForm, code: event.target.value.toUpperCase()})}
                  placeholder={t('promoCodePlaceholder')}
                  dir="ltr"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] tracking-wider text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('promoType')}</span>
                  <select
                    value={promoForm.type}
                    onChange={(event) => setPromoForm({...promoForm, type: event.target.value as 'percentage' | 'fixed'})}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  >
                    <option value="percentage">{t('percentage')}</option>
                    <option value="fixed">{t('fixed')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('promoValue')}</span>
                  <input
                    value={promoForm.value}
                    onChange={(event) => setPromoForm({...promoForm, value: event.target.value})}
                    placeholder={promoForm.type === 'percentage' ? t('promoValuePlaceholder') : '300000'}
                    dir="ltr"
                    inputMode="numeric"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('minOrder')}</span>
                  <input
                    value={promoForm.minOrder}
                    onChange={(event) => setPromoForm({...promoForm, minOrder: event.target.value})}
                    dir="ltr"
                    inputMode="numeric"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('maxUses')}</span>
                  <input
                    value={promoForm.maxUses}
                    onChange={(event) => setPromoForm({...promoForm, maxUses: event.target.value})}
                    dir="ltr"
                    inputMode="numeric"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('validUntil')}</span>
                <input
                  type="date"
                  value={promoForm.validUntil}
                  onChange={(event) => setPromoForm({...promoForm, validUntil: event.target.value})}
                  dir="ltr"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              {formError && <p className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[9px] text-rose-600">{formError}</p>}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={createPromo} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
                <Check className="size-3.5" />
                {t('createPromo')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={guestOpen} onOpenChange={setGuestOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[13px] font-bold">{t('addGuest')}</Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[9px] text-slate-500">
                  {isFa ? 'بلیت مهمان بدون پرداخت صادر می‌شود.' : 'Issues a complimentary ticket with no payment.'}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('guestName')}</span>
                <input
                  value={guestForm.name}
                  onChange={(event) => setGuestForm({...guestForm, name: event.target.value})}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('guestTier')}</span>
                  <select
                    value={guestForm.tier}
                    onChange={(event) => setGuestForm({...guestForm, tier: event.target.value})}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  >
                    {['Regular', 'VIP', 'CIP'].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('guestSeat')}</span>
                  <input
                    value={guestForm.seat}
                    onChange={(event) => setGuestForm({...guestForm, seat: event.target.value})}
                    placeholder="A-04"
                    dir="ltr"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('guestNote')}</span>
                <input
                  value={guestForm.note}
                  onChange={(event) => setGuestForm({...guestForm, note: event.target.value})}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              {formError && <p className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[9px] text-rose-600">{formError}</p>}
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={addGuest} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
                <Users className="size-3.5" />
                {t('addGuest')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
