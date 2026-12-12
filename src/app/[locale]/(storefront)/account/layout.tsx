import type {ReactNode} from 'react';
import {setRequestLocale} from 'next-intl/server';
import type {Metadata} from 'next';
import {AccountSidebar} from '@/components/account/account-sidebar';
import type {AppLocale} from '@/i18n/routing';

export const metadata: Metadata = {
  robots: {index: false, follow: false},
};

export default async function AccountLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale: rawLocale} = await params;
  setRequestLocale(rawLocale as AppLocale);

  return (
    <div className="min-h-[70vh] border-b border-line-soft bg-canvas">
      <div className="container-page py-7 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start">
          <AccountSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
