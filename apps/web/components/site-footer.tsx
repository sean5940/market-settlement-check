import type { JSX } from 'react'

const LINK_CLASS =
  'inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground'

// 세 화면 공통 바닥 줄. /privacy·/operator 페이지가 이 앱에 아직 없어서 next/link 대신 일반 링크로 둔다.
export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-t border-border">
      <nav aria-label="법적 안내" className="mx-auto flex w-full max-w-content flex-wrap gap-x-4 gap-y-2 px-4">
        <a href="/privacy" className={LINK_CLASS}>
          개인정보처리방침
        </a>
        <a href="/operator" className={LINK_CLASS}>
          운영자 정보
        </a>
      </nav>
    </footer>
  )
}
