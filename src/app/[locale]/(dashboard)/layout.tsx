import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {DashboardShell} from '@/components/dashboard/dashboard-shell';
import type {AppLocale} from '@/i18n/routing';

export const metadata: Metadata = {
  robots: {index: false, follow: false},
};

export default async function DashboardLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);
  return <DashboardShell>{children}</DashboardShell>;
}
