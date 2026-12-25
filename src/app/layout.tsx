import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { siteConfig } from '@/lib/config';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteSidebar } from '@/components/layout/SiteSidebar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { CookieBanner } from '@/features/consent/components/CookieBanner';
import { NertiCoach } from '@/features/coach/components/NertiCoach';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { title: siteConfig.name, description: siteConfig.description, type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-black focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div className="flex flex-1">
          <SiteSidebar />
          <main id="main" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
        <SiteFooter />
        <CookieBanner />
        <NertiCoach />
        <noscript>
          <p className="fixed inset-x-0 bottom-0 bg-black p-3 text-center text-sm text-white">
            JavaScript is needed for exercises and forms. <Link className="underline" href="/legal/cookies">Cookie information</Link>
          </p>
        </noscript>
      </body>
    </html>
  );
}
