import type {Metadata} from 'next';
import {Suspense} from 'react';
import {Compass, MapPin, Sparkles, Ticket} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {ExploreClient} from '@/components/explore/explore-client';
import {loadEvents, loadVenues} from '@/lib/api-server';
import {formatNumber} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale: locale as AppLocale, namespace: 'Meta'});
  return {
    title: t('eventsTitle'),
    description: t('eventsDescription'),
    alternates: {
      canonical: `/${locale}/events`,
      languages: {
        fa: '/fa/events',
        en: '/en/events',
        'x-default': '/fa/events',
      },
    },
  };
}

export default async function ExplorePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations('Explore');
  const [apiEvents, apiVenues] = await Promise.all([
    loadEvents({limit: 60, sort: 'recommended'}),
    loadVenues(),
  ]);
  const cityCount = new Set(apiEvents.map((event) => event.city)).size;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[.06] bg-[#0b0b0e]">
        <div className="absolute inset-0 subtle-grid opacity-30" />
        <div className="absolute -start-20 top-0 size-[420px] rounded-full bg-rose-600/10 blur-[100px]" />
        <div className="container-page relative py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">{t('eyebrow')}</p>
              <h1 className="mt-4 font-display text-4xl font-black tracking-[-0.04em] text-white sm:text-5xl">
                {t('title')}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-500">
                {t('subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                {
                  icon: Ticket,
                  value: formatNumber(apiEvents.length * 47, locale),
                  label: locale === 'fa' ? 'بلیت این هفته' : 'tickets this week',
                },
                {
                  icon: Compass,
                  value: formatNumber(apiVenues.length, locale),
                  label: locale === 'fa' ? 'سالن فعال' : 'active venues',
                },
                {
                  icon: MapPin,
                  value: formatNumber(cityCount, locale),
                  label: locale === 'fa' ? 'شهر' : 'cities',
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex min-w-[110px] flex-col rounded-xl border border-white/[.08] bg-white/[.025] p-3.5 backdrop-blur"
                  >
                    <Icon className="mb-4 size-4 text-rose-300/70" />
                    <p className="font-display text-lg font-bold text-white">{stat.value}</p>
                    <p className="mt-0.5 text-[9px] text-zinc-500">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="container-page mt-10 grid gap-4 sm:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="aspect-[3/4] animate-pulse rounded-2xl bg-white/[.04]" />
            ))}
          </div>
        }
      >
        <ExploreClient events={apiEvents} />
      </Suspense>
    </div>
  );
}
