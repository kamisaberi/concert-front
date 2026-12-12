import Image from 'next/image';
import type {Metadata} from 'next';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Handshake,
  LineChart,
  MapPin,
  Phone,
  Quote,
  Rocket,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PartnerForm} from '@/components/partner/partner-form';
import {venues} from '@/data/catalog';
import {pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Partner'});
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `/${locale}/partner`,
      languages: {fa: '/fa/partner', en: '/en/partner'},
    },
    openGraph: {
      title: t('title'),
      description: t('subtitle'),
      images: ['/images/og-default.jpg'],
    },
  };
}

export default async function PartnerPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Partner'});
  const isFa = locale === 'fa';

  const benefits = [
    {
      title: t('benefit1Title'),
      text: t('benefit1Text'),
      icon: Users,
      tone: 'border-rose-500/20 bg-rose-500/10 text-rose-300',
    },
    {
      title: t('benefit2Title'),
      text: t('benefit2Text'),
      icon: Ticket,
      tone: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
    },
    {
      title: t('benefit3Title'),
      text: t('benefit3Text'),
      icon: Wallet,
      tone: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
    },
    {
      title: t('benefit4Title'),
      text: t('benefit4Text'),
      icon: BarChart3,
      tone: 'border-sky-500/20 bg-sky-500/10 text-sky-300',
    },
  ];

  const steps = [
    {title: t('step1'), text: t('step1Text'), icon: Handshake, meta: isFa ? '۲ روز کاری' : '2 business days'},
    {title: t('step2'), text: t('step2Text'), icon: CalendarCheck2, meta: isFa ? '۲۰ دقیقه' : '20 minutes'},
    {title: t('step3'), text: t('step3Text'), icon: Rocket, meta: isFa ? 'فوری' : 'Instant'},
    {title: t('step4'), text: t('step4Text'), icon: Wallet, meta: isFa ? 'تسویه هفتگی' : 'Weekly payouts'},
  ];

  const stats = [
    {value: t('stat1'), label: t('stat1Label'), icon: Users},
    {value: t('stat2'), label: t('stat2Label'), icon: ShieldCheck},
    {value: t('stat3'), label: t('stat3Label'), icon: Ticket},
  ];

  const featuredVenues = venues.slice(0, 5);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: isFa ? 'همکاری با آریوتیک' : 'Partner with Aryotik',
    description: t('subtitle'),
    provider: {'@type': 'Organization', name: 'Aryotik', url: `https://aryotik.com/${locale}`},
    areaServed: isFa ? 'ایران' : 'Iran',
    serviceType: isFa ? 'بلیت‌فروشی و مدیریت رویداد' : 'Event ticketing and management',
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData)}}
      />

      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.14),transparent_55%)]" />
        <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1.08fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow">
              <Sparkles className="size-3.5" />
              {t('eyebrow')}
            </p>
            <h1 className="section-heading mt-4 max-w-xl !text-[clamp(2.2rem,4.6vw,3.8rem)]">
              {t('title')}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] font-medium leading-8 text-zinc-300">
              {t('subtitle')}
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              <a href="#apply" className="btn-base btn-primary">
                {t('cta')}
                {isFa ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
              </a>
              <Link href="/support" className="btn-base btn-outline">
                {t('supportPrompt')} · {t('supportLink')}
              </Link>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="rounded-2xl border border-line bg-surface/80 p-3.5">
                    <Icon className="size-4 text-rose-300/80" />
                    <p className="mt-2.5 font-display text-2xl font-bold tracking-tight text-ink">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[9px] text-muted">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="mk-media relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/10">
              <Image
                src="/images/hero-concert.jpg"
                alt={isFa ? 'جمعیت یک کنسرت فروش‌رفته در آریوتیک' : 'A sold-out Aryotik concert crowd'}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/45">
                    {isFa ? 'فروش‌رفته در ۳۶ ساعت' : 'Sold out in 36 hours'}
                  </p>
                  <p className="mt-1.5 font-display text-xl font-bold text-white">
                    {isFa ? 'شب‌های سینمای ایران' : 'Nights of Iranian cinema'}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur">
                  <Ticket className="size-4" />
                </span>
              </div>
            </div>

            <div className="absolute -bottom-6 start-4 hidden max-w-[260px] items-start gap-3 rounded-2xl border border-white/10 bg-[#151519]/95 p-4 shadow-float backdrop-blur-xl sm:flex">
              <Quote className="mt-0.5 size-4 shrink-0 text-rose-300" />
              <div>
                <p className="text-[10px] leading-5 text-zinc-300">{t('quote')}</p>
                <p className="mt-2 text-[8px] text-zinc-500">{t('quoteAuthor')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line-soft bg-[#0b0b0e]">
        <div className="container-page flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-600">
            {isFa ? 'همراه با سالن‌ها و برندهای فرهنگی' : 'Trusted by cultural venues and brands'}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {featuredVenues.map((venue) => (
              <span key={venue.slug} className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
                <Building2 className="size-3.5 text-zinc-700" />
                {pick(venue.name, locale)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="max-w-2xl">
          <p className="eyebrow">{isFa ? 'چرا آریوتیک' : 'Why Aryotik'}</p>
          <h2 className="section-heading mt-3">
            {isFa ? 'بلیت‌فروشی، بدون اصطکاک' : 'Ticketing without the friction'}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            {isFa
              ? 'از نقشه صندلی و قیمت‌گذاری رده‌ای تا تسویه شبا و تحلیل فروش؛ همه ابزارها در یک پنل روشن و سریع.'
              : 'From seat maps and tiered pricing to Sheba settlements and live sales analytics, every tool lives in one fast, clean workspace.'}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-white/20"
              >
                <span className={`flex size-11 items-center justify-center rounded-xl border ${benefit.tone}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-ink">{benefit.title}</h3>
                <p className="mt-2 text-[11px] leading-6 text-muted">{benefit.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line-soft bg-[#0b0b0e] py-14">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">{isFa ? 'چطور کار می‌کند' : 'How it works'}</p>
              <h2 className="section-heading mt-3">{t('howTitle')}</h2>
            </div>
            <p className="max-w-sm text-[11px] leading-6 text-muted">
              {isFa
                ? 'بدون قرارداد پیچیده، بدون تماس‌های تکراری. تیم ما از اولین درخواست تا شب اجرا همراه شماست.'
                : 'No complicated contracts, no back-and-forth. Our team stays with you from the first application to show night.'}
            </p>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="relative rounded-2xl border border-line bg-surface p-5">
                  <span className="absolute end-4 top-4 font-mono text-[10px] text-zinc-700">
                    0{index + 1}
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[11px] leading-6 text-muted">{step.text}</p>
                  <p className="mt-4 flex items-center gap-1.5 border-t border-line-soft pt-3 text-[9px] text-zinc-500">
                    <Clock3 className="size-3" />
                    {step.meta}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: isFa ? 'پرداخت امن شاپرک' : 'Secure Shaparak checkout',
                text: isFa ? 'سازگار با همه کارت‌های بانکی ایران.' : 'Works with every Iranian bank card.',
              },
              {
                icon: LineChart,
                title: isFa ? 'تحلیل زنده فروش' : 'Live sales analytics',
                text: isFa ? 'درصد اشغال، منبع فروش و سرعت فروش.' : 'Occupancy, sales sources and velocity.',
              },
              {
                icon: BadgeCheck,
                title: isFa ? 'پشتیبانی واقعی' : 'Real human support',
                text: isFa ? 'یک مدیر حساب اختصاصی برای هر همکار.' : 'A dedicated account manager for every partner.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-[9px] leading-5 text-muted">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="apply" className="container-page scroll-mt-24 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          <div>
            <p className="eyebrow">{isFa ? 'درخواست همکاری' : 'Partner application'}</p>
            <h2 className="section-heading mt-3">{t('formTitle')}</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{t('formSubtitle')}</p>
            <div className="mt-6">
              <PartnerForm />
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.1] to-transparent p-5">
              <Quote className="size-5 text-rose-300" />
              <p className="mt-3 text-[12px] leading-7 text-zinc-200">{t('quote')}</p>
              <p className="mt-3 text-[9px] text-zinc-500">{t('quoteAuthor')}</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="text-sm font-bold text-ink">
                {isFa ? 'بعد از ارسال چه می‌شود؟' : 'What happens next?'}
              </h3>
              <ul className="mt-3 space-y-3">
                {[
                  isFa ? 'بررسی درخواست توسط تیم همکاری‌ها' : 'Partnerships team reviews your application',
                  isFa ? 'تماس ۱۵ دقیقه‌ای برای آشنایی' : 'A 15-minute intro call',
                  isFa ? 'دسترسی به پنل برگزارکننده و راه‌اندازی' : 'Organizer workspace access and onboarding',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[10px] leading-5 text-muted">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="text-sm font-bold text-ink">{t('supportPrompt')}</h3>
              <p className="mt-1.5 text-[10px] leading-6 text-muted">
                {isFa
                  ? 'دوست دارید قبل از فرم با تیم ما صحبت کنید؟ تماس واتساپ یا تلفن.'
                  : 'Would you rather talk before applying? Reach us on WhatsApp or phone.'}
              </p>
              <div className="mt-3 space-y-2 text-[10px]">
                <a
                  href="tel:02126303000"
                  className="flex items-center gap-2 text-zinc-300 transition hover:text-rose-300"
                  dir="ltr"
                >
                  <Phone className="size-3.5 text-zinc-600" />
                  021-26303000
                </a>
                <a
                  href="mailto:partners@aryotik.com"
                  className="flex items-center gap-2 text-zinc-300 transition hover:text-rose-300"
                  dir="ltr"
                >
                  <MapPin className="size-3.5 text-zinc-600" />
                  partners@aryotik.com
                </a>
              </div>
              <Link href="/support" className="btn-base btn-outline mt-4 w-full !h-9 !text-[10px]">
                {t('supportLink')}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="mk-media relative overflow-hidden rounded-3xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.1] via-[#141419] to-[#141419] p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute inset-0 spotlight-glow" />
          <div className="relative mx-auto max-w-xl">
            <p className="eyebrow justify-center">{isFa ? 'آماده‌اید؟' : 'Ready when you are'}</p>
            <h2 className="section-heading mt-3 !text-white">
              {isFa ? 'شب بعدی شهر را با هم پر کنیم' : "Let's fill the city's next night"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-zinc-300">
              {isFa
                ? 'درخواست شما کمتر از دو دقیقه وقت می‌گیرد. بقیه‌اش با ما.'
                : 'Your application takes under two minutes. We will handle the rest.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <a href="#apply" className="btn-base btn-primary">
                {t('cta')}
                {isFa ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
              </a>
              <Link
                href="/organizer"
                className="btn-base btn-outline !border-white/20 !text-white hover:!bg-white/10"
              >
                {isFa ? 'پیش‌نمایش پنل برگزارکننده' : 'Preview the organizer panel'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
