import type {ReactNode} from 'react';
import {ArrowDownRight, ArrowUpRight, TrendingUp, type LucideIcon} from 'lucide-react';
import {cn} from '@/lib/cn';
import {formatMonthDay, formatNumber, formatPercent, formatToman, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {LocalizedText} from '@/lib/types';

const kpiTones = {
  rose: 'bg-rose-500/10 text-rose-500',
  sky: 'bg-sky-500/10 text-sky-500',
  emerald: 'bg-emerald-500/10 text-emerald-500',
  amber: 'bg-amber-500/10 text-amber-500',
  violet: 'bg-violet-500/10 text-violet-500',
  indigo: 'bg-indigo-500/10 text-indigo-500',
} as const;

export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-rose-500">
            <span className="h-px w-4 bg-rose-400" />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold tracking-tight text-ink">
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-2xl text-[10px] leading-5 text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  note,
  change,
  icon: Icon,
  tone = 'rose',
  invertTrend = false,
  locale = 'fa',
}: {
  label: string;
  value: string;
  note?: string;
  change?: number;
  icon: LucideIcon;
  tone?: keyof typeof kpiTones;
  invertTrend?: boolean;
  locale?: AppLocale;
}) {
  const positive = invertTrend ? (change ?? 0) <= 0 : (change ?? 0) >= 0;
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <div className="flex items-start justify-between gap-2">
        <span className={cn('flex size-8 items-center justify-center rounded-lg', kpiTones[tone])}>
          <Icon className="size-4" />
        </span>
        {typeof change === 'number' && (
          <span
            className={cn(
              'flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[8px] font-semibold',
              positive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
            )}
          >
            {change >= 0 ? <ArrowUpRight className="size-2.5" /> : <ArrowDownRight className="size-2.5" />}
            {formatPercent(Math.abs(change), locale)}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-[1.35rem] font-bold leading-none tracking-tight text-ink">{value}</p>
      <p className="mt-1.5 text-[9px] font-medium text-muted">{label}</p>
      {note && (
        <p className="mt-1 flex items-center gap-1 text-[8px] text-muted-2">
          <TrendingUp className="size-2.5" />
          {note}
        </p>
      )}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn('rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(15,23,42,.03)]', className)}>
      <div className="flex items-start justify-between gap-3 px-4 pb-2 pt-4">
        <div>
          <h2 className="text-[12px] font-semibold text-ink">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[8px] text-muted-2">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className={cn('px-4 pb-4', bodyClassName)}>{children}</div>
    </section>
  );
}

const chartColors = {
  rose: {line: '#e11d48', fill: '#e11d48'},
  indigo: {line: '#4f46e5', fill: '#6366f1'},
  emerald: {line: '#059669', fill: '#10b981'},
} as const;

export function SalesAreaChart({
  data,
  locale,
  tone = 'rose',
  height = 180,
}: {
  data: {date: string; value: number}[];
  locale: AppLocale;
  tone?: keyof typeof chartColors;
  height?: number;
}) {
  const width = 640;
  const padX = 6;
  const padTop = 12;
  const padBottom = 22;
  const max = Math.max(...data.map((item) => item.value), 1) * 1.08;
  const usableWidth = width - padX * 2;
  const usableHeight = height - padTop - padBottom;
  const points = data.map((item, index) => {
    const x = padX + (index / Math.max(data.length - 1, 1)) * usableWidth;
    const y = padTop + usableHeight - (item.value / max) * usableHeight;
    return {x, y, ...item};
  });
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const area = `${line} L${(padX + usableWidth).toFixed(1)},${(height - padBottom).toFixed(1)} L${padX},${(height - padBottom).toFixed(1)} Z`;
  const color = chartColors[tone];
  const gradientId = `dash-chart-${tone}`;
  const labels = [0, Math.floor((data.length - 1) / 2), data.length - 1];

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{height}}
        role="img"
        aria-label={locale === 'fa' ? 'نمودار فروش' : 'Sales chart'}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color.fill} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color.fill} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={padTop + usableHeight - ratio * usableHeight}
            y2={padTop + usableHeight - ratio * usableHeight}
            stroke="var(--line)"
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={color.line} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {points.map((point) => (
          <g key={point.date}>
            <circle cx={point.x} cy={point.y} r="7" fill="transparent">
              <title>{`${formatMonthDay(point.date, locale)} — ${formatToman(point.value, locale)}`}</title>
            </circle>
            <circle cx={point.x} cy={point.y} r="2" fill={color.line} opacity="0.9" />
          </g>
        ))}
        {labels.map((index) => {
          const point = points[index];
          if (!point) return null;
          const anchor = index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle';
          return (
            <text key={index} x={point.x} y={height - 5} textAnchor={anchor} className="fill-[var(--muted-2)] text-[9px]">
              {formatMonthDay(point.date, locale)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function DonutChart({
  slices,
  locale,
  centerLabel,
  centerValue,
  size = 148,
}: {
  slices: {name: LocalizedText; value: number; color: string}[];
  locale: AppLocale;
  centerLabel: string;
  centerValue: string;
  size?: number;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let cursor = 0;
  const stops = slices.map((slice) => {
    const start = cursor;
    cursor += (slice.value / total) * 100;
    return `${slice.color} ${start}% ${cursor}%`;
  });

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div
        className="relative shrink-0 rounded-full"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(${stops.join(', ')})`,
        }}
      >
        <div className="absolute inset-[14px] flex flex-col items-center justify-center rounded-full bg-surface">
          <span className="font-display text-xl font-bold text-ink">{centerValue}</span>
          <span className="mt-0.5 text-[8px] text-muted-2">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {slices.map((slice) => (
          <li key={slice.name.en} className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-sm" style={{background: slice.color}} />
            <span className="min-w-0 flex-1 truncate text-[9px] text-muted">{pick(slice.name, locale)}</span>
            <span className="font-mono text-[9px] font-semibold text-ink">{formatPercent(slice.value, locale)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const statusTones: Record<string, string> = {
  paid: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  live: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  operational: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  completed: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  settled: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  approved: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  pending: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
  draft: 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400',
  processing: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
  degraded: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
  invited: 'bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400',
  refunded: 'bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400',
  ended: 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400',
  suspended: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400',
  failed: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400',
  rejected: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400',
  inactive: 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400',
};

export function StatusPill({label, status}: {label: string; status?: string}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8px] font-semibold',
        statusTones[status ?? ''] ?? 'border-line bg-surface-2 text-muted',
      )}
    >
      <span className="size-1 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function ProgressBar({
  value,
  tone = 'rose',
  className,
}: {
  value: number;
  tone?: 'rose' | 'emerald' | 'amber' | 'indigo' | 'sky';
  className?: string;
}) {
  const tones = {
    rose: 'bg-rose-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500',
    sky: 'bg-sky-500',
  };
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-3', className)}>
      <div
        className={cn('h-full rounded-full transition-all', tones[tone])}
        style={{width: `${Math.min(100, Math.max(0, value))}%`}}
      />
    </div>
  );
}

export function MiniStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-line bg-surface-2/50 p-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface text-muted">
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[10px] font-semibold text-ink">{value}</p>
        <p className="text-[8px] text-muted-2">{label}</p>
      </div>
    </div>
  );
}

export function formatCompactToman(value: number, locale: AppLocale) {
  return formatToman(value, locale, {compact: true});
}

export function formatInteger(value: number, locale: AppLocale) {
  return formatNumber(value, locale);
}
