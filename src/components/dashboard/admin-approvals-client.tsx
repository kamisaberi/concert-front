'use client';

import {useEffect, useMemo, useState} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {approvalEvents, approvalPartners} from '@/data/dashboard';
import {formatDate, formatNumber, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import {accessToken, apiFetchAuthed} from '@/lib/api';
import {splitDateTime, text} from '@/lib/api-adapters';
import type {AppLocale} from '@/i18n/routing';

type ApprovalStatus = 'pending' | 'approved' | 'rejected';
type StatusMap = Record<string, ApprovalStatus>;
type Filter = 'pending' | 'approved' | 'rejected';
type ApprovalEventRow = (typeof approvalEvents)[number];
type ApprovalPartnerRow = (typeof approvalPartners)[number];

const categoryLabels: Record<string, {fa: string; en: string}> = {
  concert: {fa: 'کنسرت', en: 'Concert'},
  theater: {fa: 'تئاتر', en: 'Theater'},
  comedy: {fa: 'کمدی', en: 'Comedy'},
  cinema: {fa: 'سینما', en: 'Cinema'},
  festival: {fa: 'جشنواره', en: 'Festival'},
  celebrity: {fa: 'سلبریتی', en: 'Celebrity'},
};

function mapApiApprovalEvent(raw: Record<string, any>): ApprovalEventRow {
  const city = String(raw.city ?? '');
  return {
    id: String(raw.id),
    title: text(raw.title),
    organizer: raw.organizer_name
      ? text(raw.organizer_name)
      : {fa: '', en: ''},
    venue: raw.venue ? text(raw.venue) : {fa: '', en: ''},
    city: (city || 'tehran') as ApprovalEventRow['city'],
    date: splitDateTime(raw.start_date).date,
    submitted: String(raw.submitted_at ?? raw.start_date ?? ''),
    image: raw.image || '/images/poster-show.jpg',
    category: categoryLabels[String(raw.category)] ?? text(raw.category),
    capacity: Number(raw.capacity ?? 0),
    note: text(raw.description),
  };
}

function mapApiApprovalPartner(raw: Record<string, any>): ApprovalPartnerRow {
  const company = text(raw.organization_name);
  const contact = raw.user?.full_name ? String(raw.user.full_name) : company.en;
  return {
    id: String(raw.id),
    company,
    contact: {fa: contact, en: contact},
    type: raw.sample_event_type
      ? text(raw.sample_event_type)
      : {fa: 'برگزارکننده', en: 'Organizer'},
    city: {fa: '—', en: '—'},
    events: 0,
    submitted: String(raw.created_at ?? ''),
    phone: String(raw.contact_phone ?? '—'),
    email: String(raw.user?.email ?? '—'),
  };
}

export function AdminApprovalsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const [tab, setTab] = useState<'events' | 'partners'>('events');
  const [filter, setFilter] = useState<Filter>('pending');
  const [eventStatus, setEventStatus] = useState<StatusMap>({});
  const [partnerStatus, setPartnerStatus] = useState<StatusMap>({});
  const [dialog, setDialog] = useState<{kind: 'approve' | 'reject'; id: string; type: 'event' | 'partner'} | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const [liveEvents, setLiveEvents] = useState<ApprovalEventRow[] | null>(null);
  const [livePartners, setLivePartners] = useState<ApprovalPartnerRow[] | null>(null);

  const approvalEventRows = liveEvents ?? approvalEvents;
  const approvalPartnerRows = livePartners ?? approvalPartners;

  useEffect(() => {
    if (!accessToken()) return;
    let cancelled = false;
    void Promise.allSettled([
      apiFetchAuthed<{items: Record<string, any>[]}>(
        '/admin/approvals/events?status=pending',
      ),
      apiFetchAuthed<{items: Record<string, any>[]}>(
        '/admin/approvals/organizers?status=pending',
      ),
    ]).then(([eventsResult, partnersResult]) => {
      if (cancelled) return;
      if (eventsResult.status === 'fulfilled') {
        setLiveEvents((eventsResult.value.items ?? []).map(mapApiApprovalEvent));
      }
      if (partnersResult.status === 'fulfilled') {
        setLivePartners(
          (partnersResult.value.items ?? []).map(mapApiApprovalPartner),
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const statuses = tab === 'events' ? eventStatus : partnerStatus;
  const setStatuses = tab === 'events' ? setEventStatus : setPartnerStatus;

  function statusOf(id: string): ApprovalStatus {
    return statuses[id] ?? 'pending';
  }

  const counts = useMemo(() => {
    const all = [
      ...approvalEventRows.map((item) => item.id),
      ...approvalPartnerRows.map((item) => item.id),
    ];
    const values = {...eventStatus, ...partnerStatus};
    return {
      pending: all.filter((id) => (values[id] ?? 'pending') === 'pending').length,
      approved: all.filter((id) => values[id] === 'approved').length,
      rejected: all.filter((id) => values[id] === 'rejected').length,
    };
  }, [approvalEventRows, approvalPartnerRows, eventStatus, partnerStatus]);

  const events = approvalEventRows.filter((event) => (eventStatus[event.id] ?? 'pending') === filter);
  const partners = approvalPartnerRows.filter((partner) => (partnerStatus[partner.id] ?? 'pending') === filter);

  function closeDialog() {
    setDialog(null);
    setReason('');
    setReasonError(false);
  }

  async function confirm() {
    if (!dialog) return;
    if (dialog.kind === 'reject' && !reason.trim()) {
      setReasonError(true);
      return;
    }
    const target = dialog;
    if (accessToken()) {
      try {
        if (target.type === 'event') {
          await apiFetchAuthed(`/admin/approvals/events/${target.id}`, {
            method: 'PATCH',
            body: {
              decision: target.kind === 'approve' ? 'approve' : 'reject',
              rejection_reason: target.kind === 'reject' ? reason.trim() : null,
            },
          });
        } else {
          await apiFetchAuthed(`/admin/approvals/organizers/${target.id}`, {
            method: 'PATCH',
            body: {
              decision: target.kind === 'approve' ? 'approve' : 'reject',
              admin_note: reason.trim() || null,
            },
          });
        }
      } catch {
        toast.error(
          isFa
            ? 'ثبت تصمیم انجام نشد. دوباره تلاش کنید.'
            : 'Could not save the decision. Please try again.',
        );
        return;
      }
    }
    const updater = target.type === 'event' ? setEventStatus : setPartnerStatus;
    updater((current) => ({
      ...current,
      [target.id]: target.kind === 'approve' ? 'approved' : 'rejected',
    }));
    toast.success(
      target.kind === 'approve' ? t('confirmedApprove') : t('confirmedReject'),
    );
    closeDialog();
  }

  const dialogTitle = dialog?.kind === 'approve' ? t('approveTitle') : dialog?.kind === 'reject' ? t('rejectTitle') : '';
  const currentItem = dialog
    ? dialog.type === 'event'
      ? approvalEventRows.find((item) => item.id === dialog.id)
      : approvalPartnerRows.find((item) => item.id === dialog.id)
    : undefined;

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-3 gap-3">
        {[
          {key: 'pending' as const, label: t('pendingTab'), value: counts.pending, tone: 'border-amber-500/20 bg-amber-500/[.06] text-amber-600'},
          {key: 'approved' as const, label: t('approvedTab'), value: counts.approved, tone: 'border-emerald-500/20 bg-emerald-500/[.06] text-emerald-600'},
          {key: 'rejected' as const, label: t('rejectedTab'), value: counts.rejected, tone: 'border-rose-500/20 bg-rose-500/[.06] text-rose-600'},
        ].map((item) => (
          <div key={item.key} className={cn('rounded-xl border p-3.5', item.tone)}>
            <p className="text-[8px] font-medium opacity-80">{item.label}</p>
            <p className="mt-1 font-display text-xl font-bold">{formatNumber(item.value, locale)}</p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-col gap-2 border-b border-line p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1">
            {[
              {key: 'events' as const, label: t('eventsTab'), icon: CalendarDays, count: approvalEventRows.length},
              {key: 'partners' as const, label: t('partnersTab'), icon: Building2, count: approvalPartnerRows.length},
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-medium transition',
                    tab === item.key ? 'bg-indigo-500/10 text-indigo-600' : 'text-muted hover:bg-surface-2 hover:text-ink',
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                  <span className="rounded-full bg-surface-2 px-1.5 py-0.5 font-mono text-[7px] text-muted-2">
                    {formatNumber(item.count, locale)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            {(['pending', 'approved', 'rejected'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={cn(
                  'rounded-md px-2 py-1 text-[8px] font-medium transition',
                  filter === item ? 'bg-surface-2 text-ink' : 'text-muted-2 hover:text-ink',
                )}
              >
                {item === 'pending' ? t('pendingTab') : item === 'approved' ? t('approvedTab') : t('rejectedTab')}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5">
          {tab === 'events' ? (
            events.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {events.map((event) => (
                  <article key={event.id} className="overflow-hidden rounded-xl border border-line bg-surface">
                    <div className="flex gap-3 p-3">
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-line">
                        <Image src={event.image} alt={pick(event.title, locale)} fill className="object-cover" sizes="80px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-full bg-rose-500/10 px-1.5 py-0.5 text-[7px] font-semibold text-rose-500">
                            {event.category ? pick(event.category, locale) : pick(event.organizer, locale)}
                          </span>
                          <StatusPill
                            label={statusOf(event.id) === 'pending' ? t('awaiting') : statusOf(event.id) === 'approved' ? t('approvedTab') : t('rejectedTab')}
                            status={statusOf(event.id) === 'approved' ? 'approved' : statusOf(event.id) === 'rejected' ? 'rejected' : 'pending'}
                          />
                        </div>
                        <h3 className="mt-1.5 truncate text-[11px] font-semibold text-ink">{pick(event.title, locale)}</h3>
                        <p className="mt-0.5 flex items-center gap-1 text-[8px] text-muted-2">
                          <Sparkles className="size-2.5 text-rose-400" />
                          {pick(event.organizer, locale)}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[8px] text-muted">
                          <MapPin className="size-2.5 text-muted-2" />
                          {pick(event.venue, locale)}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[8px] text-muted">
                          <CalendarDays className="size-2.5 text-muted-2" />
                          {formatDate(event.date, locale, 'medium')} · {formatNumber(event.capacity, locale)} {isFa ? 'صندلی' : 'seats'}
                        </p>
                      </div>
                    </div>
                    <p className="mx-3 rounded-md bg-surface-2/60 px-2 py-1.5 text-[8px] leading-4 text-muted">
                      {pick(event.note, locale)}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-line px-3 py-2">
                      <span className="flex items-center gap-1 text-[7px] text-muted-2">
                        <Clock3 className="size-2.5" />
                        {t('submittedAt')} {formatDate(event.submitted, locale, 'medium')}
                      </span>
                      {statusOf(event.id) === 'pending' && (
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setDialog({kind: 'reject', id: event.id, type: 'event'})} className="h-7 rounded-md border border-line px-2 text-[8px] font-medium text-muted transition hover:border-rose-500/30 hover:text-rose-500">
                            {t('requestChanges')}
                          </button>
                          <button type="button" onClick={() => setDialog({kind: 'approve', id: event.id, type: 'event'})} className="flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2 text-[8px] font-semibold text-white transition hover:bg-emerald-700">
                            <Check className="size-3" />
                            {t('approve')}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : partners.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {partners.map((partner) => (
                <article key={partner.id} className="rounded-xl border border-line bg-surface p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                      <Building2 className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-[11px] font-semibold text-ink">{pick(partner.company, locale)}</h3>
                          <p className="mt-0.5 text-[8px] text-muted-2">{pick(partner.type, locale)} · {pick(partner.city, locale)}</p>
                        </div>
                        <StatusPill
                          label={statusOf(partner.id) === 'pending' ? t('awaiting') : statusOf(partner.id) === 'approved' ? t('approvedTab') : t('rejectedTab')}
                          status={statusOf(partner.id) === 'approved' ? 'approved' : statusOf(partner.id) === 'rejected' ? 'rejected' : 'pending'}
                        />
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-[8px]">
                        <div>
                          <p className="text-muted-2">{t('contact')}</p>
                          <p className="mt-0.5 truncate font-medium text-ink">{pick(partner.contact, locale)}</p>
                        </div>
                        <div>
                          <p className="text-muted-2">{t('history')}</p>
                          <p className="mt-0.5 font-medium text-ink">{formatNumber(partner.events, locale)} {isFa ? 'رویداد' : 'events'}</p>
                        </div>
                      </div>
                      <p className="mt-2 flex items-center gap-1 font-mono text-[7px] text-muted-2" dir="ltr">
                        {partner.email} · {partner.phone}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2">
                    <span className="flex items-center gap-1 text-[7px] text-muted-2">
                      <Clock3 className="size-2.5" />
                      {t('submittedAt')} {formatDate(partner.submitted, locale, 'medium')}
                    </span>
                    {statusOf(partner.id) === 'pending' && (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setDialog({kind: 'reject', id: partner.id, type: 'partner'})} className="h-7 rounded-md border border-line px-2 text-[8px] font-medium text-muted transition hover:border-rose-500/30 hover:text-rose-500">
                          {t('reject')}
                        </button>
                        <button type="button" onClick={() => setDialog({kind: 'approve', id: partner.id, type: 'partner'})} className="flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2 text-[8px] font-semibold text-white transition hover:bg-emerald-700">
                          <Check className="size-3" />
                          {t('approve')}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Dialog.Root open={dialog !== null} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-lg',
                  dialog?.kind === 'approve' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600',
                )}>
                  {dialog?.kind === 'approve' ? <ShieldCheck className="size-4" /> : <X className="size-4" />}
                </span>
                <div>
                  <Dialog.Title className="text-[13px] font-bold">{dialogTitle}</Dialog.Title>
                  <Dialog.Description className="mt-0.5 text-[9px] leading-4 text-slate-500">
                    {dialog?.kind === 'approve' ? t('approveText') : t('rejectSubtitle')}
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            {currentItem && (
              <div className="mt-3 rounded-lg bg-slate-50 px-2.5 py-2">
                <p className="truncate text-[10px] font-semibold">
                  {'title' in currentItem ? pick(currentItem.title, locale) : pick(currentItem.company, locale)}
                </p>
                <p className="mt-0.5 text-[8px] text-slate-500">
                  {'title' in currentItem ? pick(currentItem.organizer, locale) : pick(currentItem.contact, locale)}
                </p>
              </div>
            )}

            {dialog?.kind === 'reject' && (
              <label className="mt-3 block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('rejectReason')}</span>
                <textarea
                  value={reason}
                  onChange={(event) => { setReason(event.target.value); setReasonError(false); }}
                  placeholder={t('rejectPlaceholder')}
                  className={cn(
                    'min-h-24 w-full resize-y rounded-lg border bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400',
                    reasonError ? 'border-rose-400' : 'border-slate-200',
                  )}
                />
                {reasonError && <span className="mt-1 block text-[8px] text-rose-600">{t('reasonRequired')}</span>}
              </label>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={confirm}
                className={cn(
                  'flex h-8 items-center gap-1 rounded-lg px-3 text-[9px] font-semibold text-white transition',
                  dialog?.kind === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700',
                )}
              >
                {dialog?.kind === 'approve' ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                {dialog?.kind === 'approve' ? t('approve') : t('confirmReject')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function EmptyState() {
  const t = useTranslations('Admin');
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
        <Check className="size-5" />
      </span>
      <p className="mt-3 text-[11px] font-semibold text-ink">{t('noApprovals')}</p>
      <p className="mt-1 text-[9px] text-muted">{t('noApprovalsText')}</p>
    </div>
  );
}
