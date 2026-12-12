import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {DashboardHeader} from '@/components/dashboard/dashboard-ui';
import {OrganizerAttendeesClient} from '@/components/dashboard/organizer-attendees-client';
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
    title: t('attendeesTitle'),
    description: t('attendeesSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function OrganizerAttendeesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Organizer'});

  return (
    <div className="mx-auto max-w-[1320px] space-y-4">
      <DashboardHeader
        eyebrow={locale === 'fa' ? 'مدیریت حاضران' : 'Guest management'}
        title={t('attendeesTitle')}
        subtitle={t('attendeesSubtitle')}
      />
      <OrganizerAttendeesClient />
    </div>
  );
}
