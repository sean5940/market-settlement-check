import { classifyOrder, classifyOrphan } from './classify'
import { classifyStatus, type OrderStatusClass } from './rules'
import { CATEGORY_LABELS, DIFF_CATEGORIES } from './types'
import type { ColumnMapping, Category, Market, OrderField, ReconcileResult, ResultRow, SettlementField, SheetTable, SourceRow, Summary } from './types'
import { normalizeKeyPart, parseAmount, parseDate, type IsoDate } from './values'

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

interface SettlementLine {
  table: SheetTable
  row: SheetTable['rows'][number]
  amount: number
  orderDate: IsoDate | null
}

interface OrderEntry {
  expected: number
  row: SheetTable['rows'][number]
  confirmDate: IsoDate | null
  status: OrderStatusClass | null
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

const cellOf = (row: SheetTable['rows'][number], column: number | null): string =>
  column === null ? '' : (row.cells[column] ?? '')

// 두 칸이 모두 비면 묶음 키가 없는 행이라 null 이다.
function matchKeyOf(row: SheetTable['rows'][number], orderNoColumn: number | null, itemNoColumn: number | null): string | null {
  const orderNo = normalizeKeyPart(cellOf(row, orderNoColumn))
  const itemNo = normalizeKeyPart(cellOf(row, itemNoColumn))
  return orderNo === '' && itemNo === '' ? null : `${orderNo}|${itemNo}`
}

function sourceRowOf(table: SheetTable, row: SheetTable['rows'][number]): SourceRow {
  return {
    fileName: table.fileName,
    rowNumber: row.rowNumber,
    values: table.headers.map((header, i) => ({ header, value: row.cells[i] ?? '' })),
  }
}

function newResultId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function emptyRecord(): Record<Category, number> {
  return Object.fromEntries(CATEGORIES.map((category) => [category, 0])) as Record<Category, number>
}

// 정산 파일 데이터 행의 정산일 최솟값과 최댓값이다. 읽힌 정산일이 없으면 둘 다 빈 문자열이다.
function settlementPeriod(settlements: ReconcileInput['settlements']): { start: IsoDate; end: IsoDate } {
  let start = ''
  let end = ''
  for (const { table, mapping } of settlements) {
    for (const row of table.rows) {
      const date = parseDate(cellOf(row, mapping.settleDate))
      if (date === null) continue
      if (start === '' || date < start) start = date
      if (end === '' || date > end) end = date
    }
  }
  return { start, end }
}

export function reconcile(input: ReconcileInput, onProgress?: (p: Progress) => void): ReconcileResult {
  const { market, order, settlements } = input
  const period = settlementPeriod(settlements)

  // 정산 줄을 묶음 키별로 한 번만 모은다.
  const linesByKey = new Map<string, SettlementLine[]>()
  const total = settlements.reduce((sum, { table }) => sum + table.rows.length, 0)
  let done = 0
  let reportedPercent = 0
  for (const { table, mapping } of settlements) {
    for (const row of table.rows) {
      const key = matchKeyOf(row, mapping.orderNo, mapping.itemNo)
      if (key !== null) {
        const line: SettlementLine = {
          table,
          row,
          amount: parseAmount(cellOf(row, mapping.amount)),
          orderDate: mapping.orderDate === null ? null : parseDate(cellOf(row, mapping.orderDate)),
        }
        const lines = linesByKey.get(key)
        if (lines) lines.push(line)
        else linesByKey.set(key, [line])
      }
      done += 1
      const percent = Math.floor((done / total) * 100)
      if (percent > reportedPercent) {
        reportedPercent = percent
        onProgress?.({ step: 'match', done, total, percent })
      }
    }
  }

  // 주문 파일에 같은 묶음 키 행이 여럿이면 한 행으로 합친다. 기대 금액은 합이고 나머지는 첫 행을 쓴다.
  const orders = new Map<string, OrderEntry>()
  let earliestOrderDate: IsoDate | null = null
  const { mapping: orderMapping, table: orderTable } = order
  for (const row of orderTable.rows) {
    if (orderMapping.orderDate !== null) {
      const orderDate = parseDate(cellOf(row, orderMapping.orderDate))
      if (orderDate !== null && (earliestOrderDate === null || orderDate < earliestOrderDate)) earliestOrderDate = orderDate
    }
    const key = matchKeyOf(row, orderMapping.orderNo, orderMapping.itemNo)
    if (key === null) continue
    const status = orderMapping.status === null ? null : classifyStatus(cellOf(row, orderMapping.status))
    const expected = status === 'completed' ? 0 : parseAmount(cellOf(row, orderMapping.amount))
    const entry = orders.get(key)
    if (entry) {
      entry.expected += expected
    } else {
      orders.set(key, { expected, row, confirmDate: parseDate(cellOf(row, orderMapping.confirmDate)), status })
    }
  }

  const rows: ResultRow[] = []
  for (const [key, entry] of orders) {
    const lines = linesByKey.get(key) ?? []
    const settledSum = lines.reduce((sum, line) => sum + line.amount, 0)
    const { category, remaining } = classifyOrder(
      market,
      {
        expected: entry.expected,
        settledSum,
        lineAmounts: lines.map((line) => line.amount),
        confirmDate: entry.confirmDate,
        status: entry.status,
      },
      period,
    )
    rows.push({
      id: `order:${key}`,
      category,
      matchKey: key,
      expected: entry.expected,
      settledSum,
      diff: settledSum - entry.expected,
      remaining,
      settlementLineCount: lines.length,
      orderRow: sourceRowOf(orderTable, entry.row),
      settlementRows: lines.map((line) => sourceRowOf(line.table, line.row)),
    })
  }

  // 주문 파일에 없는 키의 정산 줄은 줄마다 한 행이다.
  for (const [key, lines] of linesByKey) {
    if (orders.has(key)) continue
    for (const line of lines) {
      rows.push({
        id: `line:${line.table.fileName}:${line.row.rowNumber}`,
        category: classifyOrphan(line.orderDate, earliestOrderDate),
        matchKey: key,
        expected: null,
        settledSum: line.amount,
        diff: line.amount,
        remaining: null,
        settlementLineCount: 1,
        orderRow: null,
        settlementRows: [sourceRowOf(line.table, line.row)],
      })
    }
  }

  onProgress?.({ step: 'build', done: total, total, percent: 100 })
  return {
    resultId: newResultId(),
    market,
    windowStart: period.start,
    windowEnd: period.end,
    rows,
    summary: summarize(rows),
  }
}

export function summarize(rows: ResultRow[]): Summary {
  const counts = emptyRecord()
  const amounts = emptyRecord()
  for (const row of rows) {
    counts[row.category] += 1
    if (row.category === 'matched') amounts.matched += row.settledSum
    else if (row.category === 'pending') amounts.pending += row.remaining ?? 0
    else if (row.category === 'out_of_window') amounts.out_of_window += row.expected ?? row.settledSum
    else amounts[row.category] += row.diff
  }
  const diffCount = DIFF_CATEGORIES.reduce((sum, category) => sum + counts[category], 0)
  return { counts, amounts, diffCount, total: rows.length }
}

export function filterRows(rows: ResultRow[], filter: Category | 'all'): ResultRow[] {
  return filter === 'all' ? rows.slice() : rows.filter((row) => row.category === filter)
}
