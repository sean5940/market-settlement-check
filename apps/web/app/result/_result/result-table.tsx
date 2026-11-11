'use client'

import type { JSX } from 'react'
import { cn } from '@/lib/utils'
import { CATEGORY_LABELS, DIFF_CATEGORIES } from '@/lib/reconcile/types'
import type { ResultRow } from '@/lib/reconcile/types'
import { diffText, expectedText, formatWon } from './format'
import { UX2 } from './keys'

interface ResultTableProps {
  // 요약 칸 거르기와 정렬을 마친 행. 비어 있으면 표 대신 거른 결과 없음 문구를 보인다.
  rows: readonly ResultRow[]
}

const HEAD = 'bg-surface px-3 py-2 text-xs font-semibold whitespace-nowrap'
const CELL = 'px-3 py-3 whitespace-nowrap'
const NUMBER = 'text-right tabular-nums'

export function ResultTable({ rows }: ResultTableProps): JSX.Element {
  if (rows.length === 0) {
    return (
      <p data-ux-key={UX2.empty_filtered} className="py-8 text-center text-muted-foreground">
        고른 분류의 건이 없습니다.
      </p>
    )
  }

  // 375 폭에서는 표 상자 안에서만 가로로 넘친다. 페이지 폭은 늘지 않는다.
  return (
    <div className="overflow-x-auto">
      <table data-ux-key={UX2.result_table} className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, 'text-left')}>
              분류
            </th>
            <th scope="col" className={cn(HEAD, 'text-left')}>
              묶음 키
            </th>
            <th scope="col" className={cn(HEAD, 'text-right')}>
              기대 금액
            </th>
            <th scope="col" className={cn(HEAD, 'text-right')}>
              정산 금액 합
            </th>
            <th scope="col" className={cn(HEAD, 'text-right')}>
              차액
            </th>
            <th scope="col" className={cn(HEAD, 'text-right')}>
              정산 줄
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border">
              <td className={cn(CELL, 'text-xs font-semibold', DIFF_CATEGORIES.includes(row.category) && 'text-alert')}>
                {CATEGORY_LABELS[row.category]}
              </td>
              <td className={cn(CELL, 'tabular-nums')}>{row.matchKey}</td>
              <td className={cn(CELL, NUMBER)}>{expectedText(row)}</td>
              <td className={cn(CELL, NUMBER)}>{formatWon(row.settledSum)}</td>
              <td className={cn(CELL, NUMBER)}>{diffText(row)}</td>
              <td className={cn(CELL, NUMBER)}>{row.settlementLineCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
