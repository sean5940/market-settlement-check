import type { ReconcileResult } from './types'

export const CSV_HEADERS: readonly string[] = ['분류', '묶음 키', '기대 금액', '정산 금액 합', '차액', '주문 행 번호', '정산 행 번호']

export function resultToCsv(result: ReconcileResult): string {
  return ''
}

export function csvFileName(result: ReconcileResult): string {
  return ''
}

export function downloadResultCsv(result: ReconcileResult): void {}
