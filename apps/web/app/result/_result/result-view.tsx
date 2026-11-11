'use client'

import type { JSX } from 'react'
import { Button } from '@/components/ui/button'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { useReconcileSession } from '@/lib/session/reconcile-session'
import { rangeText } from './format'
import { UX2 } from './keys'
import { SummaryFilter } from './summary-filter'

interface ResultViewProps {
  result: ReconcileResult
  onNewReconcile(): void
}

export function ResultView({ result, onNewReconcile }: ResultViewProps): JSX.Element {
  const { filter, setFilter } = useReconcileSession()
  const { summary } = result
  const pending = summary.counts.pending

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-4 pb-16">
      <header className="flex items-center justify-between gap-4">
        <p className="font-semibold">정산 맞춤표</p>
        <Button variant="outline" data-ux-key={UX2.new_reconcile} onClick={onNewReconcile}>
          새로 대조
        </Button>
      </header>
      <section className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground tabular-nums">
          {rangeText(result.market, result.windowStart, result.windowEnd)}
        </p>
        <h1 data-ux-key={UX2.diff_count} className="text-xl font-semibold tabular-nums">
          차이 {summary.diffCount}건
        </h1>
        {summary.diffCount > 0 ? (
          <p className="text-muted-foreground">정산 대기와 대조 기간 밖은 시차로 설명돼 차이에 넣지 않았습니다.</p>
        ) : (
          <div data-ux-key={UX2.no_diff} className="flex items-start gap-2">
            <span className="flex h-6 shrink-0 items-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
              >
                <path d="M5 12.5 10 17 19 7" />
              </svg>
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-semibold">차이가 없습니다.</p>
              {/* 정산 대기가 없으면 다시 대조할 까닭이 없어 이 줄을 뺀다(구현 문서 판정 요약 3번). */}
              {pending > 0 && (
                <p className="text-muted-foreground">
                  정산 대기 {pending}건은 정산 예정일이 지난 뒤 다시 대조해 보세요.
                </p>
              )}
            </div>
          </div>
        )}
      </section>
      <SummaryFilter summary={summary} filter={filter} onFilter={setFilter} />
    </main>
  )
}
