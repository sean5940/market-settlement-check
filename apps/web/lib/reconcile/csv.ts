import { CATEGORY_LABELS } from './types'
import type { Market, ReconcileResult, SourceRow } from './types'

export const CSV_HEADERS: readonly string[] = ['분류', '묶음 키', '기대 금액', '정산 금액 합', '차액', '주문 행 번호', '정산 행 번호']

const BOM = String.fromCharCode(0xfeff)
const LINE_END = '\r\n'

const MARKET_NAMES: Record<Market, string> = { smartstore: '스마트스토어', coupang: '쿠팡' }

// 쉼표·큰따옴표·줄바꿈이 든 칸은 큰따옴표로 감싸고 안의 큰따옴표를 둘로 쓴다.
function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

const sourceLabel = (source: SourceRow): string => `${source.fileName}:${source.rowNumber}`

export function resultToCsv(result: ReconcileResult): string {
  const lines = [CSV_HEADERS.map(csvCell).join(',')]
  for (const row of result.rows) {
    const cells = [
      CATEGORY_LABELS[row.category],
      row.matchKey,
      row.expected === null ? '' : String(row.expected),
      String(row.settledSum),
      String(row.diff),
      row.orderRow === null ? '' : sourceLabel(row.orderRow),
      row.settlementRows.map(sourceLabel).join('; '),
    ]
    lines.push(cells.map(csvCell).join(','))
  }
  return BOM + lines.join(LINE_END) + LINE_END
}

export function csvFileName(result: ReconcileResult): string {
  return `정산맞춤표_${MARKET_NAMES[result.market]}_${result.windowStart}_${result.windowEnd}.csv`
}

export function downloadResultCsv(result: ReconcileResult): void {
  const blob = new Blob([resultToCsv(result)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = csvFileName(result)
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  // 같은 틱에 주소를 풀면 브라우저에 따라 내려받기가 시작되기 전에 끊길 수 있어 한 틱 미룬다.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
