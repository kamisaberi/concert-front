import Image from 'next/image';
import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {BadgeCheck, Star} from 'lucide-react';
import {ArtistsClient} from '@/components/artists/artists-client';
import {loadArtists} from '@/lib/api-server';
import {formatNumber, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Artists'});
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `/${locale}/artists`,
      languages: {fa: '/fa/artists', en: '/en/artists'},
    },
  };
}

export default async function ArtistsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Artists'});
  const artists = await loadArtists();
  const featured = artists.slice(0, 3);
  const totalFollowers = artists.reduce((sum, artist) => sum + Number(artist.followers), 0);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_start,rgba(124,58,237,.1),transparent_55%)]" />
        <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
          <div>
            <p className="eyebrow">{t('eyebrow')}</p>
            <h1 className="section-heading mt-4 max-w-xl !text-[clamp(2rem,4.4vw,3.6rem)]">
              {t('title')}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted">{t('subtitle')}</p>
            <div className="mt-7 flex flex-wrap gap-6">
              <div>
                <p className="font-display text-2xl font-bold text-ink">
                  {formatNumber(artists.length, locale)}
                </p>
                <p className="mt-1 text-[10px] text-muted-2">
                  {locale === 'fa' ? 'هنرمند روی پلتفرم' : 'artists on Aryotik'}
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="font-display text-2xl font-bold text-ink">
                  {formatNumber(totalFollowers, locale, {notation: 'compact'})}
                </p>
                <p className="mt-1 text-[10px] text-muted-2">
                  {locale === 'fa' ? 'دنبال‌کننده در مجموع' : 'followers combined'}
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="flex items-center gap-1 font-display text-2xl font-bold text-ink">
                  4.8 <Star className="size-4 fill-amber-400 text-amber-400" />
                </p>
                <p className="mt-1 text-[10px] text-muted-2">
                  {locale === 'fa' ? 'میانگین رضایت' : 'average rating'}
                </p>
              </div>
            </div>
          </div>

          <div className="relative hidden h-[300px] lg:block">
            {featured.map((artist, index) => (
              <div
                key={artist.slug}
                className="mk-media absolute overflow-hidden rounded-2xl border border-white/10 shadow-float"
                style={{
                  width: index === 1 ? '54%' : '44%',
                  aspectRatio: '4 / 5',
                  left: index === 0 ? '0%' : index === 1 ? '26%' : '58%',
                  top: index === 1 ? '2%' : index === 0 ? '18%' : '28%',
                  zIndex: index === 1 ? 3 : 1,
                  transform: `rotate(${index === 0 ? -5 : index === 2 ? 5 : 0}deg)`,
                }}
              >
                <Image
                  src={artist.image}
                  alt={pick(artist.name, locale)}
                  fill
                  priority={index === 1}
                  className="object-cover"
                  sizes="300px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="flex items-center gap-1 text-[11px] font-bold text-white">
                    {pick(artist.name, locale)}
                    {artist.verified && <BadgeCheck className="size-3 text-sky-400" />}
                  </p>
                  <p className="mt-0.5 text-[8px] text-white/50">{pick(artist.role, locale)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-9">
        <ArtistsClient artists={artists} />
      </div>
    </div>
  );
}
