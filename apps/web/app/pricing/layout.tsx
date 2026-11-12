import type { Metadata } from 'next'
import type { JSX, ReactNode } from 'react'
import { PRICING_DESCRIPTION, PRICING_TITLE, pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
  path: '/pricing',
})

// page.tsx 가 클라이언트 컴포넌트라 메타를 내보낼 수 없어 메타는 이 레이아웃에서 내보낸다.
// 화면 배치가 바뀌지 않도록 감싸는 요소 없이 children 만 돌려준다.
export default function PricingLayout(props: { children: ReactNode }): JSX.Element {
  return <>{props.children}</>
}
