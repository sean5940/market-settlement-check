'use client'

import type { JSX } from 'react'
import { cn } from '@/lib/utils'
import { CATEGORY_LABELS, DIFF_CATEGORIES } from '@/lib/reconcile/types'
import type { Category, Summary } from '@/lib/reconcile/types'
import { formatWon, SUMMARY_ORDER } from './format'
import { UX2 } from './keys'

const FILTER_KEYS: Record<Category | 'all', string> = {
  all: UX2.filter_all,
  matched: UX2.filter_matched,
  pending: UX2.filter_pending,
  out_of_window: UX2.filter_out_of_window,
  unsettled: UX2.filter_unsettled,
  deduction: UX2.filter_deduction,
  duplicate: UX2.filter_duplicate,
  orphan: UX2.filter_orphan,
}

interface SummaryFilterProps {
  summary: Summary
  filter: Category | 'all'
  onFilter(filter: Category | 'all'): void
}

interface CellProps {
  label: string
  // 차이 넷은 분류 이름 글자에 alert 색을 더한다(UXDR-0001).
  alert: boolean
  // 칸 아래 큰 숫자. 분류 칸은 금액 합, 전체 칸은 건수다.
  figure: string
  // 분류 이름 옆 건수. 전체 칸은 큰 숫자가 곧 건수라 비운다.
  count: string | null
  pressed: boolean
  ux: string
  onPress(): void
}

// 글자 사이에 공백 텍스트를 넣어 칸 글자가 「미정산 1건 -41,000원」 처럼 읽힌다. 세로로 쌓은 칸에서는 이 공백이 화면에 보이지 않는다.
function Cell(props: CellProps): JSX.Element {
  return (
    <button
      type="button"
      data-ux-key={props.ux}
      aria-pressed={props.pressed}
      className="flex min-h-11 cursor-pointer flex-col items-start gap-1 border-2 border-transparent bg-surface px-4 py-3 text-left aria-pressed:border-primary md:rounded-lg"
      onClick={props.onPress}
    >
      <span className="flex items-baseline gap-2">
        <span className={cn('text-xs font-semibold', props.alert && 'text-alert')}>{props.label}</span>
        {props.count !== null && (
          <>
            {' '}
            <span className="text-sm text-muted-foreground tabular-nums">{props.count}</span>
          </>
        )}
      </span>{' '}
      <span className="text-2xl font-semibold tabular-nums">{props.figure}</span>
    </button>
  )
}

// 요약 칸 여덟이 곧 거르기 버튼이다. 눌린 칸을 다시 눌러도 풀지 않는다. 전체로 돌아가려면 「전체」 칸을 누른다.
export function SummaryFilter({ summary, filter, onFilter }: SummaryFilterProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="분류별 요약, 누르면 그 분류만 봅니다"
      data-ux-key={UX2.summary}
      className="grid gap-px bg-border md:grid-cols-4 md:gap-2 md:bg-transparent"
    >
      {SUMMARY_ORDER.map((category) => (
        <Cell
          key={category}
          label={CATEGORY_LABELS[category]}
          alert={DIFF_CATEGORIES.includes(category)}
          count={`${summary.counts[category]}건`}
          figure={formatWon(summary.amounts[category])}
          pressed={filter === category}
          ux={FILTER_KEYS[category]}
          onPress={() => onFilter(category)}
        />
      ))}
      <Cell
        label="전체"
        alert={false}
        count={null}
        figure={`${summary.total}건`}
        pressed={filter === 'all'}
        ux={FILTER_KEYS.all}
        onPress={() => onFilter('all')}
      />
    </div>
  )
}
