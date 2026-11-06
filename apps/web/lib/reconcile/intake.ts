import type { ReadError } from './read'
import type { ColumnMapping, FileKind, Market, OrderField, SettlementField, SheetTable } from './types'

export const MAX_ORDER_FILES = 1 as const
export const MAX_SETTLEMENT_FILES = 5 as const

export type IntakeRejection = 'extension' | 'order_limit' | 'settlement_limit'

export interface UploadedFile {
  id: string
  fileName: string
  rowCount: number
  market: Market | null
  kind: FileKind | null
  readError: ReadError | null
  table: SheetTable | null
  mapping: ColumnMapping<OrderField> | ColumnMapping<SettlementField> | null
}

export function hasAcceptedExtension(fileName: string): boolean {
  return false
}

export function checkKindLimit(files: UploadedFile[], kind: FileKind): IntakeRejection | null {
  return null
}

export type StartHint =
  | { reason: 'no_files' }
  | { reason: 'missing_kind'; missing: FileKind }
  | { reason: 'missing_fields'; fields: string[] }

export function startHint(files: UploadedFile[]): StartHint | null {
  return null
}

export type StartBlock =
  | { reason: 'mixed_market'; otherMarketFiles: string[] }
  | { reason: 'window_too_long'; days: number }
  | { reason: 'no_settle_date' }

export function checkStartScope(files: UploadedFile[]): StartBlock | null {
  return null
}
