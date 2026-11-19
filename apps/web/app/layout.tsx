import type { Metadata } from 'next'
import type { JSX, ReactNode } from 'react'
import { ConsentBanner } from '@/components/consent-banner'
import { SiteFooter } from '@/components/site-footer'
import { SITE_NAME, siteUrl } from '@/lib/seo'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: SITE_NAME,
  applicationName: SITE_NAME,
}

export default function RootLayout(props: { children: ReactNode }): JSX.Element {
  return (
    <html lang="ko">
      {/* 아래 고정 여백(padding-bottom)은 globals.css 가 --bottom-fixed-h 로 둔다. */}
      <body className="bg-background font-sans text-base text-foreground tabular-nums break-keep antialiased">
        <ReconcileSessionProvider>{props.children}</ReconcileSessionProvider>
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  )
}
