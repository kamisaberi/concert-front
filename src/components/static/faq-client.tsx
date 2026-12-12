'use client';

import * as Accordion from '@radix-ui/react-accordion';
import {ChevronDown, LifeBuoy, Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {faqItems} from '@/data/static-content';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

type Filter = 'all' | (typeof faqItems)[number]['category'];

export function FaqClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Static');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const categories: {key: Filter; label: string}[] = [
    {key: 'all', label: locale === 'fa' ? 'همه' : 'All'},
    {key: 'tickets', label: locale === 'fa' ? 'بلیت‌ها' : 'Tickets'},
    {key: 'payments', label: locale === 'fa' ? 'پرداخت' : 'Payments'},
    {key: 'refunds', label: locale === 'fa' ? 'بازگشت وجه' : 'Refunds'},
    {key: 'venues', label: locale === 'fa' ? 'سالن‌ها' : 'Venues'},
  ];

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return faqItems.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!normalized) return true;
      return (
        pick(item.question, locale).toLowerCase().includes(normalized) ||
        pick(item.answer, locale).toLowerCase().includes(normalized)
      );
    });
  }, [query, filter, locale]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-zinc-600" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input-base ps-9"
              placeholder={t('searchFaq')}
              aria-label={t('searchFaq')}
              type="search"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={locale === 'fa' ? 'پاک کردن جستجو' : 'Clear search'}
                className="absolute inset-y-0 end-3 my-auto flex size-5 items-center justify-center rounded-full bg-white/10 text-zinc-400 hover:text-white"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
          <span className="shrink-0 px-1 text-[10px] text-muted-2">
            {formatNumber(visible.length, locale)} {locale === 'fa' ? 'پاسخ' : 'answers'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {categories.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setFilter(category.key)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-[10px] font-medium transition',
                filter === category.key
                  ? 'bg-white text-zinc-950'
                  : 'border border-white/10 text-muted hover:border-white/25 hover:text-ink',
              )}
            >
              {category.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/10 py-14 text-center">
            <LifeBuoy className="mx-auto size-7 text-zinc-700" />
            <p className="mt-3 text-sm font-semibold text-ink">{t('faqEmpty')}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="btn-base btn-outline mt-4 !h-9 !text-[10px]"
            >
              {locale === 'fa' ? 'پاک کردن فیلترها' : 'Clear filters'}
            </button>
          </div>
        ) : (
          <Accordion.Root type="single" collapsible className="mt-5 space-y-2.5">
            {visible.map((item) => (
              <Accordion.Item
                key={item.id}
                value={item.id}
                className="group overflow-hidden rounded-2xl border border-line bg-surface transition data-[state=open]:border-rose-400/25"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="flex w-full items-center justify-between gap-4 px-4 py-4 text-start outline-none sm:px-5">
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[.03] text-[8px] font-mono text-zinc-500 group-data-[state=open]:border-rose-400/25 group-data-[state=open]:bg-rose-500/10 group-data-[state=open]:text-rose-300">
                        {String(faqItems.findIndex((faq) => faq.id === item.id) + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[12px] font-semibold leading-6 text-ink">
                        {pick(item.question, locale)}
                      </span>
                    </span>
                    <ChevronDown className="size-4 shrink-0 text-zinc-500 transition-transform duration-200 group-data-[state=open]:rotate-180 group-data-[state=open]:text-rose-300" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden">
                  <div className="border-t border-line-soft px-4 pb-4 pt-3.5 ps-12 text-[11px] leading-7 text-muted sm:px-5 sm:ps-[52px]">
                    {pick(item.answer, locale)}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.09] to-transparent p-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
            <LifeBuoy className="size-4.5" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-ink">{t('faqStillNeed')}</h2>
          <p className="mt-1.5 text-[10px] leading-6 text-muted">{t('faqStillNeedText')}</p>
          <Link href="/contact" className="btn-base btn-primary mt-4 w-full !h-9 !text-[10px]">
            {t('faqContact')}
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
            {locale === 'fa' ? 'موضوعات پرجستجو' : 'Popular topics'}
          </p>
          <ul className="mt-3 space-y-1.5 text-[10px]">
            {[
              {label: locale === 'fa' ? 'زمان رزرو صندلی' : 'Seat hold timer', value: 'tickets'},
              {label: locale === 'fa' ? 'پرداخت ناموفق' : 'Failed payments', value: 'payments'},
              {label: locale === 'fa' ? 'لغو رویداد' : 'Event cancellation', value: 'refunds'},
              {label: locale === 'fa' ? 'رده سنی' : 'Age limits', value: 'venues'},
            ].map((topic) => (
              <li key={topic.label}>
                <button
                  type="button"
                  onClick={() => {
                    setFilter(topic.value as Filter);
                    setQuery('');
                  }}
                  className="w-full rounded-lg px-2.5 py-2 text-start text-zinc-400 transition hover:bg-white/[.04] hover:text-white"
                >
                  {topic.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[10px] font-semibold text-ink">
            {locale === 'fa' ? 'ساعات پاسخگویی' : 'Support hours'}
          </p>
          <p className="mt-2 text-[9px] leading-5 text-muted">
            {locale === 'fa'
              ? 'شنبه تا چهارشنبه ۹:۳۰ تا ۱۹ · پنجشنبه تا ۱۴'
              : 'Sat–Wed 9:30–19:00 · Thu until 14:00'}
          </p>
          <a href="tel:02126303000" className="mt-2 block font-mono text-[11px] text-rose-300" dir="ltr">
            021-26303000
          </a>
        </div>
      </aside>
    </div>
  );
}
