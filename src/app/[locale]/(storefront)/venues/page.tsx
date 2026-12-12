import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {MapPin} from 'lucide-react';
import {VenuesClient} from '@/components/venues/venues-client';
import {loadVenues} from '@/lib/api-server';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Venues'});
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `/${locale}/venues`,
      languages: {fa: '/fa/venues', en: '/en/venues'},
    },
  };
}

export default async function VenuesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Venues'});
  const venues = await loadVenues();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_end,rgba(225,29,72,.1),transparent_55%)]" />
        <div className="container-page relative py-12 sm:py-16">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1 className="section-heading mt-4 max-w-3xl !text-[clamp(2rem,4vw,3.2rem)]">
            {t('title')}
          </h1>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-2xl text-sm leading-7 text-muted">{t('subtitle')}</p>
            <span className="flex shrink-0 items-center gap-2 text-[10px] text-zinc-500">
              <MapPin className="size-3.5 text-rose-300" />
              {locale === 'fa' ? 'تهران · اصفهان · کیش · گرگان · تبریز · شیراز' : 'Tehran · Isfahan · Kish · Gorgan · Tabriz · Shiraz'}
            </span>
          </div>
        </div>
      </section>

      <div className="container-page py-9">
        <VenuesClient venues={venues} />
      </div>
    </div>
  );
}
