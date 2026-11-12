import type { Metadata } from 'next'
import type { JSX, ReactNode } from 'react'
import { RESULT_TITLE } from '@/lib/seo'

// 결과 화면은 사용자가 올린 파일로만 채워지는 화면이라 검색 색인에서 뺀다.
export const metadata: Metadata = {
  title: RESULT_TITLE,
  robots: { index: false, follow: false },
}

// page.tsx 가 클라이언트 컴포넌트라 메타를 내보낼 수 없어 메타는 이 레이아웃에서 내보낸다.
// 화면 배치가 바뀌지 않도록 감싸는 요소 없이 children 만 돌려준다.
export default function ResultLayout(props: { children: ReactNode }): JSX.Element {
  return <>{props.children}</>
}
