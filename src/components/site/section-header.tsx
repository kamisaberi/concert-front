import type {ReactNode} from 'react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  href,
  action,
  locale,
  className,
  align = 'between',
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  action?: string;
  locale?: AppLocale;
  className?: string;
  align?: 'between' | 'center';
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'mb-7 flex flex-col gap-4 sm:mb-9',
        align === 'between'
          ? 'sm:flex-row sm:items-end sm:justify-between'
          : 'items-center text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="section-heading">{title}</h2>
        {subtitle && (
          <p className="mt-2.5 text-sm leading-7 text-muted">{subtitle}</p>
        )}
      </div>
      {children}
      {href && action && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink"
        >
          {action}
          {locale === 'fa' ? (
            <ArrowLeft className="size-4 transition group-hover:-translate-x-0.5" />
          ) : (
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          )}
        </Link>
      )}
    </div>
  );
}
