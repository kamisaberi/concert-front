import type {Metadata} from 'next';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  LifeBuoy,
  MessageSquare,
  ReceiptText,
  Ticket,
  UserRound,
} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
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
    title: t('faqTitle'),
    alternates: {
      canonical: `/${locale}/support`,
      languages: {fa: '/fa/support', en: '/en/support'},
    },
  };
}

export default async function SupportPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Static'});

  const actions = [
    {
      icon: Ticket,
      title: locale === 'fa' ? 'بلیت‌های من' : 'My tickets',
      text: locale === 'fa' ? 'دانلود، انتقال یا نمایش QR' : 'Download, transfer or show QR',
      href: '/account/tickets',
      tone: 'text-rose-300 bg-rose-500/10',
    },
    {
      icon: ReceiptText,
      title: locale === 'fa' ? 'پیگیری سفارش' : 'Track an order',
      text: locale === 'fa' ? 'رسید و کد پیگیری شاپرک' : 'Receipts and Shaparak references',
      href: '/account/orders',
      tone: 'text-sky-300 bg-sky-500/10',
    },
    {
      icon: CreditCard,
      title: locale === 'fa' ? 'مشکل پرداخت' : 'Payment issue',
      text: locale === 'fa' ? 'کسر مبلغ یا پرداخت ناموفق' : 'Charged but no ticket?',
      href: '/refunds',
      tone: 'text-amber-300 bg-amber-500/10',
    },
    {
      icon: UserRound,
      title: locale === 'fa' ? 'حساب کاربری' : 'Account',
      text: locale === 'fa' ? 'ورود، پروفایل و امنیت' : 'Login, profile and security',
      href: '/account/profile',
      tone: 'text-violet-300 bg-violet-500/10',
    },
  ];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,.09),transparent_55%)]" />
        <div className="container-page relative py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-500/10 text-sky-300">
            <LifeBuoy className="size-5" />
          </span>
          <p className="eyebrow mt-4 justify-center">{locale === 'fa' ? 'کنار شماییم' : "We're here"}</p>
          <h1 className="section-heading mt-3">{locale === 'fa' ? 'چه کمکی لازم دارید؟' : 'How can we help?'}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
            {locale === 'fa'
              ? 'پاسخ‌های سریع، ابزارهای خودخدمتی و تیمی واقعی که هر روز پاسخ می‌دهد.'
              : 'Fast answers, self-service tools and a real team that replies every day.'}
          </p>
        </div>
      </section>

      <div className="container-page py-9">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-white/20"
              >
                <span className={`flex size-10 items-center justify-center rounded-xl ${action.tone}`}>
                  <Icon className="size-4" />
                </span>
                <h2 className="mt-3.5 text-sm font-bold text-ink">{action.title}</h2>
                <p className="mt-1 text-[10px] leading-5 text-muted">{action.text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-medium text-zinc-500 transition group-hover:text-rose-300">
                  {locale === 'fa' ? 'ادامه' : 'Continue'}
                  {locale === 'fa' ? <ArrowLeft className="size-3" /> : <ArrowRight className="size-3" />}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">
              {locale === 'fa' ? 'سوال‌های پرتکرار' : 'Common questions'}
            </h2>
            <div className="mt-4 divide-y divide-line-soft">
              {(locale === 'fa'
                ? [
                    ['صندلی‌های من چه مدت رزرو می‌مانند؟', 'tickets'],
                    ['پرداخت از حسابم کسر شد اما بلیت نگرفتم', 'payments'],
                    ['چطور بلیت را به دوستم منتقل کنم؟', 'tickets'],
                    ['اگر رویداد لغو شود چه می‌شود؟', 'refunds'],
                    ['ورود کودکان به سالن مجاز است؟', 'venues'],
                  ]
                : [
                    ['How long are my seats held?', 'tickets'],
                    ['Charged but no ticket received', 'payments'],
                    ['How do I transfer a ticket?', 'tickets'],
                    ['What if an event is cancelled?', 'refunds'],
                    ['Are children allowed at venues?', 'venues'],
                  ]
              ).map(([question], index) => (
                <Link
                  key={question}
                  href="/faq"
                  className="flex items-center justify-between gap-4 py-3 text-[11px] text-zinc-300 transition hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[9px] text-zinc-700">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {question}
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-zinc-600" />
                </Link>
              ))}
            </div>
            <Link href="/faq" className="btn-base btn-outline mt-4 !h-9 !text-[10px]">
              {locale === 'fa' ? 'همه پرسش‌ها' : 'All questions'}
            </Link>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[.09] to-transparent p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <MessageSquare className="size-4" />
              </span>
              <h2 className="mt-3 text-sm font-bold text-ink">{t('contactTitle')}</h2>
              <p className="mt-1.5 text-[10px] leading-6 text-muted">{t('contactTicketsText')}</p>
              <div className="mt-4 space-y-1.5 text-[10px]">
                <a href="mailto:support@aryotik.com" className="block text-zinc-300 hover:text-rose-300" dir="ltr">
                  support@aryotik.com
                </a>
                <a href="tel:02126303000" className="block font-mono text-zinc-300 hover:text-rose-300" dir="ltr">
                  021-26303000
                </a>
              </div>
              <Link href="/contact" className="btn-base btn-primary mt-4 w-full !h-9 !text-[10px]">
                {t('faqContact')}
              </Link>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-[10px] font-semibold text-ink">
                {locale === 'fa' ? 'ساعات پاسخگویی' : 'Support hours'}
              </p>
              <p className="mt-2 text-[9px] leading-5 text-muted">{t('contactHours')}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[9px] text-emerald-300/80">
                <span className="glow-dot size-1.5 rounded-full bg-emerald-400" />
                {locale === 'fa' ? 'همین حالا آنلاین' : 'Online now'}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
