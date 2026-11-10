// @vitest-environment node
// 마켓별 정산 예정일 규칙(ADR-0002 2.5). 달력 일수로 센다.
import { describe, expect, it } from 'vitest'
import { MARKET_RULES } from '../rules'

describe('스마트스토어 정산 예정일', () => {
  it('구매확정일이 월말에 가까우면 3일 뒤가 다음 달로 넘어가고 남은 금액 규칙은 없다', () => {
    const rule = MARKET_RULES.smartstore

    expect(rule.firstPaymentDate('2026-10-29')).toBe('2026-11-01')
    expect(rule.firstPaymentDate('2026-10-10')).toBe('2026-10-13')
    expect(rule.remainderDate('2026-10-29')).toBeNull()
    expect(rule.remainderMaxRatio).toBeNull()
  })
})

describe('쿠팡 1차 정산 예정일', () => {
  it('일요일에 구매확정하면 그날을 주의 끝으로 보고 21일 뒤가 1차 정산 예정일이다', () => {
    // 2026-10-11 은 일요일이다.
    expect(MARKET_RULES.coupang.firstPaymentDate('2026-10-11')).toBe('2026-11-01')
  })

  it('월요일에 구매확정하면 그 주 일요일 기준이라 일요일 확정보다 7일 늦다', () => {
    // 2026-10-12 는 월요일이고 그 주 일요일은 2026-10-18 이다.
    expect(MARKET_RULES.coupang.firstPaymentDate('2026-10-12')).toBe('2026-11-08')
    expect(MARKET_RULES.coupang.firstPaymentDate('2026-10-05')).toBe('2026-11-01')
  })
})

describe('쿠팡 남은 금액 정산 예정일', () => {
  it('구매확정한 달의 두 달 뒤 1일에 3일을 더하고 상한 비율은 30%다', () => {
    const rule = MARKET_RULES.coupang

    expect(rule.remainderDate('2026-10-05')).toBe('2026-12-04')
    expect(rule.remainderDate('2026-08-03')).toBe('2026-10-04')
    expect(rule.remainderMaxRatio).toBe(0.3)
  })

  it('11월과 12월에 구매확정하면 두 달 뒤가 다음 해로 넘어간다', () => {
    const rule = MARKET_RULES.coupang

    expect(rule.remainderDate('2026-11-15')).toBe('2027-01-04')
    expect(rule.remainderDate('2026-12-31')).toBe('2027-02-04')
  })
})
