import type {Metadata} from 'next';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  LifeBuoy,
  ScanLine,
  Search,
  ShieldCheck,
  Ticket,
  UserRound,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {guideSteps} from '@/data/static-content';
import {pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

const stepIcons = {
  search: Search,
  seat: Armchair,
  user: UserRound,
  card: CreditCard,
  scan: ScanLine,
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Static'});
  return {
    title: t('shoppingTitle'),
    alternates: {
      canonical: `/${locale}/guide`,
      languages: {fa: '/fa/guide', en: '/en/guide'},
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Static'});

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.1),transparent_55%)]" />
        <div className="container-page relative py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">{locale === 'fa' ? '۵ قدم تا ورود' : 'Five steps to the door'}</p>
              <h1 className="section-heading mt-4">{t('shoppingTitle')}</h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
                {locale === 'fa'
                  ? 'از پیدا کردن نمایش تا اسکن بلیت دم در — همه‌چیز ساده، سریع و امن.'
                  : 'From finding the show to scanning your ticket at the door — simple, fast and secure.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[9px] text-zinc-500">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-400/[.05] px-3 py-1.5">
                <ShieldCheck className="size-3.5 text-emerald-400" />
                {locale === 'fa' ? 'پرداخت امن شاپرک' : 'Secure Shaparak payment'}
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5">
                <Ticket className="size-3.5 text-rose-300" />
                {locale === 'fa' ? 'بلیت رسمی' : 'Official tickets'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="space-y-3">
          {guideSteps.map((step, index) => {
            const Icon = stepIcons[step.icon as keyof typeof stepIcons] ?? Search;
            return (
              <article
                key={step.title.en}
                className="group relative flex gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-white/20 sm:gap-5 sm:p-6"
              >
                <div className="flex flex-col items-center gap-2">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-rose-300">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-[9px] text-zinc-700">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-ink">{pick(step.title, locale)}</h2>
                  <p className="mt-2 text-[11px] leading-7 text-muted">{pick(step.body, locale)}</p>
                </div>
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
            <div>
              <p className="text-sm font-bold text-ink">
                {locale === 'fa' ? 'آماده‌اید؟' : 'Ready to go?'}
              </p>
              <p className="mt-1 text-[10px] text-muted">
                {locale === 'fa'
                  ? 'نزدیک‌ترین رویدادها را ببینید و اولین رزرو خود را انجام دهید.'
                  : 'Browse upcoming events and make your first reservation.'}
              </p>
            </div>
            <Link href="/events" className="btn-base btn-primary !h-9 !text-[10px]">
              {locale === 'fa' ? 'کاوش رویدادها' : 'Explore events'}
              {locale === 'fa' ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
            </Link>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[10px] font-semibold text-ink">
              {locale === 'fa' ? 'قبل از پرداخت' : 'Before you pay'}
            </p>
            <ul className="mt-3 space-y-2.5 text-[9px] leading-5 text-muted">
              {(locale === 'fa'
                ? [
                    'تاریخ، ساعت و شهر را با دقت بررسی کنید.',
                    'رده سنی و قوانین سالن را بخوانید.',
                    'نام خریدار باید واقعی باشد.',
                    'کد تخفیف را قبل از پرداخت اعمال کنید.',
                  ]
                : [
                    'Double-check the date, time and city.',
                    'Read the age rating and venue rules.',
                    'Use the attendee’s real legal name.',
                    'Apply any promo code before paying.',
                  ]
              ).map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-rose-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.08] to-transparent p-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300">
              <LifeBuoy className="size-4" />
            </span>
            <p className="mt-3 text-[11px] font-bold text-ink">
              {locale === 'fa' ? 'گیر کرده‌اید؟' : 'Stuck somewhere?'}
            </p>
            <p className="mt-1 text-[9px] leading-5 text-muted">
              {locale === 'fa'
                ? 'پشتیبانی واقعی، هر روز ۹ صبح تا ۹ شب.'
                : 'Real support, every day from 9am to 9pm.'}
            </p>
            <Link href="/contact" className="btn-base btn-outline mt-3 w-full !h-8 !text-[9px]">
              {t('faqContact')}
            </Link>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[9px] text-muted-2">{locale === 'fa' ? 'شماره پشتیبانی' : 'Support line'}</p>
            <a href="tel:02126303000" className="mt-1 block font-mono text-sm font-semibold text-ink" dir="ltr">
              021-26303000
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
