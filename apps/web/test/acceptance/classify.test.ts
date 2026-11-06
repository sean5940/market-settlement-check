// @vitest-environment node
// 대조 분류 규칙(TC 015~024). reconcile()·classifyOrphan() 의 반환값만 본다.
import { describe, expect, it } from 'vitest'
import { classifyOrphan } from '@/lib/reconcile/classify'
import { reconcile } from '@/lib/reconcile/reconcile'
import { anchorLines, keyOf, lineOf, orderInput, rowByKey, type LineSpec, type OrderSpec } from './helpers'

// 일치 주문 하나로 대조 기간을 2026-10-01~2026-10-31 로 잡고, 대상 주문을 그 옆에 둔다.
function reconcileWithAnchor(market: 'smartstore' | 'coupang', orders: OrderSpec[], lines: LineSpec[] = []) {
  const anchor = anchorLines()
  return reconcile(orderInput({ market, orders: [anchor.order, ...orders], lines: [...anchor.lines, ...lines], orderDateMapped: false }))
}

describe('분류 규칙', () => {
  it('TC-market-settlement-check-015 정산 줄 셋을 한 주문 한 행으로 합친다', () => {
    const order: OrderSpec = { orderNo: '7100000015', itemNo: '9100000000000015', confirmDate: '2026-09-28', amount: 30000 }
    const line = lineOf(order, '2026-10-01', 10000)

    const result = reconcile(orderInput({ market: 'smartstore', orders: [order], lines: [line, line, line] }))

    const rows = result.rows.filter((r) => r.matchKey === keyOf(order))
    expect(rows).toHaveLength(1)
    expect(rows[0]?.category).toBe('matched')
    expect(rows[0]?.settlementLineCount).toBe(3)
    expect(rows[0]?.settledSum).toBe(30000)
    expect(rows[0]?.diff).toBe(0)
  })

  it('TC-market-settlement-check-016 정산 예정일이 기준일 뒤인 정산 줄 없는 주문은 정산 대기이고 차이가 아니다', () => {
    const order: OrderSpec = { orderNo: '7100000016', itemNo: '9100000000000016', confirmDate: '2026-10-29', amount: 15000 }

    const result = reconcileWithAnchor('smartstore', [order])

    expect(rowByKey(result, keyOf(order))?.category).toBe('pending')
    expect(result.summary.diffCount).toBe(0)
  })

  it('TC-market-settlement-check-017 구매확정일이 빈 주문과 반품 요청 주문은 정산 대기다', () => {
    const orderA: OrderSpec = { orderNo: '7100000017', itemNo: '9100000000000017', confirmDate: null, status: '배송완료', amount: 11000 }
    const orderB: OrderSpec = { orderNo: '7100000018', itemNo: '9100000000000018', confirmDate: '2026-10-10', status: '반품요청', amount: 12000 }

    const result = reconcileWithAnchor('smartstore', [orderA, orderB])

    expect(rowByKey(result, keyOf(orderA))?.category).toBe('pending')
    expect(rowByKey(result, keyOf(orderB))?.category).toBe('pending')

    // 같은 입력에서 B 의 상태만 구매확정으로 바꾸면 판정이 정산 대기에서 미정산으로 달라진다.
    const confirmedB: OrderSpec = { ...orderB, status: '구매확정' }
    const changed = reconcileWithAnchor('smartstore', [orderA, confirmedB])

    expect(rowByKey(changed, keyOf(confirmedB))?.category).toBe('unsettled')
  })

  it('TC-market-settlement-check-018 쿠팡 1차 정산만 있고 남은 30% 예정일이 기준일 뒤면 정산 대기와 남은 금액이다', () => {
    const order: OrderSpec = { orderNo: '8100000018', itemNo: '50000018', confirmDate: '2026-10-05', amount: 10000 }

    const result = reconcileWithAnchor('coupang', [order], [lineOf(order, '2026-10-01', 7000)])

    const row = rowByKey(result, keyOf(order))
    expect(row?.category).toBe('pending')
    expect(row?.remaining).toBe(3000)

    // 정산 줄을 6,000원으로 바꾸면 남은 4,000원이 상한 3,000원을 넘어 공제액 차이다.
    const lower = reconcileWithAnchor('coupang', [order], [lineOf(order, '2026-10-01', 6000)])

    const lowerRow = rowByKey(lower, keyOf(order))
    expect(lowerRow?.category).toBe('deduction')
    expect(lowerRow?.diff).toBe(-4000)
  })

  it('TC-market-settlement-check-019 정산 예정일이 대조 기간 안인데 정산 줄이 없으면 미정산이다', () => {
    const order: OrderSpec = { orderNo: '7100000019', itemNo: '9100000000000019', confirmDate: '2026-10-10', amount: 41000 }

    const result = reconcileWithAnchor('smartstore', [order])

    const row = rowByKey(result, keyOf(order))
    expect(row?.category).toBe('unsettled')
    expect(row?.diff).toBe(-41000)
    expect(result.summary.diffCount).toBe(1)
  })

  it('TC-market-settlement-check-020 정산 예정일이 시작일 앞인 정산 줄 없는 주문은 대조 기간 밖이다', () => {
    const order: OrderSpec = { orderNo: '7100000020', itemNo: '9100000000000020', confirmDate: '2026-09-20', amount: 7000 }

    const result = reconcileWithAnchor('smartstore', [order])

    expect(rowByKey(result, keyOf(order))?.category).toBe('out_of_window')
    expect(result.summary.diffCount).toBe(0)
  })

  it('TC-market-settlement-check-021 같은 금액 정산 줄이 둘이면 중복 정산이고 차액이 보인다', () => {
    const order: OrderSpec = { orderNo: '7100000021', itemNo: '9100000000000021', confirmDate: '2026-10-06', amount: 20000 }
    const line = lineOf(order, '2026-10-09', 20000)

    const result = reconcile(orderInput({ market: 'smartstore', orders: [order], lines: [line, line] }))

    const row = rowByKey(result, keyOf(order))
    expect(row?.category).toBe('duplicate')
    expect(row?.diff).toBe(20000)
    expect(row?.settlementLineCount).toBe(2)
  })

  it('TC-market-settlement-check-022 남은 금액 규칙에 걸리지 않는 부족은 공제액 차이다', () => {
    const order: OrderSpec = { orderNo: '7100000022', itemNo: '9100000000000022', confirmDate: '2026-10-05', amount: 18000 }

    const result = reconcile(orderInput({ market: 'smartstore', orders: [order], lines: [lineOf(order, '2026-10-08', 17500)] }))

    const row = rowByKey(result, keyOf(order))
    expect(row?.category).toBe('deduction')
    expect(row?.diff).toBe(-500)
  })

  it('TC-market-settlement-check-023 주문 없는 정산 줄은 두 주문일 열이 모두 있을 때만 기간 밖으로 가른다', () => {
    // 주문 파일 주문일은 2026-10-01~2026-10-31 이고 두 주문 모두 정산 줄과 금액이 맞아 일치한다.
    const early: OrderSpec = { orderNo: '7100000023', itemNo: '9100000000000023', orderDate: '2026-10-01', confirmDate: '2026-09-28', amount: 10000 }
    const late: OrderSpec = { orderNo: '7100000024', itemNo: '9100000000000024', orderDate: '2026-10-31', confirmDate: '2026-10-05', amount: 10000 }
    // 주문 파일에 없는 키의 정산 줄. X 는 주문일이 가장 이른 주문일보다 앞이고 Y 는 안이다.
    const lineX = { orderNo: '7100000090', itemNo: '9100000000000090', orderDate: '2026-09-20', settleDate: '2026-10-05', amount: 5000 }
    const lineY = { orderNo: '7100000091', itemNo: '9100000000000091', orderDate: '2026-10-10', settleDate: '2026-10-06', amount: 6000 }
    const lines = [lineOf(early, '2026-10-01', 10000), lineOf(late, '2026-10-31', 10000), lineX, lineY]

    const both = reconcile(orderInput({ market: 'smartstore', orders: [early, late], lines }))

    expect(rowByKey(both, keyOf(lineX))?.category).toBe('out_of_window')
    expect(rowByKey(both, keyOf(lineY))?.category).toBe('orphan')
    expect(both.summary.diffCount).toBe(1)

    // 주문 파일의 주문일 열 연결을 끊으면 둘 다 주문 없는 정산이다.
    const withoutOrderDate = reconcile(orderInput({ market: 'smartstore', orders: [early, late], lines, orderDateMapped: false }))

    expect(rowByKey(withoutOrderDate, keyOf(lineX))?.category).toBe('orphan')
    expect(rowByKey(withoutOrderDate, keyOf(lineY))?.category).toBe('orphan')
    expect(withoutOrderDate.summary.diffCount).toBe(2)

    expect(classifyOrphan('2026-09-20', '2026-10-01')).toBe('out_of_window')
    expect(classifyOrphan(null, '2026-10-01')).toBe('orphan')
    expect(classifyOrphan('2026-09-20', null)).toBe('orphan')
  })

  it('TC-market-settlement-check-024 취소 완료 주문은 기대 금액 0원 일치다', () => {
    const order: OrderSpec = { orderNo: '7100000026', itemNo: '9100000000000026', confirmDate: null, status: '취소완료', amount: 12000 }

    const result = reconcileWithAnchor('smartstore', [order])

    const row = rowByKey(result, keyOf(order))
    expect(row?.expected).toBe(0)
    expect(row?.category).toBe('matched')
  })
})
