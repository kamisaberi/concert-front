import type {ReactNode} from 'react';
import {SiteHeader} from '@/components/site/header';
import {SiteFooter} from '@/components/site/footer';

export default function StorefrontLayout({children}: {children: ReactNode}) {
  return (
    <div className="storefront-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
