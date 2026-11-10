import type { ReadError } from './read'
import {
  REQUIRED_ORDER_FIELDS,
  REQUIRED_SETTLEMENT_FIELDS,
  type ColumnMapping,
  type FileKind,
  type Market,
  type OrderField,
  type SettlementField,
  type SheetTable,
} from './types'
import { daysInclusive, parseDate, type IsoDate } from './values'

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

const MAX_WINDOW_DAYS = 31

// 읽기에 성공하고 마켓·종류가 정해진 파일만 시작 조건 판정에 쓴다.
type ReadyFile = UploadedFile & { market: Market; kind: FileKind }

function readyFiles(files: UploadedFile[]): ReadyFile[] {
  return files.filter((file): file is ReadyFile => file.readError === null && file.market !== null && file.kind !== null)
}

export function hasAcceptedExtension(fileName: string): boolean {
  return /\.(xlsx|csv)$/i.test(fileName)
}

export function checkKindLimit(files: UploadedFile[], kind: FileKind): IntakeRejection | null {
  const count = files.filter((file) => file.readError === null && file.kind === kind).length
  if (kind === 'order') return count >= MAX_ORDER_FILES ? 'order_limit' : null
  return count >= MAX_SETTLEMENT_FILES ? 'settlement_limit' : null
}

export type StartHint =
  | { reason: 'no_files' }
  | { reason: 'missing_kind'; missing: FileKind }
  | { reason: 'missing_fields'; fields: string[] }

const FIELD_LABELS: Record<OrderField | SettlementField, string> = {
  orderNo: '주문번호',
  itemNo: '상품주문번호',
  amount: '비교 금액',
  confirmDate: '구매확정일',
  settleDate: '정산일',
  status: '주문 상태',
  orderDate: '주문일',
}

function missingFieldLabels(file: ReadyFile): string[] {
  const required: readonly (OrderField | SettlementField)[] =
    file.kind === 'order' ? REQUIRED_ORDER_FIELDS : REQUIRED_SETTLEMENT_FIELDS
  const mapping = file.mapping as Partial<Record<OrderField | SettlementField, number | null>> | null
  return required.filter((field) => (mapping?.[field] ?? null) === null).map((field) => FIELD_LABELS[field])
}

export function startHint(files: UploadedFile[]): StartHint | null {
  const ready = readyFiles(files)
  if (ready.length === 0) return { reason: 'no_files' }
  if (!ready.some((file) => file.kind === 'order')) return { reason: 'missing_kind', missing: 'order' }
  if (!ready.some((file) => file.kind === 'settlement')) return { reason: 'missing_kind', missing: 'settlement' }

  const ordered = [...ready.filter((file) => file.kind === 'order'), ...ready.filter((file) => file.kind === 'settlement')]
  const fields = [...new Set(ordered.flatMap(missingFieldLabels))]
  return fields.length > 0 ? { reason: 'missing_fields', fields } : null
}

export type StartBlock =
  | { reason: 'mixed_market'; otherMarketFiles: string[] }
  | { reason: 'window_too_long'; days: number }
  | { reason: 'no_settle_date' }

function readSettleDates(file: ReadyFile): IsoDate[] {
  const column = (file.mapping as ColumnMapping<SettlementField> | null)?.settleDate ?? null
  if (column === null || file.table === null) return []
  return file.table.rows.flatMap((row) => {
    const date = parseDate(row.cells[column] ?? '')
    return date === null ? [] : [date]
  })
}

export function checkStartScope(files: UploadedFile[]): StartBlock | null {
  const ready = readyFiles(files)
  const baseMarket = (ready.find((file) => file.kind === 'order') ?? ready[0])?.market
  const otherMarketFiles = ready.filter((file) => file.market !== baseMarket).map((file) => file.fileName)
  if (otherMarketFiles.length > 0) return { reason: 'mixed_market', otherMarketFiles }

  const dates = ready.filter((file) => file.kind === 'settlement').flatMap(readSettleDates).sort()
  const start = dates[0]
  const end = dates[dates.length - 1]
  if (start === undefined || end === undefined) return { reason: 'no_settle_date' }

  const days = daysInclusive(start, end)
  return days > MAX_WINDOW_DAYS ? { reason: 'window_too_long', days } : null
}
