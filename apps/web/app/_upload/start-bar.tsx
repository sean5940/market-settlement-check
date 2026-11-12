'use client'

import { useEffect, useRef, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import type { StartHint } from '@/lib/reconcile/intake'
import { UX } from './keys'

// 바 높이를 <html> 에 적어 두는 변수. layout 이 body 아래 여백을 이 값만큼 늘려 페이지 끝 내용이 바에 가리지 않게 한다.
const HEIGHT_VAR = '--start-bar-height'

function hintText(hint: StartHint): string {
  if (hint.reason === 'no_files') return '주문 파일과 정산 파일을 올리면 대조를 시작할 수 있습니다.'
  if (hint.reason === 'missing_fields') return `필수 항목을 연결해 주세요: ${hint.fields.join(', ')}`
  return hint.missing === 'order'
    ? '주문 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'
    : '정산 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'
}

// 화면 아래에 붙은 바. 시작할 수 없는 동안에는 안내를 보이고 「대조 시작」 을 비활성으로 둔다.
export function StartBar(props: { hint: StartHint | null; onStart(): void }): JSX.Element {
  const { hint, onStart } = props
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (bar === null) return
    const root = document.documentElement
    const apply = (): void => root.style.setProperty(HEIGHT_VAR, `${bar.offsetHeight}px`)
    apply()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(apply)
    observer?.observe(bar)
    return () => {
      observer?.disconnect()
      root.style.removeProperty(HEIGHT_VAR)
    }
  }, [])

  return (
    // 동의 배너가 떠 있으면 그 높이만큼 위로 올라가 「대조 시작」 이 가리지 않는다.
    <div
      ref={barRef}
      className="fixed inset-x-0 bottom-[var(--consent-banner-height,0px)] border-t border-border bg-background"
    >
      <div className="mx-auto flex w-full max-w-content flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          {hint !== null && (
            <p data-ux-key={UX.start_hint} className="text-sm">
              {hintText(hint)}
            </p>
          )}
          <p className="text-sm text-muted-foreground">파일은 이 브라우저 밖으로 나가지 않습니다.</p>
        </div>
        <Button data-ux-key={UX.start_button} disabled={hint !== null} onClick={onStart} className="w-full sm:w-auto">
          대조 시작
        </Button>
      </div>
    </div>
  )
}
