import Image from 'next/image';
import {BadgeCheck, CalendarHeart, ScanLine, ShieldCheck, Sparkles, Ticket} from 'lucide-react';
import {formatCompact} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export function AuthVisual({locale}: {locale: AppLocale}) {
  const isFa = locale === 'fa';

  return (
    <div className="mk-media relative hidden min-h-[620px] overflow-hidden rounded-[2rem] border border-white/10 lg:block">
      <Image
        src="/images/auth.jpg"
        alt={isFa ? 'شب کنسرت آریوتیک' : 'A Aryotik concert night'}
        fill
        priority
        className="object-cover"
        sizes="(max-width: 1024px) 0px, 46vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur">
          <Sparkles className="size-3 text-rose-300" />
          {isFa ? 'شب‌های شهر' : 'Live & loud'}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1.5 text-[9px] font-medium text-emerald-200 backdrop-blur">
          <ShieldCheck className="size-3" />
          {isFa ? 'پرداخت امن شاپرک' : 'Secure Shaparak'}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-7">
        <blockquote className="max-w-md">
          <p className="font-display text-[1.4rem] font-bold leading-[1.7] text-white">
            {isFa
              ? '«هر شهری موسیقی متن خودش را دارد. این یکی اتفاقاً زنده اجرا می‌شود.»'
              : '“Every city has a soundtrack. This one just happens to be live.”'}
          </p>
          <footer className="mt-3 text-[9px] uppercase tracking-[0.18em] text-white/45">
            {isFa ? 'انتخاب آریوتیک، زمستان ۱۴۰۵' : 'The Aryotik edit, winter 2026'}
          </footer>
        </blockquote>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            {
              icon: Ticket,
              value: formatCompact(1_200_000, locale),
              label: isFa ? 'بلیت فروخته‌شده' : 'tickets sold',
            },
            {
              icon: CalendarHeart,
              value: formatCompact(180, locale) + '+',
              label: isFa ? 'برگزارکننده' : 'organizers',
            },
            {
              icon: BadgeCheck,
              value: isFa ? '۹۸٪' : '98%',
              label: isFa ? 'دقت تسویه' : 'payout accuracy',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-white/[.06] p-3 backdrop-blur">
                <Icon className="size-3.5 text-rose-300" />
                <p className="mt-2 font-display text-lg font-bold text-white">{stat.value}</p>
                <p className="mt-0.5 text-[8px] text-white/45">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 p-3 backdrop-blur">
          <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300">
            <ScanLine className="size-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold text-white">
              {isFa ? 'بلیت دیجیتال با QR یک‌بارمصرف' : 'Digital tickets with single-use QR'}
            </p>
            <p className="mt-0.5 text-[8px] text-white/45">
              {isFa ? 'ورود سریع، بدون صف و کاغذ.' : 'Fast entry. No queues, no paper.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
