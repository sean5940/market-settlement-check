// @vitest-environment node
// 주문 3,000행·정산 10,000행 규모에서 대조가 2초 안에 끝나고 진행률이 줄지 않는지 본다.
import { describe, expect, it } from 'vitest'
import { reconcile, type Progress, type ReconcileInput } from '../reconcile'
import type { SheetTable } from '../types'

const ORDER_COUNT = 3000
const LINE_COUNT = 10000
// 정산 줄 i 는 주문 (i % KEY_COUNT) 의 줄이다. 3,000 이상인 번호는 주문 파일에 없는 키라 주문 없는 정산이 된다.
const KEY_COUNT = 3500

const pad = (n: number, width: number) => String(n).padStart(width, '0')
const orderNoOf = (n: number) => `75${pad(n, 8)}`
const itemNoOf = (n: number) => `93${pad(n, 14)}`

function buildInput(): ReconcileInput {
  const orderTable: SheetTable = {
    fileName: 'scale-order.xlsx',
    headers: ['주문번호', '상품주문번호', '주문상태', '구매확정일', '정산예정금액'],
    headerRowNumber: 1,
    rows: Array.from({ length: ORDER_COUNT }, (_, n) => ({
      rowNumber: n + 2,
      cells: [orderNoOf(n), itemNoOf(n), '구매확정', '2026-09-20', String(10000 + n)],
    })),
  }
  const settleTable: SheetTable = {
    fileName: 'scale-settle.csv',
    headers: ['주문번호', '상품주문번호', '정산완료일', '정산금액'],
    headerRowNumber: 1,
    rows: Array.from({ length: LINE_COUNT }, (_, i) => {
      const n = i % KEY_COUNT
      const day = pad((i % 31) + 1, 2)
      return { rowNumber: i + 2, cells: [orderNoOf(n), itemNoOf(n), `2026-10-${day}`, String(5000 + n)] }
    }),
  }
  return {
    market: 'smartstore',
    order: { table: orderTable, mapping: { orderNo: 0, itemNo: 1, status: 2, confirmDate: 3, amount: 4, orderDate: null } },
    settlements: [{ table: settleTable, mapping: { orderNo: 0, itemNo: 1, settleDate: 2, amount: 3, orderDate: null } }],
  }
}

describe('대조 규모', () => {
  it('주문 3,000행과 정산 10,000행을 2초 안에 대조하고 진행률은 0에서 100 사이에서 줄지 않는다', () => {
    const input = buildInput()
    const reports: Progress[] = []

    const startedAt = performance.now()
    const result = reconcile(input, (progress) => reports.push(progress))
    const elapsedMs = performance.now() - startedAt

    expect(elapsedMs).toBeLessThan(2000)
    // 주문 3,000행에 주문 없는 정산 줄 1,000개가 행으로 더해진다.
    expect(result.rows).toHaveLength(4000)

    const percents = reports.map((report) => report.percent)
    expect(percents.length).toBeGreaterThan(0)
    expect(percents.every((percent) => percent >= 0 && percent <= 100)).toBe(true)
    expect(percents.every((percent, i) => i === 0 || percent >= (percents[i - 1] as number))).toBe(true)
    expect(percents[percents.length - 1]).toBe(100)
  })
})
