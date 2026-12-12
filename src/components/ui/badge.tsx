import type {ReactNode} from 'react';
import {cn} from '@/lib/cn';
import type {EventItem, OrderRecord} from '@/lib/types';

type Tone =
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'gold'
  | 'violet';

const tones: Record<Tone, string> = {
  brand: 'bg-rose-500/12 text-rose-300 border border-rose-500/20',
  success: 'bg-emerald-500/12 text-emerald-300 border border-emerald-500/20',
  warning: 'bg-amber-500/12 text-amber-300 border border-amber-500/20',
  danger: 'bg-red-500/12 text-red-300 border border-red-500/20',
  info: 'bg-sky-500/12 text-sky-300 border border-sky-500/20',
  neutral: 'bg-white/[.06] text-zinc-300 border border-white/10',
  gold: 'bg-amber-400/12 text-amber-300 border border-amber-400/20',
  violet: 'bg-violet-500/12 text-violet-300 border border-violet-500/20',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span className={cn('badge-base', tones[tone], className)}>{children}</span>
  );
}

export function EventStatusBadge({
  event,
  locale,
}: {
  event: EventItem;
  locale: 'fa' | 'en';
}) {
  if (event.status === 'sold-out') {
    return <Badge tone="danger">{locale === 'fa' ? 'تکمیل ظرفیت' : 'Sold out'}</Badge>;
  }
  if (event.status === 'coming-soon') {
    return (
      <Badge tone="info">
        {locale === 'fa' ? 'به‌زودی' : 'Coming soon'}
      </Badge>
    );
  }
  if (event.status === 'past') {
    return <Badge tone="neutral">{locale === 'fa' ? 'پایان‌یافته' : 'Ended'}</Badge>;
  }
  const remaining = event.tiers.reduce((sum, tier) => sum + tier.remaining, 0);
  if (remaining < 30) {
    return (
      <Badge tone="warning">
        {locale === 'fa' ? 'آخرین بلیت‌ها' : 'Last tickets'}
      </Badge>
    );
  }
  return <Badge tone="success">{locale === 'fa' ? 'در حال فروش' : 'On sale'}</Badge>;
}

export function OrderStatusBadge({
  status,
  locale,
}: {
  status: OrderRecord['status'] | 'paid' | 'refunded' | 'pending' | 'failed';
  locale: 'fa' | 'en';
}) {
  const labels = {
    paid: locale === 'fa' ? 'پرداخت موفق' : 'Paid',
    refunded: locale === 'fa' ? 'بازگشت وجه' : 'Refunded',
    pending: locale === 'fa' ? 'در انتظار' : 'Pending',
    failed: locale === 'fa' ? 'ناموفق' : 'Failed',
  };
  const tone: Record<typeof status, Tone> = {
    paid: 'success',
    refunded: 'neutral',
    pending: 'warning',
    failed: 'danger',
  };
  return (
    <Badge tone={tone[status]}>
      <span className="size-1.5 rounded-full bg-current" />
      {labels[status]}
    </Badge>
  );
}
