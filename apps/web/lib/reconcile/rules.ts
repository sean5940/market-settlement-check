import type { FileKind, Market, OrderField, SettlementField } from './types'
import type { IsoDate } from './values'

export type OrderStatusClass = 'completed' | 'requested' | 'other'

export interface FormatSignature {
  market: Market
  kind: FileKind
  required: string[]
  anyOf?: string[]
  forbidden?: string[]
}

export const FORMAT_SIGNATURES: readonly FormatSignature[] = []

export const COLUMN_ALIASES: Record<
  Market,
  { order: Record<OrderField, string[]>; settlement: Record<SettlementField, string[]> }
> = {
  smartstore: {
    order: { orderNo: [], itemNo: [], amount: [], confirmDate: [], status: [], orderDate: [] },
    settlement: { orderNo: [], itemNo: [], amount: [], settleDate: [], orderDate: [] },
  },
  coupang: {
    order: { orderNo: [], itemNo: [], amount: [], confirmDate: [], status: [], orderDate: [] },
    settlement: { orderNo: [], itemNo: [], amount: [], settleDate: [], orderDate: [] },
  },
}

export const COMPLETED_STATUSES: readonly string[] = []
export const REQUESTED_STATUSES: readonly string[] = []

export interface MarketRule {
  firstPaymentDate(confirmDate: IsoDate): IsoDate
  remainderDate(confirmDate: IsoDate): IsoDate | null
  remainderMaxRatio: number | null
}

export const MARKET_RULES: Record<Market, MarketRule> = {
  smartstore: { firstPaymentDate: () => '', remainderDate: () => null, remainderMaxRatio: null },
  coupang: { firstPaymentDate: () => '', remainderDate: () => null, remainderMaxRatio: null },
}

export function normalizeHeader(name: string): string {
  return ''
}

export function classifyStatus(value: string): OrderStatusClass {
  return 'completed'
}
