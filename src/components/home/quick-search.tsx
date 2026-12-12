'use client';

import {CalendarDays, MapPin, Search, Shapes} from 'lucide-react';
import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {categories, cities} from '@/data/catalog';
import {pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export function QuickSearch() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Home');
  const router = useRouter();
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('tehran');
  const [date, setDate] = useState('');

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (city) params.set('city', city);
    if (date) params.set('date', date);
    router.push(`/${locale}/events${params.size ? `?${params.toString()}` : ''}`);
  }

  const fieldClass =
    'w-full appearance-none bg-transparent text-[13px] font-medium text-ink outline-none';

  return (
    <div className="relative z-20 -mt-16 sm:-mt-20">
      <div className="container-page">
        <form
          onSubmit={submit}
          className="glass-panel grid grid-cols-1 gap-0 overflow-hidden rounded-2xl shadow-float sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_auto]"
        >
          <label className="group relative flex items-center gap-3 border-b border-line px-4 py-4 sm:border-e lg:border-b-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
              <Shapes className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-2">
                {t('categoryLabel')}
              </span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={`${fieldClass} mt-1 cursor-pointer`}
                aria-label={t('categoryLabel')}
              >
                <option value="" className="bg-[#151519]">{t('anyCategory')}</option>
                {categories.map((item) => (
                  <option key={item.slug} value={item.category} className="bg-[#151519]">
                    {pick(item.name, locale)}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="group relative flex items-center gap-3 border-b border-line px-4 py-4 sm:border-b-0 lg:border-e">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-300">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-2">
                {t('cityLabel')}
              </span>
              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className={`${fieldClass} mt-1 cursor-pointer`}
                aria-label={t('cityLabel')}
              >
                {cities.map((item) => (
                  <option key={item.key} value={item.key} className="bg-[#151519]">
                    {pick(item.name, locale)}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="group relative flex items-center gap-3 border-b border-line px-4 py-4 sm:border-e lg:border-b-0 lg:border-e-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
              <CalendarDays className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-2">
                {t('dateLabel')}
              </span>
              <select
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={`${fieldClass} mt-1 cursor-pointer`}
                aria-label={t('dateLabel')}
              >
                <option value="" className="bg-[#151519]">{t('anyDate')}</option>
                <option value="this-week" className="bg-[#151519]">
                  {locale === 'fa' ? 'این هفته' : 'This week'}
                </option>
                <option value="weekend" className="bg-[#151519]">
                  {locale === 'fa' ? 'آخر هفته' : 'This weekend'}
                </option>
                <option value="this-month" className="bg-[#151519]">
                  {locale === 'fa' ? 'این ماه' : 'This month'}
                </option>
              </select>
            </span>
          </label>

          <button
            type="submit"
            className="btn-base btn-primary min-h-[66px] !rounded-none text-[13px] sm:col-span-2 lg:col-span-1 lg:min-w-32"
          >
            <Search className="size-4" />
            {t('searchBtn')}
          </button>
        </form>
        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-zinc-600 sm:justify-start">
          <span className="size-1 rounded-full bg-emerald-400" />
          {locale === 'fa'
            ? '۲۴ رویداد در ۶ شهر — به‌روزرسانی زنده'
            : '24 events across 6 cities — updated live'}
        </p>
      </div>
    </div>
  );
}
