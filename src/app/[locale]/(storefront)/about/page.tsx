import Image from 'next/image';
import type {Metadata} from 'next';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {
  accessibilityPoints,
  milestoneData,
  teamMembers,
} from '@/data/static-content';
import {pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Static'});
  return {
    title: t('aboutTitle'),
    description: t('aboutLead'),
    alternates: {
      canonical: `/${locale}/about`,
      languages: {fa: '/fa/about', en: '/en/about'},
    },
  };
}

const values = [
  {key: 'value1', icon: Accessibility, tone: 'text-sky-300 bg-sky-500/10 border-sky-500/20'},
  {key: 'value2', icon: ShieldCheck, tone: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20'},
  {key: 'value3', icon: Sparkles, tone: 'text-amber-300 bg-amber-500/10 border-amber-500/20'},
  {key: 'value4', icon: HeartHandshake, tone: 'text-rose-300 bg-rose-500/10 border-rose-500/20'},
] as const;

export default async function AboutPage({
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
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.12),transparent_55%)]" />
        <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow">{t('aboutEyebrow')}</p>
            <h1 className="section-heading mt-4 max-w-xl !text-[clamp(2.1rem,4.4vw,3.6rem)]">
              {t('aboutTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] font-medium leading-8 text-zinc-300">
              {t('aboutLead')}
            </p>
            <p className="mt-4 max-w-xl text-[12px] leading-7 text-muted">{t('aboutBody')}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="/events" className="btn-base btn-primary">
                {locale === 'fa' ? 'کاوش رویدادها' : 'Explore events'}
                {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
              </Link>
              <Link href="/contact" className="btn-base btn-outline">
                {locale === 'fa' ? 'با ما صحبت کنید' : 'Talk to us'}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="mk-media relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/10">
              <Image
                src="/images/hero-concert.jpg"
                alt={locale === 'fa' ? 'شب کنسرت آریوتیک' : 'A Aryotik concert night'}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.18em] text-white/45">
                    {locale === 'fa' ? 'از ۱۴۰۰ تا امروز' : 'Since 2021'}
                  </p>
                  <p className="mt-1.5 font-display text-xl font-bold text-white">
                    {locale === 'fa' ? 'شب‌هایی که به یاد می‌مانند' : 'Nights worth remembering'}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur">
                  <Ticket className="size-4" />
                </span>
              </div>
            </div>
            <div className="absolute -bottom-6 -start-4 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#151519]/95 p-4 shadow-float backdrop-blur-xl sm:flex">
              <span className="flex size-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <Users className="size-5" />
              </span>
              <div>
                <p className="font-display text-xl font-bold text-white">4.8/5</p>
                <p className="text-[9px] text-zinc-500">
                  {locale === 'fa' ? 'از بیش از ۳۲٬۰۰۰ نظر' : 'from 32,000+ reviews'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line-soft bg-[#0b0b0e]">
        <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4 sm:py-10">
          {[
            {value: t('aboutStat1'), label: t('aboutStat1Label')},
            {value: t('aboutStat2'), label: t('aboutStat2Label')},
            {value: t('aboutStat3'), label: t('aboutStat3Label')},
            {value: t('aboutStat4'), label: t('aboutStat4Label')},
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl font-bold tracking-tight text-white">{stat.value}</p>
              <p className="mt-1.5 text-[10px] text-zinc-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14">
        <div className="max-w-2xl">
          <p className="eyebrow">{locale === 'fa' ? 'اصول ما' : 'Our principles'}</p>
          <h2 className="section-heading mt-3">{t('valuesTitle')}</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'هر تصمیم محصول با این چهار پرسش سنجیده می‌شود: آیا ساده‌تر می‌شود؟ آیا منصفانه‌تر می‌شود؟ آیا برای فرهنگ محلی بهتر است؟ آیا وقتی مشکل پیش می‌آید، کنار مشتری می‌مانیم؟'
              : 'Every product decision is tested against four questions: is it simpler, fairer, better for local culture, and do we stay with the customer when something goes wrong?'}
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div key={value.key} className="rounded-2xl border border-line bg-surface p-5">
                <span className={`flex size-11 items-center justify-center rounded-xl border ${value.tone}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-ink">{t(`${value.key}Title` as never)}</h3>
                <p className="mt-2 text-[11px] leading-6 text-muted">
                  {t(`${value.key}Text` as never)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line-soft bg-[#0b0b0e] py-14">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">{locale === 'fa' ? 'مسیر ما' : 'Our journey'}</p>
            <h2 className="section-heading mt-3">
              {locale === 'fa' ? 'از یک اتاق تا یک میلیون بلیت' : 'From one room to one million tickets'}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-muted">
              {locale === 'fa'
                ? 'رشد ما آرام و عمدی بوده است. هر شهر و هر همکار تازه با همان دقتی شروع شد که روز اول داشتیم.'
                : 'Our growth has been deliberate. Each new city and partner started with the same care as day one.'}
            </p>
            <div className="mt-5 flex items-center gap-2 text-[10px] text-zinc-500">
              <BadgeCheck className="size-4 text-emerald-400" />
              {locale === 'fa' ? 'عضو رسمی اتحادیه کشوری بلیت‌فروشی' : 'Member of the national ticketing association'}
            </div>
          </div>
          <ol className="relative space-y-6 border-s border-white/10 ps-6">
            {milestoneData.map((item) => (
              <li key={item.year} className="relative">
                <span className="absolute -start-[31px] top-1.5 flex size-2.5 items-center justify-center rounded-full border border-rose-400/40 bg-[#0b0b0e]">
                  <span className="size-1 rounded-full bg-rose-400" />
                </span>
                <p className="font-mono text-[10px] text-rose-300">{item.year}</p>
                <h3 className="mt-1 text-sm font-bold text-ink">{pick(item.title, locale)}</h3>
                <p className="mt-1 max-w-lg text-[11px] leading-6 text-muted">{pick(item.text, locale)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="team" className="container-page py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">{locale === 'fa' ? 'تیم' : 'The team'}</p>
            <h2 className="section-heading mt-3">{t('teamTitle')}</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{t('teamSubtitle')}</p>
          </div>
          <Link href="/contact" className="group inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink">
            {locale === 'fa' ? 'فرصت‌های شغلی' : 'Careers'}
            {locale === 'fa' ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
          </Link>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="group rounded-2xl border border-line bg-surface p-5 text-center transition hover:border-white/20">
              <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${member.color} font-display text-lg font-bold text-white shadow-lg`}>
                {member.initials}
              </span>
              <h3 className="mt-4 text-sm font-bold text-ink">{pick(member.name, locale)}</h3>
              <p className="mt-1 text-[10px] text-muted">{pick(member.role, locale)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="accessibility" className="border-t border-line-soft bg-[#0b0b0e] py-14">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">{locale === 'fa' ? 'دسترس‌پذیری' : 'Accessibility'}</p>
            <h2 className="section-heading mt-3">
              {locale === 'fa' ? 'صحنه برای همه باز است' : 'The stage is open to everyone'}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-muted">
              {locale === 'fa'
                ? 'ما دسترس‌پذیری را یک ویژگی نمی‌دانیم؛ بخشی از تجربه‌ای می‌دانیم که باید برای همه کار کند.'
                : 'We do not treat accessibility as a feature. It is part of an experience that must work for everyone.'}
            </p>
            <a href="mailto:accessibility@aryotik.com" className="btn-base btn-outline mt-5 !h-9 !text-[10px]">
              accessibility@aryotik.com
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {accessibilityPoints.map((point) => (
              <div key={point.title.en} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="text-[11px] font-bold text-ink">{pick(point.title, locale)}</h3>
                <p className="mt-1.5 text-[10px] leading-6 text-muted">{pick(point.body, locale)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mk-media relative overflow-hidden rounded-3xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.1] via-[#141419] to-[#141419] p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute inset-0 spotlight-glow" />
          <div className="relative mx-auto max-w-xl">
            <p className="eyebrow justify-center">{locale === 'fa' ? 'همراه شوید' : 'Join us'}</p>
            <h2 className="section-heading mt-3 !text-white">
              {locale === 'fa' ? 'شب بعدی را با هم بسازیم' : "Let's build the next night together"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-zinc-300">{t('contactSubtitle')}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/partner" className="btn-base btn-primary">
                {locale === 'fa' ? 'همکاری با آریوتیک' : 'Partner with Aryotik'}
              </Link>
              <Link
                href="/contact"
                className="btn-base btn-outline !border-white/20 !text-white hover:!bg-white/10"
              >
                {t('contactEyebrow')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
