import { MARKET_RULES, type OrderStatusClass } from './rules'
import type { Category, Market } from './types'
import type { IsoDate } from './values'

export interface OrderFacts {
  expected: number
  settledSum: number
  lineAmounts: number[]
  confirmDate: IsoDate | null
  status: OrderStatusClass | null
}

export interface Window {
  start: IsoDate
  end: IsoDate
}

// 정산이 모자란 주문(S < E)이 정산 대기, 대조 기간 밖, 미정산 중 어디인지 가린다. 어느 쪽도 아니면 null 이다.
function classifyShortfall(
  market: Market,
  facts: OrderFacts,
  period: Window,
): { category: Category; remaining: number | null } | null {
  const { expected, settledSum, lineAmounts, confirmDate, status } = facts
  const remaining = expected - settledSum
  if (confirmDate === null || status === 'requested') return { category: 'pending', remaining }

  const rule = MARKET_RULES[market]
  if (lineAmounts.length === 0) {
    const firstDate = rule.firstPaymentDate(confirmDate)
    if (firstDate > period.end) return { category: 'pending', remaining }
    if (firstDate < period.start) return { category: 'out_of_window', remaining: null }
    return { category: 'unsettled', remaining: null }
  }

  const remainderDate = rule.remainderDate(confirmDate)
  if (rule.remainderMaxRatio !== null && remainderDate !== null) {
    // 곱셈의 부동소수점 오차(예: 3000.0000000000005)가 올림에서 1원으로 새지 않게 소수 셋째 자리에서 한 번 반올림한다.
    const maxRemaining = Math.ceil(Math.round(expected * rule.remainderMaxRatio * 1000) / 1000)
    if (remaining <= maxRemaining && remainderDate > period.end) return { category: 'pending', remaining }
  }
  return null
}

export function classifyOrder(
  market: Market,
  facts: OrderFacts,
  period: Window,
): { category: Category; remaining: number | null } {
  const { expected, settledSum, lineAmounts } = facts
  if (settledSum < expected) {
    const shortfall = classifyShortfall(market, facts, period)
    if (shortfall) return shortfall
  }
  if (settledSum === expected) return { category: 'matched', remaining: null }
  // 금액이 같은 줄이 있으면 서로 다른 금액 수가 줄 수보다 적다. 한 주문에 줄이 몰려도 줄 수에 비례해 끝난다.
  const hasEqualLines = new Set(lineAmounts).size < lineAmounts.length
  if (settledSum > expected && hasEqualLines) return { category: 'duplicate', remaining: null }
  return { category: 'deduction', remaining: null }
}

export function classifyOrphan(
  lineOrderDate: IsoDate | null,
  earliestOrderDate: IsoDate | null,
): 'orphan' | 'out_of_window' {
  if (lineOrderDate !== null && earliestOrderDate !== null && lineOrderDate < earliestOrderDate) return 'out_of_window'
  return 'orphan'
}
