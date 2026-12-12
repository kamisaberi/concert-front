import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {DashboardHeader} from '@/components/dashboard/dashboard-ui';
import {AdminCmsClient} from '@/components/dashboard/admin-cms-client';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Admin'});
  return {
    title: t('cmsTitle'),
    description: t('cmsSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function AdminCmsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Admin'});

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <DashboardHeader
        eyebrow={locale === 'fa' ? 'محتوا' : 'Content'}
        title={t('cmsTitle')}
        subtitle={t('cmsSubtitle')}
      />
      <AdminCmsClient />
    </div>
  );
}
