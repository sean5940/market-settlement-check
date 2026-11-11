// @vitest-environment node
// 결과 화면의 표시 규칙(금액 문구, 범위 줄, 표 정렬, 기대 금액·차액 칸 문구).
import { describe, expect, it } from 'vitest'
import { diffText, expectedText, formatWon, rangeText, sortResultRows } from '../_result/format'
import type { Category, ResultRow } from '@/lib/reconcile/types'

function rowOf(id: string, category: Category, diff: number, overrides: Partial<ResultRow> = {}): ResultRow {
  return {
    id,
    category,
    matchKey: id,
    expected: 10000,
    settledSum: 10000 + diff,
    diff,
    remaining: null,
    settlementLineCount: 1,
    orderRow: null,
    settlementRows: [],
    ...overrides,
  }
}

const idsOf = (rows: ResultRow[]): string[] => rows.map((row) => row.id)

describe('금액 문구', () => {
  it('음수 금액은 앞에 -를 붙이고 천 단위마다 쉼표를 찍는다', () => {
    expect(formatWon(-41000)).toBe('-41,000원')
    expect(formatWon(1234567)).toBe('1,234,567원')
  })

  it('0 은 부호 없이 0원이다', () => {
    expect(formatWon(0)).toBe('0원')
    expect(formatWon(-0)).toBe('0원')
  })
})

describe('범위 줄', () => {
  it('스마트스토어 대조 기간을 마켓 이름과 점으로 나눈 날짜로 보인다', () => {
    expect(rangeText('smartstore', '2026-10-01', '2026-10-31')).toBe('스마트스토어, 정산일 2026.10.01 ~ 2026.10.31')
  })

  it('쿠팡 대조 기간을 쿠팡 이름으로 보인다', () => {
    expect(rangeText('coupang', '2026-09-01', '2026-09-30')).toBe('쿠팡, 정산일 2026.09.01 ~ 2026.09.30')
  })
})

describe('결과 표 정렬', () => {
  it('입력 순서와 상관없이 차이 넷, 일치, 정산 대기, 대조 기간 밖 순으로 늘어선다', () => {
    const rows = [
      rowOf('out', 'out_of_window', 0),
      rowOf('pending', 'pending', -3000),
      rowOf('matched', 'matched', 0),
      rowOf('orphan', 'orphan', 8000),
      rowOf('duplicate', 'duplicate', 20000),
      rowOf('deduction', 'deduction', -500),
      rowOf('unsettled', 'unsettled', -41000),
    ]

    expect(idsOf(sortResultRows(rows))).toEqual(['unsettled', 'deduction', 'duplicate', 'orphan', 'matched', 'pending', 'out'])
  })

  it('같은 분류 안에서는 부호와 상관없이 차액 절댓값이 큰 행이 앞선다', () => {
    const rows = [rowOf('small', 'deduction', -500), rowOf('plus', 'deduction', 1200), rowOf('big', 'deduction', -3000)]

    expect(idsOf(sortResultRows(rows))).toEqual(['big', 'plus', 'small'])
  })

  it('분류와 차액 절댓값이 같으면 입력 순서를 지킨다', () => {
    const rows = [rowOf('second', 'deduction', -500), rowOf('first', 'deduction', 500), rowOf('third', 'deduction', -500)]

    expect(idsOf(sortResultRows(rows))).toEqual(['second', 'first', 'third'])
  })
})

describe('기대 금액 칸', () => {
  it('기대 금액이 있으면 금액 문구로 보인다', () => {
    expect(expectedText({ expected: 18000 })).toBe('18,000원')
  })

  it('기대 금액이 없는 주문 없는 정산 행은 -로 보인다', () => {
    expect(expectedText({ expected: null })).toBe('-')
  })
})

describe('차액 칸', () => {
  it('정산 대기 행은 차액 대신 남은 금액을 보인다', () => {
    expect(diffText(rowOf('p', 'pending', -3000, { remaining: 3000 }))).toBe('남은 금액 3,000원')
  })

  it('정산 대기가 아닌 행은 차액을 금액 문구로 보인다', () => {
    expect(diffText(rowOf('d', 'deduction', -500))).toBe('-500원')
  })
})
