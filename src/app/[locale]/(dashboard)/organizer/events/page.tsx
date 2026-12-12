import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Plus} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {DashboardHeader} from '@/components/dashboard/dashboard-ui';
import {OrganizerEventsClient} from '@/components/dashboard/organizer-events-client';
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
    title: t('eventsTitle'),
    description: t('eventsSubtitle'),
    robots: {index: false, follow: false},
  };
}

export default async function OrganizerEventsPage({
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
        eyebrow={locale === 'fa' ? 'مدیریت رویدادها' : 'Event management'}
        title={t('eventsTitle')}
        subtitle={t('eventsSubtitle')}
        actions={
          <Link href="/organizer/events/new" className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
            <Plus className="size-3.5" />
            {t('createEvent')}
          </Link>
        }
      />
      <OrganizerEventsClient />
    </div>
  );
}
