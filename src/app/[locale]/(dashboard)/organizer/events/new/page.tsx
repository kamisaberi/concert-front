import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {DashboardHeader} from '@/components/dashboard/dashboard-ui';
import {NewEventWizard} from '@/components/dashboard/new-event-wizard';
import type {AppLocale} from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({locale, namespace: 'Organizer'});
  return {
    title: t('wizardTitle'),
    description: t('wizardSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function NewEventPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<{edit?: string}>;
}) {
  const {locale: rawLocale} = await params;
  const {edit} = await searchParams;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Organizer'});
  const isFa = locale === 'fa';

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <DashboardHeader
        eyebrow={isFa ? 'ساخت رویداد' : 'Create event'}
        title={edit ? t('editEvent') : t('wizardTitle')}
        subtitle={t('wizardSubtitle')}
      />
      <NewEventWizard editSlug={edit} />
    </div>
  );
}
