import type { ColumnMapping, Category, Market, OrderField, ReconcileResult, ResultRow, SettlementField, SheetTable, Summary } from './types'

export interface ReconcileInput {
  market: Market
  order: { table: SheetTable; mapping: ColumnMapping<OrderField> }
  settlements: { table: SheetTable; mapping: ColumnMapping<SettlementField> }[]
}

export type ProgressStep = 'read' | 'map' | 'match' | 'build'

export interface Progress {
  step: ProgressStep
  done: number
  total: number
  percent: number
}

export function reconcile(input: ReconcileInput, onProgress?: (p: Progress) => void): ReconcileResult {
  return {
    resultId: '',
    market: 'smartstore',
    windowStart: '',
    windowEnd: '',
    rows: [],
    summary: {
      counts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
      amounts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
      diffCount: 0,
      total: 0,
    },
  }
}

export function summarize(rows: ResultRow[]): Summary {
  return {
    counts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
    amounts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
    diffCount: 0,
    total: 0,
  }
}

export function filterRows(rows: ResultRow[], filter: Category | 'all'): ResultRow[] {
  return []
}
