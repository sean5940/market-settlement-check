import type { IsoDate } from './values'

export type Market = 'smartstore' | 'coupang'
export type FileKind = 'order' | 'settlement'
export type Category =
  | 'matched'
  | 'pending'
  | 'out_of_window'
  | 'unsettled'
  | 'deduction'
  | 'duplicate'
  | 'orphan'

export const DIFF_CATEGORIES: readonly Category[] = ['unsettled', 'deduction', 'duplicate', 'orphan']

export const CATEGORY_LABELS: Record<Category, string> = {
  matched: '일치',
  pending: '정산 대기',
  out_of_window: '대조 기간 밖',
  unsettled: '미정산',
  deduction: '공제액 차이',
  duplicate: '중복 정산',
  orphan: '주문 없는 정산',
}

export type OrderField = 'orderNo' | 'itemNo' | 'amount' | 'confirmDate' | 'status' | 'orderDate'
export type SettlementField = 'orderNo' | 'itemNo' | 'amount' | 'settleDate' | 'orderDate'

export const REQUIRED_ORDER_FIELDS: readonly OrderField[] = ['orderNo', 'itemNo', 'amount', 'confirmDate']
export const REQUIRED_SETTLEMENT_FIELDS: readonly SettlementField[] = ['orderNo', 'itemNo', 'amount', 'settleDate']

export type ColumnMapping<F extends string> = Record<F, number | null>

export interface SheetTable {
  fileName: string
  headers: string[]
  headerRowNumber: number
  rows: { rowNumber: number; cells: string[] }[]
}

export interface SourceRow {
  fileName: string
  rowNumber: number
  values: { header: string; value: string }[]
}

export interface ResultRow {
  id: string
  category: Category
  matchKey: string
  expected: number | null
  settledSum: number
  diff: number
  remaining: number | null
  settlementLineCount: number
  orderRow: SourceRow | null
  settlementRows: SourceRow[]
}

export interface Summary {
  counts: Record<Category, number>
  amounts: Record<Category, number>
  diffCount: number
  total: number
}

export interface ReconcileResult {
  resultId: string
  market: Market
  windowStart: IsoDate
  windowEnd: IsoDate
  rows: ResultRow[]
  summary: Summary
}
