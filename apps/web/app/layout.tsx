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
      {/* 동의 배너와 아래 고정 바가 떠 있는 동안에는 두 높이를 더한 만큼 아래를 비워 마지막 내용이 가리지 않게 한다. */}
      <body className="bg-background pb-[calc(var(--consent-banner-height,0px)_+_var(--start-bar-height,0px))] font-sans text-base text-foreground tabular-nums break-keep antialiased">
        <ReconcileSessionProvider>{props.children}</ReconcileSessionProvider>
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  )
}
