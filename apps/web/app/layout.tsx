import type { Metadata } from 'next'
import type { JSX, ReactNode } from 'react'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import './globals.css'

export const metadata: Metadata = { title: '정산 맞춤표' }

export default function RootLayout(props: { children: ReactNode }): JSX.Element {
  return (
    <html lang="ko">
      <body className="bg-background font-sans text-base text-foreground tabular-nums break-keep antialiased">
        <ReconcileSessionProvider>{props.children}</ReconcileSessionProvider>
      </body>
    </html>
  )
}
