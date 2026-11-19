'use client'

import { useEffect, useMemo, useState, type JSX } from 'react'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { track } from '@/lib/analytics'
import { reconcileCompleteEvent, reportOnce } from '@/lib/analytics-events'
import { downloadResultCsv } from '@/lib/reconcile/csv'
import type { ReconcileResult, ResultRow } from '@/lib/reconcile/types'
import { useReconcileSession } from '@/lib/session/reconcile-session'
import { DetailSheet } from './detail-sheet'
import { rangeText, sortResultRows } from './format'
import { UX2 } from './keys'
import { ResultTable } from './result-table'
import { SummaryFilter } from './summary-filter'
import { UpsellNotice } from './upsell-notice'

interface ResultViewProps {
  result: ReconcileResult
  onNewReconcile(): void
}

export function ResultView({ result, onNewReconcile }: ResultViewProps): JSX.Element {
  const { filter, setFilter, files } = useReconcileSession()
  // 결과 id 마다 한 번만 보낸다. 가격 안내에 다녀와 이 화면이 다시 보여도 다시 보내지 않는다.
  useEffect(() => {
    reportOnce(`reconcile_complete:${result.resultId}`, () => track(reconcileCompleteEvent(result, files)))
  }, [result, files])
  const { summary } = result
  const pending = summary.counts.pending
  // 행이 수천 개일 수 있어 거르기를 바꿀 때만 다시 거르고 세운다.
  const rows = useMemo(
    () => sortResultRows(filter === 'all' ? result.rows : result.rows.filter((row) => row.category === filter)),
    [result.rows, filter],
  )
  const [detail, setDetail] = useState<{ row: ResultRow; opener: HTMLElement } | null>(null)

  return (
    <>
      <SiteHeader
        action={
          <Button variant="outline" data-ux-key={UX2.new_reconcile} onClick={onNewReconcile}>
            새로 대조
          </Button>
        }
      />
      <main className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-4 pb-16">
      <section className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground tabular-nums">
          {rangeText(result.market, result.windowStart, result.windowEnd)}
        </p>
        <h2 data-ux-key={UX2.diff_count} className="text-xl font-semibold tabular-nums">
          차이 {summary.diffCount}건
        </h2>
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
      <section aria-labelledby="result-table-title" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="result-table-title" className="font-semibold">
            결과 표
          </h2>
          {/* 거르기와 상관없이 결과 전체를 내려받는다. */}
          <Button data-ux-key={UX2.csv_download} onClick={() => downloadResultCsv(result)}>
            결과 CSV 내려받기
          </Button>
        </div>
        <ResultTable rows={rows} onOpenDetail={(row, opener) => setDetail({ row, opener })} />
      </section>
      <UpsellNotice market={result.market} resultId={result.resultId} />
      {detail && (
        <DetailSheet
          row={detail.row}
          onClose={() => {
            // 표 행 key 가 row.id 라 시트를 닫는 동안에도 연 버튼이 그대로 남아 있다.
            detail.opener.focus()
            setDetail(null)
          }}
        />
      )}
      </main>
    </>
  )
}
