import Image from 'next/image';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {ArrowLeft, ArrowRight, CalendarDays, Sparkles} from 'lucide-react';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {CategoryBrowser} from '@/components/categories/category-browser';
import {
  categories as localCategories,
  cities,
  getLowestPrice,
} from '@/data/catalog';
import {loadCategories, loadEvents} from '@/lib/api-server';
import {formatNumber, formatToman, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export function generateStaticParams() {
  return localCategories.flatMap((category) =>
    (['fa', 'en'] as const).map((locale) => ({locale, slug: category.slug})),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  const category = localCategories.find((item) => item.slug === slug);
  if (!category) return {};
  return {
    title: pick(category.name, locale),
    description: pick(category.description, locale),
    alternates: {
      canonical: `/${locale}/categories/${category.slug}`,
      languages: {
        fa: `/fa/categories/${category.slug}`,
        en: `/en/categories/${category.slug}`,
      },
    },
    openGraph: {
      title: pick(category.name, locale),
      description: pick(category.description, locale),
      images: [{url: category.image}],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale: rawLocale, slug} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const localCategory = localCategories.find((item) => item.slug === slug);
  if (!localCategory) notFound();
  const [categories, events] = await Promise.all([
    loadCategories(),
    loadEvents({category: localCategory.category, limit: 60}),
  ]);
  const category =
    categories.find((item) => item.slug === slug) ?? localCategory;
  const t = await getTranslations({locale, namespace: 'Categories'});
  const common = await getTranslations({locale, namespace: 'Common'});
  const lowest = events.length > 0 ? Math.min(...events.map(getLowestPrice)) : 0;
  const cityKeys = [...new Set(events.map((event) => event.city))];
  const categoryCities = cities.filter((city) => cityKeys.includes(city.key));
  const firstCity = categoryCities[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pick(category.name, locale),
    description: pick(category.description, locale),
    inLanguage: locale === 'fa' ? 'fa-IR' : 'en-US',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: events.length,
      itemListElement: events.map((event, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `https://aryotik.com/${locale}/events/${event.slug}`,
        name: pick(event.title, locale),
      })),
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />

      <section className="mk-media relative h-[340px] overflow-hidden sm:h-[400px]">
        <Image
          src={category.image}
          alt={pick(category.name, locale)}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-[#09090b]/35" />
        <div className={`absolute inset-0 bg-gradient-to-br ${category.accent}`} />
        <div className="container-page relative flex h-full flex-col justify-end pb-9">
          <nav className="absolute inset-x-0 top-6 flex items-center gap-2 text-[10px] text-white/50">
            <Link href="/" className="transition hover:text-white">
              {common('home')}
            </Link>
            <span>/</span>
            <Link href="/events" className="transition hover:text-white">
              {common('explore')}
            </Link>
            <span>/</span>
            <span className="text-white/80">{pick(category.name, locale)}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-base border border-white/15 bg-white/10 text-white/80 backdrop-blur">
              <Sparkles className="size-3" />
              {locale === 'fa' ? 'دسته‌بندی' : 'Category'}
            </span>
            <span className="badge-base border border-white/10 bg-black/30 text-white/65 backdrop-blur">
              <CalendarDays className="size-3" />
              {formatNumber(events.length, locale)} {locale === 'fa' ? 'رویداد' : 'events'}
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {pick(category.name, locale)}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-white/65">
            {pick(category.description, locale)}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[10px] text-white/50">
            <span>{t('subtitle', {category: pick(category.name, locale)})}</span>
            {lowest > 0 && (
              <>
                <span className="text-white/20">·</span>
                <span>
                  {locale === 'fa' ? 'از' : 'From'} {formatToman(lowest, locale)}
                </span>
              </>
            )}
            {firstCity && (
              <>
                <span className="text-white/20">·</span>
                <span>{pick(firstCity.name, locale)}</span>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container-page -mt-5 relative z-10">
        <div className="flex gap-2 overflow-x-auto rounded-2xl border border-line bg-surface p-2 scrollbar-none">
          {categories.map((item) => (
            <Link
              key={item.slug}
              href={`/categories/${item.slug}`}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-[11px] font-medium transition ${
                item.slug === category.slug
                  ? 'bg-white text-zinc-950'
                  : 'text-muted hover:bg-white/[.05] hover:text-ink'
              }`}
            >
              {pick(item.name, locale)}
            </Link>
          ))}
          <Link
            href="/events"
            className="ms-auto flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[10px] text-rose-300 transition hover:bg-rose-500/10"
          >
            {common('explore')}
            {locale === 'fa' ? <ArrowLeft className="size-3" /> : <ArrowRight className="size-3" />}
          </Link>
        </div>
      </div>

      <div className="container-page mt-8 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-300/80">
              {locale === 'fa' ? 'انتخاب سردبیر' : "Editor's picks"}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink">
              {t('title', {
                category: pick(category.name, locale),
                city: firstCity ? pick(firstCity.name, locale) : '',
              })}
            </h2>
          </div>
          <p className="max-w-md text-[11px] leading-6 text-muted">
            {locale === 'fa'
              ? 'همه رویدادها با بلیت رسمی، پرداخت امن و پشتیبانی دوزبانه.'
              : 'Every event comes with official tickets, secure payment and bilingual support.'}
          </p>
        </div>

        <div className="mt-6">
          <CategoryBrowser events={events} cities={cities} />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row">
          <div>
            <h2 className="text-sm font-bold text-ink">
              {locale === 'fa' ? 'چیز دیگری در ذهن دارید؟' : 'Looking for something else?'}
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              {locale === 'fa'
                ? 'کل تقویم فرهنگی را کاوش کنید یا نزدیک‌ترین سالن را پیدا کنید.'
                : 'Explore the full cultural calendar or find a venue near you.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/events" className="btn-base btn-outline !h-9 !text-[10px]">
              {common('all')}
            </Link>
            <Link href="/venues" className="btn-base btn-primary !h-9 !text-[10px]">
              {common('venues')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
