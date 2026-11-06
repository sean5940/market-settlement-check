import type { ColumnMapping, FileKind, Market, OrderField, SettlementField } from './types'

export function findHeaderRow(rows: string[][]): number {
  return 0
}

export function detectFormat(headers: string[]): { market: Market; kind: FileKind } | null {
  return null
}

export function defaultOrderMapping(market: Market, headers: string[]): ColumnMapping<OrderField> {
  return { orderNo: null, itemNo: null, amount: null, confirmDate: null, status: null, orderDate: null }
}

export function defaultSettlementMapping(market: Market, headers: string[]): ColumnMapping<SettlementField> {
  return { orderNo: null, itemNo: null, amount: null, settleDate: null, orderDate: null }
}
