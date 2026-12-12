'use client';

import {useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {CheckCircle2, Loader2, LockKeyhole, Send} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export function ContactForm() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Static');
  const [sent, setSent] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, {
          message: locale === 'fa' ? 'نام خود را وارد کنید.' : 'Please enter your name.',
        }),
        email: z.string().trim().email({
          message: locale === 'fa' ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email.',
        }),
        subject: z.string().min(1),
        message: z.string().trim().min(10, {
          message:
            locale === 'fa'
              ? 'پیام باید حداقل ۱۰ کاراکتر باشد.'
              : 'Message must be at least 10 characters.',
        }),
      }),
    [locale],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: {errors, isSubmitting},
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {name: '', email: '', subject: 'tickets', message: ''},
  });

  async function onSubmit() {
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-surface p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
          <CheckCircle2 className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-xl font-bold text-ink">{t('formSuccessTitle')}</h2>
        <p className="mt-2 max-w-sm text-[11px] leading-6 text-muted">{t('formSuccessText')}</p>
        <button
          type="button"
          onClick={() => {
            reset();
            setSent(false);
          }}
          className="btn-base btn-outline mt-5 !h-9 !text-[10px]"
        >
          {t('formAnother')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-line bg-surface p-5 sm:p-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label-base">{t('formName')}</label>
          <input
            id="contact-name"
            autoComplete="name"
            className={cn('input-base', errors.name && 'input-error')}
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
          {errors.name && <p className="mt-1.5 text-[10px] text-rose-400">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="contact-email" className="label-base">{t('formEmail')}</label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className={cn('input-base text-start', errors.email && 'input-error')}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email && <p className="mt-1.5 text-[10px] text-rose-400">{errors.email.message}</p>}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-subject" className="label-base">{t('formSubject')}</label>
        <select id="contact-subject" className="input-base" {...register('subject')}>
          <option value="tickets">{t('contactTickets')}</option>
          <option value="partners">{t('contactPartners')}</option>
          <option value="press">{t('contactPress')}</option>
          <option value="other">{locale === 'fa' ? 'موضوع دیگر' : 'Something else'}</option>
        </select>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="label-base">{t('formMessage')}</label>
        <textarea
          id="contact-message"
          rows={6}
          className={cn('input-base resize-none', errors.message && 'input-error')}
          aria-invalid={Boolean(errors.message)}
          placeholder={
            locale === 'fa'
              ? 'هر جزئیاتی که کمک می‌کند سریع‌تر پاسخ دهیم…'
              : 'Anything that helps us reply faster…'
          }
          {...register('message')}
        />
        {errors.message && <p className="mt-1.5 text-[10px] text-rose-400">{errors.message.message}</p>}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-[9px] text-muted-2">
          <LockKeyhole className="size-3" />
          {locale === 'fa' ? 'پیام شما محرمانه می‌ماند.' : 'Your message stays private.'}
        </p>
        <button type="submit" disabled={isSubmitting} className="btn-base btn-primary !h-10 !text-[11px]">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4 rtl:-scale-x-100" />}
          {t('formSend')}
        </button>
      </div>
    </form>
  );
}
