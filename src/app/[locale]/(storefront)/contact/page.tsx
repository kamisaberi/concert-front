import type {Metadata} from 'next';
import {
  ArrowUpRight,
  Clock3,
  Handshake,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Ticket,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ContactForm} from '@/components/static/contact-form';
import {contactChannels} from '@/data/static-content';
import type {AppLocale} from '@/i18n/routing';

const iconMap = {Ticket, Handshake, Megaphone} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Static'});
  return {
    title: t('contactTitle'),
    description: t('contactSubtitle'),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: {fa: '/fa/contact', en: '/en/contact'},
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Static'});

  const channelCopy = {
    tickets: {title: t('contactTickets'), text: t('contactTicketsText')},
    partners: {title: t('contactPartners'), text: t('contactPartnersText')},
    press: {title: t('contactPress'), text: t('contactPressText')},
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(225,29,72,.1),transparent_55%)]" />
        <div className="container-page relative py-12">
          <p className="eyebrow">{t('contactEyebrow')}</p>
          <h1 className="section-heading mt-4">{t('contactTitle')}</h1>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xl text-sm leading-7 text-muted">{t('contactSubtitle')}</p>
            <span className="flex shrink-0 items-center gap-2 text-[9px] text-emerald-300/80">
              <span className="glow-dot size-1.5 rounded-full bg-emerald-400" />
              {locale === 'fa' ? 'معمولاً زیر ۴ ساعت پاسخ می‌دهیم' : 'We usually reply within 4 hours'}
            </span>
          </div>
        </div>
      </section>

      <div className="container-page py-9">
        <div className="grid gap-3 sm:grid-cols-3">
          {contactChannels.map((channel) => {
            const Icon = iconMap[channel.icon as keyof typeof iconMap] ?? Ticket;
            const copy = channelCopy[channel.id as keyof typeof channelCopy];
            return (
              <div key={channel.id} className="rounded-2xl border border-line bg-surface p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                  <Icon className="size-4" />
                </span>
                <h2 className="mt-3.5 text-sm font-bold text-ink">{copy?.title}</h2>
                <p className="mt-1 min-h-10 text-[10px] leading-5 text-muted">{copy?.text}</p>
                <div className="mt-3 space-y-1.5 border-t border-line-soft pt-3 text-[10px]">
                  <a href={`mailto:${channel.email}`} className="flex items-center gap-2 text-zinc-300 transition hover:text-rose-300" dir="ltr">
                    <Mail className="size-3 text-zinc-600" />
                    {channel.email}
                  </a>
                  <a href={`tel:${channel.phone.replace(/-/g, '')}`} className="flex items-center gap-2 text-zinc-300 transition hover:text-rose-300" dir="ltr">
                    <Phone className="size-3 text-zinc-600" />
                    {channel.phone}
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div>
            <div className="mb-3">
              <h2 className="text-sm font-bold text-ink">{locale === 'fa' ? 'پیام خود را بنویسید' : 'Write to us'}</h2>
              <p className="mt-1 text-[10px] text-muted">
                {locale === 'fa'
                  ? 'شماره سفارش یا نام رویداد را بنویسید تا سریع‌تر پیدا کنیم.'
                  : 'Include your order number or event name so we can find it faster.'}
              </p>
            </div>
            <ContactForm />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-ink">
                <MapPin className="size-3.5 text-rose-300" />
                {t('contactVisit')}
              </div>
              <p className="mt-2 text-[11px] leading-6 text-muted">
                {locale === 'fa'
                  ? 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، برج ساعی، طبقه ۱۲، واحد ۱۲۰۴'
                  : 'Unit 1204, 12th floor, Saei Tower, Valiasr St, above Saei Park, Tehran'}
              </p>
              <div className="mk-media relative mt-4 h-40 overflow-hidden rounded-xl border border-line bg-[#101014]">
                <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(90deg,transparent_48%,rgba(255,255,255,.06)_49%,rgba(255,255,255,.06)_51%,transparent_52%),linear-gradient(0deg,transparent_48%,rgba(255,255,255,.05)_49%,rgba(255,255,255,.05)_51%,transparent_52%)] [background-size:56px_56px]" />
                <div className="absolute -left-10 top-1/2 h-px w-[130%] -rotate-6 bg-rose-500/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="relative flex size-10 items-center justify-center rounded-full bg-rose-500 text-white shadow-glow">
                    <MapPin className="size-4" />
                  </span>
                </div>
                <a
                  href="https://maps.google.com/?q=Tehran+Saei+Tower"
                  target="_blank"
                  rel="noreferrer"
                  className="absolute bottom-2 end-2 flex items-center gap-1 rounded-md border border-white/10 bg-black/60 px-2 py-1 text-[8px] text-white/70 backdrop-blur"
                >
                  {locale === 'fa' ? 'نقشه' : 'Maps'}
                  <ArrowUpRight className="size-2.5" />
                </a>
              </div>
              <div className="mt-4 flex items-start gap-2 border-t border-line-soft pt-3">
                <Clock3 className="mt-0.5 size-3.5 shrink-0 text-zinc-600" />
                <p className="text-[9px] leading-5 text-muted-2">{t('contactHours')}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.08] to-transparent p-5">
              <p className="text-[11px] font-bold text-ink">
                {locale === 'fa' ? 'پاسخ سریع‌تر می‌خواهید؟' : 'Need a faster answer?'}
              </p>
              <p className="mt-1.5 text-[9px] leading-5 text-muted">
                {locale === 'fa'
                  ? 'بسیاری از پاسخ‌ها در مرکز کمک ما آماده است.'
                  : 'Many answers are already waiting in our help center.'}
              </p>
              <Link href="/faq" className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-rose-300 hover:text-rose-200">
                {locale === 'fa' ? 'مرکز کمک' : 'Help center'}
                <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
