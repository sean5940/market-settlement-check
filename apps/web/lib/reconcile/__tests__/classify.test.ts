// @vitest-environment node
// 주문 한 건의 분류 순서(ADR-0002 2.6). 대조 기간은 2026-10-01~2026-10-31 로 둔다.
import { describe, expect, it } from 'vitest'
import { classifyOrder, classifyOrphan, type OrderFacts } from '../classify'

const WINDOW = { start: '2026-10-01', end: '2026-10-31' }

function facts(overrides: Partial<OrderFacts>): OrderFacts {
  const lineAmounts = overrides.lineAmounts ?? []
  return {
    expected: 10000,
    settledSum: lineAmounts.reduce((sum, amount) => sum + amount, 0),
    lineAmounts,
    confirmDate: '2026-10-10',
    status: 'other',
    ...overrides,
  }
}

describe('정산이 모자란 주문의 정산 대기 판정', () => {
  it('구매확정일이 비었으면 정산 줄이 있어도 정산 대기이고 남은 금액은 기대 금액에서 정산 합을 뺀 값이다', () => {
    const result = classifyOrder('smartstore', facts({ confirmDate: null, lineAmounts: [4000] }), WINDOW)

    expect(result).toEqual({ category: 'pending', remaining: 6000 })
  })

  it('요청 중인 주문은 정산 대기이고 구매확정으로 바꾸면 미정산이 된다', () => {
    const requested = classifyOrder('smartstore', facts({ status: 'requested' }), WINDOW)
    const other = classifyOrder('smartstore', facts({ status: 'other' }), WINDOW)

    expect(requested).toEqual({ category: 'pending', remaining: 10000 })
    expect(other.category).toBe('unsettled')
  })

  it('주문 상태 열이 없어도(상태 null) 구매확정일만으로 판정한다', () => {
    expect(classifyOrder('smartstore', facts({ status: null }), WINDOW).category).toBe('unsettled')
    expect(classifyOrder('smartstore', facts({ status: null, confirmDate: null }), WINDOW).category).toBe('pending')
  })

  it('정산 줄이 없고 1차 예정일이 기준일 다음 날이면 정산 대기이고 기준일 당일이면 미정산이다', () => {
    // 구매확정 2026-10-29 → 1차 예정일 2026-11-01, 구매확정 2026-10-28 → 1차 예정일 2026-10-31.
    const after = classifyOrder('smartstore', facts({ confirmDate: '2026-10-29' }), WINDOW)
    const same = classifyOrder('smartstore', facts({ confirmDate: '2026-10-28' }), WINDOW)

    expect(after).toEqual({ category: 'pending', remaining: 10000 })
    expect(same).toEqual({ category: 'unsettled', remaining: null })
  })

  it('정산 줄이 없고 1차 예정일이 시작일 전날이면 대조 기간 밖이고 시작일 당일이면 미정산이다', () => {
    // 구매확정 2026-09-27 → 1차 예정일 2026-09-30, 구매확정 2026-09-28 → 1차 예정일 2026-10-01.
    const before = classifyOrder('smartstore', facts({ confirmDate: '2026-09-27' }), WINDOW)
    const same = classifyOrder('smartstore', facts({ confirmDate: '2026-09-28' }), WINDOW)

    expect(before).toEqual({ category: 'out_of_window', remaining: null })
    expect(same).toEqual({ category: 'unsettled', remaining: null })
  })
})

describe('쿠팡 남은 금액 규칙', () => {
  // 구매확정 2026-10-05 의 남은 금액 예정일은 2026-12-04 로 기준일 뒤다.
  const coupang = (lineAmounts: number[], overrides: Partial<OrderFacts> = {}) =>
    classifyOrder('coupang', facts({ confirmDate: '2026-10-05', lineAmounts, ...overrides }), WINDOW)

  it('남은 금액이 상한 30% 와 같으면 정산 대기이고 1원 더 크면 공제액 차이다', () => {
    expect(coupang([7000])).toEqual({ category: 'pending', remaining: 3000 })
    expect(coupang([6999])).toEqual({ category: 'deduction', remaining: null })
  })

  it('상한은 원 단위로 올림한다', () => {
    // 10001 의 30% 는 3000.3 이라 상한이 3001 이다.
    expect(coupang([7000], { expected: 10001 })).toEqual({ category: 'pending', remaining: 3001 })
    expect(coupang([6999], { expected: 10001 }).category).toBe('deduction')
  })

  it('남은 금액 예정일이 기준일 이하이면 상한 안이어도 공제액 차이다', () => {
    // 구매확정 2026-08-03 의 남은 금액 예정일은 2026-10-04 로 기준일 앞이다.
    expect(coupang([7000], { confirmDate: '2026-08-03' }).category).toBe('deduction')
  })

  it('스마트스토어는 남은 금액 규칙이 없어 같은 부족분이 공제액 차이다', () => {
    const result = classifyOrder('smartstore', facts({ confirmDate: '2026-10-05', lineAmounts: [7000] }), WINDOW)

    expect(result.category).toBe('deduction')
  })
})

describe('정산이 같거나 넘치는 주문', () => {
  it('기대 금액 0원이면 구매확정일이 비어도 일치다', () => {
    const result = classifyOrder('smartstore', facts({ expected: 0, confirmDate: null, status: 'completed' }), WINDOW)

    expect(result).toEqual({ category: 'matched', remaining: null })
  })

  it('같은 금액 정산 줄이 둘이면 중복 정산이고 금액이 다른 줄 둘이면 공제액 차이다', () => {
    const duplicate = classifyOrder('smartstore', facts({ expected: 20000, lineAmounts: [20000, 20000] }), WINDOW)
    const different = classifyOrder('smartstore', facts({ expected: 20000, lineAmounts: [20000, 5000] }), WINDOW)

    expect(duplicate.category).toBe('duplicate')
    expect(different.category).toBe('deduction')
  })
})

describe('주문 없는 정산 줄', () => {
  it('주문일이 주문 파일 주문일 최솟값보다 앞서야 대조 기간 밖이다', () => {
    expect(classifyOrphan('2026-09-14', '2026-09-15')).toBe('out_of_window')
    expect(classifyOrphan('2026-09-15', '2026-09-15')).toBe('orphan')
  })

  it('정산 줄 주문일이나 주문 파일 최솟값이 없으면 주문 없는 정산이다', () => {
    expect(classifyOrphan(null, '2026-09-15')).toBe('orphan')
    expect(classifyOrphan('2026-09-01', null)).toBe('orphan')
  })
})
