import type { JSX, ReactNode } from 'react'

const UX_SERVICE_TITLE = 'ux.epic_20261119.01.service_title'

// 서비스 이름 머리 바다. `/` 와 `/result` 의 하나뿐인 h1 이고 아래 선은 --border 하나로 그린다.
export function SiteHeader(props: { action?: ReactNode }): JSX.Element {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-frame items-center justify-between gap-4 px-4 py-3">
        <h1 data-ux-key={UX_SERVICE_TITLE} className="font-semibold">
          정산 맞춤표
        </h1>
        {props.action}
      </div>
    </header>
  )
}
