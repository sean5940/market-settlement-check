'use client'

import { useEffect, useId, useRef, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import { CATEGORY_LABELS } from '@/lib/reconcile/types'
import type { ResultRow, SourceRow } from '@/lib/reconcile/types'
import { diffText, formatWon } from './format'
import { UX2 } from './keys'

interface DetailSheetProps {
  row: ResultRow
  // 닫은 뒤 연 「근거 보기」 로 포커스를 돌려주는 코드는 이 함수를 넘기는 ResultView 에 있다.
  onClose(): void
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

// 원본 한 행. 값은 셀 문자열 그대로이고 빈 셀은 빈 글자로 둔다.
function SourceLines({ source }: { source: SourceRow }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground tabular-nums">{`${source.fileName}, ${source.rowNumber}행`}</p>
      <dl className="text-sm">
        {source.values.map(({ header, value }, index) => (
          <div key={index} className="flex gap-4 border-b border-border py-2">
            <dt className="w-2/5 shrink-0 text-muted-foreground">{header}</dt>
            <dd className="min-w-0 break-words tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function DetailSheet({ row, onClose }: DetailSheetProps): JSX.Element {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    panel.current?.focus()
  }, [])

  // 열려 있는 동안 ESC 를 누르면 시트를 닫는다. Tab·Shift+Tab 을 누르면 포커스가 시트 안 요소끼리만 돈다.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      const sheet = panel.current
      if (event.key !== 'Tab' || sheet === null) return
      const items = sheet.querySelectorAll<HTMLElement>(FOCUSABLE)
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      // 포커스가 시트 자신이나 시트 밖에 있으면 누른 방향의 시트 안 끝 요소로 옮긴다.
      const inside = active !== sheet && sheet.contains(active)
      if (!inside || active === (event.shiftKey ? first : last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // 정산 대기 행은 표 차액 칸처럼 남은 금액을 보인다(구현 문서 판정 요약 4번).
  const amount = row.category === 'pending' && row.remaining !== null ? diffText(row) : `차액 ${formatWon(row.diff)}`

  return (
    <>
      {/* 덮개. 뒤 화면을 어둡게 가리고 누르면 시트를 닫는다. 키보드로는 ESC 와 「닫기」 로 닫으므로 덮개는 포커스를 받지 않는다. */}
      <div aria-hidden="true" className="fixed inset-0 z-10 bg-foreground/40 dark:bg-background/70" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-ux-key={UX2.detail_panel}
        className="fixed inset-x-0 bottom-0 z-10 mx-auto flex max-h-5/6 w-full max-w-content flex-col gap-6 overflow-y-auto rounded-t-xl bg-background px-4 pt-4 pb-8 shadow-sheet dark:bg-surface"
      >
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-xl font-semibold">
              근거 줄
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {`${CATEGORY_LABELS[row.category]}, 묶음 키 ${row.matchKey}, ${amount}`}
            </p>
          </div>
          <Button variant="outline" data-ux-key={UX2.detail_close} onClick={onClose}>
            닫기
          </Button>
        </header>
        <section className="flex flex-col gap-3">
          <h3 className="font-semibold">주문 줄</h3>
          {row.orderRow === null ? (
            <p className="text-muted-foreground">주문 파일에 이 묶음 키가 없습니다.</p>
          ) : (
            <SourceLines source={row.orderRow} />
          )}
        </section>
        <section className="flex flex-col gap-3">
          <h3 className="font-semibold">{`정산 줄 ${row.settlementRows.length}개`}</h3>
          {row.settlementRows.length === 0 ? (
            <p className="text-muted-foreground">이 주문의 정산 줄이 없습니다.</p>
          ) : (
            <ol className="flex flex-col gap-4">
              {row.settlementRows.map((source) => (
                <li key={`${source.fileName}:${source.rowNumber}`}>
                  <SourceLines source={source} />
                </li>
              ))}
            </ol>
          )}
        </section>
        <p className="text-sm text-muted-foreground">값은 올린 파일의 그 행을 그대로 옮겼습니다.</p>
      </div>
    </>
  )
}
