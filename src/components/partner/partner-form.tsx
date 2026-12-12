'use client';

import {useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {ArrowLeft, ArrowRight, CheckCircle2, Loader2, Send} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {cities} from '@/data/catalog';
import {pick, toEnglishDigits} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

type FormValues = {
  partnerType: 'organizer' | 'venue' | 'producer';
  companyName: string;
  contactName: string;
  mobile: string;
  email: string;
  city: string;
  website: string;
  about: string;
  expectation: string;
  agree: boolean;
};

export function PartnerForm() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Partner');
  const [sent, setSent] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        partnerType: z.enum(['organizer', 'venue', 'producer']),
        companyName: z.string().trim().min(2, {message: t('errorCompany')}),
        contactName: z.string().trim().min(2, {
          message: locale === 'fa' ? 'نام و نام خانوادگی را وارد کنید.' : 'Enter your full name.',
        }),
        mobile: z
          .string()
          .trim()
          .refine((value) => /^09\d{9}$/.test(toEnglishDigits(value)), {message: t('errorMobile')}),
        email: z.string().trim().email({message: t('errorEmail')}),
        city: z.string().min(1),
        website: z.string(),
        about: z.string().trim().min(20, {message: t('errorAbout')}),
        expectation: z.string().min(1),
        agree: z.boolean().refine((value) => value, {
          message: locale === 'fa' ? 'پذیرش شرایط الزامی است.' : 'Please accept the terms.',
        }),
      }),
    [locale, t],
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: {errors, isSubmitting},
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      partnerType: 'organizer',
      companyName: '',
      contactName: '',
      mobile: '',
      email: '',
      city: 'tehran',
      website: '',
      about: '',
      expectation: 'under-5k',
      agree: false,
    },
  });

  const partnerType = watch('partnerType');

  async function onSubmit() {
    await new Promise((resolve) => window.setTimeout(resolve, 1100));
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-surface p-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-bold text-ink">{t('successTitle')}</h2>
        <p className="mt-3 max-w-sm text-[11px] leading-6 text-muted">{t('successText')}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-base btn-primary !h-9 !text-[10px]">
            {t('backHome')}
          </Link>
          <Link href="/organizer" className="btn-base btn-outline !h-9 !text-[10px]">
            {locale === 'fa' ? 'پیش‌نمایش پورتال' : 'Preview the portal'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
      noValidate
    >
      <div>
        <span className="label-base">{t('partnerType')}</span>
        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              {value: 'organizer' as const, label: t('organizer')},
              {value: 'venue' as const, label: t('venue')},
              {value: 'producer' as const, label: t('producer')},
            ]
          ).map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-[10px] transition',
                partnerType === option.value
                  ? 'border-rose-400/40 bg-rose-500/[.07] text-ink'
                  : 'border-line bg-surface-2 text-muted hover:border-white/20',
              )}
            >
              <input type="radio" value={option.value} className="accent-rose-500" {...register('partnerType')} />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="partner-company" className="label-base">{t('companyName')}</label>
          <input
            id="partner-company"
            className={cn('input-base', errors.companyName && 'input-error')}
            aria-invalid={Boolean(errors.companyName)}
            {...register('companyName')}
          />
          {errors.companyName && <p className="mt-1.5 text-[10px] text-rose-400">{errors.companyName.message}</p>}
        </div>
        <div>
          <label htmlFor="partner-contact" className="label-base">{t('contactName')}</label>
          <input
            id="partner-contact"
            autoComplete="name"
            className={cn('input-base', errors.contactName && 'input-error')}
            aria-invalid={Boolean(errors.contactName)}
            {...register('contactName')}
          />
          {errors.contactName && <p className="mt-1.5 text-[10px] text-rose-400">{errors.contactName.message}</p>}
        </div>
        <div>
          <label htmlFor="partner-mobile" className="label-base">{t('mobile')}</label>
          <input
            id="partner-mobile"
            type="tel"
            dir="ltr"
            inputMode="tel"
            className={cn('input-base text-start', errors.mobile && 'input-error')}
            aria-invalid={Boolean(errors.mobile)}
            placeholder="09xxxxxxxxx"
            {...register('mobile')}
          />
          {errors.mobile && <p className="mt-1.5 text-[10px] text-rose-400">{errors.mobile.message}</p>}
        </div>
        <div>
          <label htmlFor="partner-email" className="label-base">{t('email')}</label>
          <input
            id="partner-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className={cn('input-base text-start', errors.email && 'input-error')}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email && <p className="mt-1.5 text-[10px] text-rose-400">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="partner-city" className="label-base">{t('city')}</label>
          <select id="partner-city" className="input-base" {...register('city')}>
            {cities.map((city) => (
              <option key={city.key} value={city.key}>
                {pick(city.name, locale)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="partner-website" className="label-base">
            {t('website')} <span className="text-muted-2">({locale === 'fa' ? 'اختیاری' : 'optional'})</span>
          </label>
          <input
            id="partner-website"
            dir="ltr"
            className="input-base text-start"
            placeholder="instagram.com/yourbrand"
            {...register('website')}
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="partner-about" className="label-base">{t('about')}</label>
        <textarea
          id="partner-about"
          rows={4}
          className={cn('input-base resize-none', errors.about && 'input-error')}
          aria-invalid={Boolean(errors.about)}
          placeholder={t('aboutPlaceholder')}
          {...register('about')}
        />
        {errors.about && <p className="mt-1.5 text-[10px] text-rose-400">{errors.about.message}</p>}
      </div>

      <div className="mt-4">
        <label htmlFor="partner-expectation" className="label-base">{t('expectation')}</label>
        <select id="partner-expectation" className="input-base" {...register('expectation')}>
          <option value="under-5k">{t('volume1')}</option>
          <option value="5k-25k">{t('volume2')}</option>
          <option value="25k-100k">{t('volume3')}</option>
          <option value="100k-plus">{t('volume4')}</option>
        </select>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-surface-2 accent-rose-500"
          aria-invalid={Boolean(errors.agree)}
          {...register('agree')}
        />
        <span className="text-[9px] leading-5 text-muted">
          {t('agree')}{' '}
          <Link href="/terms" className="text-rose-300 underline decoration-rose-400/30 underline-offset-2">
            {locale === 'fa' ? 'قوانین همکاری' : 'partnership terms'}
          </Link>
        </span>
      </label>
      {errors.agree && <p className="mt-1.5 text-[9px] text-rose-400">{errors.agree.message}</p>}

      <button type="submit" disabled={isSubmitting} className="btn-base btn-primary mt-5 w-full !py-3">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4 rtl:-scale-x-100" />}
        {t('submit')}
      </button>
      <p className="mt-2.5 text-center text-[8px] text-zinc-700">
        {locale === 'fa' ? 'اطلاعات شما فقط برای بررسی درخواست استفاده می‌شود.' : 'Your details are only used to review this application.'}
      </p>
    </form>
  );
}
