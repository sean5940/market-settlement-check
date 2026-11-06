import type { OrderStatusClass } from './rules'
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

export function classifyOrder(
  market: Market,
  facts: OrderFacts,
  window: Window,
): { category: Category; remaining: number | null } {
  return { category: 'matched', remaining: null }
}

export function classifyOrphan(
  lineOrderDate: IsoDate | null,
  earliestOrderDate: IsoDate | null,
): 'orphan' | 'out_of_window' {
  return 'orphan'
}
