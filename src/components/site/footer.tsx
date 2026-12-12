import {
  ArrowUpRight,
  BadgeCheck,
  Instagram,
  Mail,
  MapPin,
  Music2,
  Phone,
  Send,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {Logo} from '@/components/brand/logo';
import {NewsletterForm} from './newsletter-form';
import type {AppLocale} from '@/i18n/routing';

export async function SiteFooter() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('Footer');
  const common = await getTranslations('Common');

  const columns = [
    {
      title: t('quickLinks'),
      links: [
        {label: common('explore'), href: '/events'},
        {label: common('concerts'), href: '/categories/concerts'},
        {label: common('theater'), href: '/categories/theater'},
        {label: common('movies'), href: '/categories/movies'},
        {label: common('venues'), href: '/venues'},
        {label: common('artists'), href: '/artists'},
      ],
    },
    {
      title: t('company'),
      links: [
        {label: t('about'), href: '/about'},
        {label: locale === 'fa' ? 'همکاری با ما' : 'Partner with us', href: '/partner'},
        {label: locale === 'fa' ? 'فرصت‌های شغلی' : 'Careers', href: '/about#team'},
        {label: locale === 'fa' ? 'اتاق خبر' : 'Press', href: '/contact'},
        {label: t('contact'), href: '/contact'},
      ],
    },
    {
      title: t('supportLegal'),
      links: [
        {label: t('faq'), href: '/faq'},
        {label: t('shoppingGuide'), href: '/guide'},
        {label: t('refund'), href: '/refunds'},
        {label: t('terms'), href: '/terms'},
        {label: t('privacy'), href: '/privacy'},
        {label: locale === 'fa' ? 'دسترس‌پذیری' : 'Accessibility', href: '/about#accessibility'},
      ],
    },
  ];

  return (
    <footer className="mk-media relative mt-20 overflow-hidden border-t border-white/[.07] bg-[#08080a] pb-24 lg:pb-0">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,.12),transparent_65%)]" />
      <div className="container-page relative">
        <div className="grid gap-10 border-b border-white/[.07] py-12 lg:grid-cols-[1.35fr_2fr] lg:py-16">
          <div className="max-w-sm">
            <Logo locale={locale} />
            <p className="mt-5 text-[13px] leading-7 text-zinc-500">
              {t('description')}
            </p>
            <div className="mt-6 flex items-center gap-2">
              {[
                {icon: Instagram, label: 'Instagram'},
                {icon: Send, label: 'Telegram'},
                {icon: Youtube, label: 'YouTube'},
                {icon: Music2, label: 'Spotify'},
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href="#"
                    aria-label={item.label}
                    className="flex size-9 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition hover:border-rose-400/30 hover:text-rose-300"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
            <div className="mt-7 space-y-2.5 text-[11px] text-zinc-500">
              <p className="flex items-center gap-2">
                <Phone className="size-3.5 text-zinc-600" />
                <span dir="ltr">{t('phone')}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-600" />
                {t('address')}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="size-3.5 text-zinc-600" />
                <span dir="ltr">hello@melotik.com</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[11px] font-semibold text-zinc-300">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="text-[11px] text-zinc-500 transition hover:text-zinc-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-semibold text-zinc-300">{t('newsletterTitle')}</h3>
              <p className="mt-4 text-[11px] leading-6 text-zinc-500">
                {t('newsletterDescription')}
              </p>
              <NewsletterForm compact className="mt-4 flex-col items-stretch sm:flex-row" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-b border-white/[.07] py-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold text-zinc-300">{t('trustTitle')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-[10px] text-zinc-500">
                <ShieldCheck className="size-4 text-emerald-400" />
                {t('enamad')}
              </span>
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-[10px] text-zinc-500">
                <BadgeCheck className="size-4 text-sky-400" />
                {t('samandehi')}
              </span>
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-[10px] text-zinc-500">
                <span className="font-display text-[10px] font-bold text-rose-300">شاپرک</span>
                {t('shaparak')}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <p className="text-[11px] leading-6 text-zinc-600">{t('copyright')}</p>
            <div className="flex items-center gap-4 text-[10px] text-zinc-600">
              <Link href="/terms" className="transition hover:text-zinc-300">{t('terms')}</Link>
              <Link href="/privacy" className="transition hover:text-zinc-300">{t('privacy')}</Link>
              <Link href="/sitemap.xml" className="flex items-center gap-1 transition hover:text-zinc-300">
                Sitemap <ArrowUpRight className="size-2.5" />
              </Link>
            </div>
            <p className="text-[9px] text-zinc-700">{t('designedNote')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
