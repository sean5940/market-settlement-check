import { DIFF_CATEGORIES } from '@/lib/reconcile/types'
import type { Category, Market, ResultRow } from '@/lib/reconcile/types'
import type { IsoDate } from '@/lib/reconcile/values'

// csv.ts 가 마켓 이름을 내보내지 않아 화면용으로 따로 둔다.
const MARKET_NAMES: Record<Market, string> = { smartstore: '스마트스토어', coupang: '쿠팡' }

const WON = new Intl.NumberFormat('ko-KR')

/** 요약 칸과 결과 표가 따르는 분류 순서. 차이 넷이 먼저고 그 뒤에 일치, 정산 대기, 대조 기간 밖이 온다. */
export const SUMMARY_ORDER: readonly Category[] = [...DIFF_CATEGORIES, 'matched', 'pending', 'out_of_window']

/** 천 단위 쉼표와 「원」. 음수는 앞에 `-` 를 붙이고 0 은 부호 없이 `0원` 이다. */
export function formatWon(amount: number): string {
  return `${amount < 0 ? '-' : ''}${WON.format(Math.abs(amount))}원`
}

const dotted = (date: IsoDate): string => date.replace(/-/g, '.')

/** 범위 줄. 예: `스마트스토어, 정산일 2026.10.01 ~ 2026.10.31` */
export function rangeText(market: Market, start: IsoDate, end: IsoDate): string {
  return `${MARKET_NAMES[market]}, 정산일 ${dotted(start)} ~ ${dotted(end)}`
}

/** 분류를 SUMMARY_ORDER 순서로 먼저 가르고 같은 분류 안에서는 차액 절댓값이 큰 순으로 세운다. 같으면 입력 순서를 지킨다. */
export function sortResultRows(rows: readonly ResultRow[]): ResultRow[] {
  return [...rows].sort(
    (a, b) =>
      SUMMARY_ORDER.indexOf(a.category) - SUMMARY_ORDER.indexOf(b.category) || Math.abs(b.diff) - Math.abs(a.diff),
  )
}

/** 기대 금액 칸. 주문 없는 정산 행은 기대 금액이 없어 `-` 를 보인다. */
export function expectedText(row: Pick<ResultRow, 'expected'>): string {
  return row.expected === null ? '-' : formatWon(row.expected)
}

/** 차액 칸. 정산 대기 행은 차액 대신 남은 금액을 보인다. */
export function diffText(row: Pick<ResultRow, 'category' | 'diff' | 'remaining'>): string {
  return row.category === 'pending' && row.remaining !== null ? `남은 금액 ${formatWon(row.remaining)}` : formatWon(row.diff)
}
