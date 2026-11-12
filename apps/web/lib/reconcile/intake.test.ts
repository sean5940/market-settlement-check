import { describe, expect, it } from 'vitest'
import { checkKindLimit, checkStartScope, hasAcceptedExtension, startHint, type UploadedFile } from './intake'
import type { ColumnMapping, OrderField, SettlementField } from './types'

const ORDER_MAPPING: ColumnMapping<OrderField> = {
  orderNo: 0,
  itemNo: 1,
  amount: 2,
  confirmDate: 3,
  status: null,
  orderDate: null,
}
const SETTLEMENT_MAPPING: ColumnMapping<SettlementField> = {
  orderNo: 0,
  itemNo: 1,
  amount: 2,
  settleDate: 3,
  orderDate: null,
}

function orderFile(fileName = 'order.xlsx', overrides: Partial<UploadedFile> = {}): UploadedFile {
  return {
    id: fileName,
    fileName,
    rowCount: 1,
    market: 'smartstore',
    kind: 'order',
    readError: null,
    table: { fileName, headers: [], headerRowNumber: 1, rows: [{ rowNumber: 2, cells: ['1', '2', '100', '2026-09-20'] }] },
    mapping: ORDER_MAPPING,
    ...overrides,
  }
}

// 정산일 칸이 settleDates 인 정산 파일. 정산일 열은 3번째(0부터) 열이다.
function settlementFile(fileName: string, settleDates: string[], overrides: Partial<UploadedFile> = {}): UploadedFile {
  return {
    id: fileName,
    fileName,
    rowCount: settleDates.length,
    market: 'smartstore',
    kind: 'settlement',
    readError: null,
    table: {
      fileName,
      headers: [],
      headerRowNumber: 1,
      rows: settleDates.map((date, i) => ({ rowNumber: i + 2, cells: ['1', '2', '100', date] })),
    },
    mapping: SETTLEMENT_MAPPING,
    ...overrides,
  }
}

const settlementsOf = (count: number): UploadedFile[] =>
  Array.from({ length: count }, (_, n) => settlementFile(`settle-${n}.csv`, ['2026-10-01']))

describe('받을 수 있는 확장자', () => {
  it('xlsx 와 csv 는 대소문자와 상관없이 받는다', () => {
    expect(hasAcceptedExtension('a.xlsx')).toBe(true)
    expect(hasAcceptedExtension('a.CSV')).toBe(true)
  })

  it('xls·pdf 와 확장자 뒤에 다른 글자가 더 붙은 파일은 거절한다', () => {
    expect(hasAcceptedExtension('a.xls')).toBe(false)
    expect(hasAcceptedExtension('a.pdf')).toBe(false)
    expect(hasAcceptedExtension('a.xlsx.pdf')).toBe(false)
  })
})

describe('종류별 개수 한도', () => {
  it('주문 파일이 없으면 받고 1개가 있으면 order_limit 이다', () => {
    expect(checkKindLimit([], 'order')).toBeNull()
    expect(checkKindLimit([orderFile()], 'order')).toBe('order_limit')
  })

  it('정산 파일이 4개이면 받고 5개이면 settlement_limit 이다', () => {
    expect(checkKindLimit(settlementsOf(4), 'settlement')).toBeNull()
    expect(checkKindLimit(settlementsOf(5), 'settlement')).toBe('settlement_limit')
  })

  it('읽기에 실패한 파일은 개수에 넣지 않는다', () => {
    const failed = orderFile('broken.xlsx', { readError: 'corrupt', table: null, mapping: null })
    expect(checkKindLimit([failed], 'order')).toBeNull()
  })

  it('다른 종류의 파일은 개수에 넣지 않는다', () => {
    expect(checkKindLimit(settlementsOf(5), 'order')).toBeNull()
  })
})

describe('대조 시작 범위 검사', () => {
  const rangeTo = (end: string) => [orderFile(), settlementFile('settle.csv', ['2026-10-01', end])]

  it('정산일이 31일 안이면 막지 않고 32일이면 window_too_long 이다', () => {
    expect(checkStartScope(rangeTo('2026-10-31'))).toBeNull()
    expect(checkStartScope(rangeTo('2026-11-01'))).toEqual({ reason: 'window_too_long', days: 32 })
  })

  it('정산 파일이 여럿이면 파일을 가로질러 가장 이른 날과 가장 늦은 날로 센다', () => {
    const files = [orderFile(), settlementFile('a.csv', ['2026-10-01']), settlementFile('b.csv', ['2026-11-01'])]
    expect(checkStartScope(files)).toEqual({ reason: 'window_too_long', days: 32 })
  })

  it('읽을 수 없는 정산일 칸은 건너뛰고 읽힌 날만으로 센다', () => {
    const files = [orderFile(), settlementFile('settle.csv', ['', '날짜아님', '2026-10-05', '2026-10-06'])]
    expect(checkStartScope(files)).toBeNull()
  })

  it('정산일 칸이 모두 비었으면 no_settle_date 이다', () => {
    expect(checkStartScope([orderFile(), settlementFile('settle.csv', ['', ''])])).toEqual({ reason: 'no_settle_date' })
  })

  it('정산일 열을 연결하지 않았으면 no_settle_date 이다', () => {
    const unmapped = settlementFile('settle.csv', ['2026-10-01'], { mapping: { ...SETTLEMENT_MAPPING, settleDate: null } })
    expect(checkStartScope([orderFile(), unmapped])).toEqual({ reason: 'no_settle_date' })
  })

  it('주문 파일과 마켓이 다른 파일이 있으면 mixed_market 이고 파일 이름을 모두 낸다', () => {
    const files = [
      orderFile(),
      settlementFile('coupang-a.csv', ['2026-10-01'], { market: 'coupang' }),
      settlementFile('coupang-b.csv', ['2026-10-01'], { market: 'coupang' }),
    ]
    expect(checkStartScope(files)).toEqual({ reason: 'mixed_market', otherMarketFiles: ['coupang-a.csv', 'coupang-b.csv'] })
  })

  it('마켓이 섞였고 기간도 31일을 넘으면 mixed_market 을 먼저 낸다', () => {
    const files = [orderFile(), settlementFile('coupang.csv', ['2026-10-01', '2026-12-01'], { market: 'coupang' })]
    expect(checkStartScope(files)).toEqual({ reason: 'mixed_market', otherMarketFiles: ['coupang.csv'] })
  })

  it('읽기에 실패했거나 종류를 모르는 파일은 마켓과 정산일 판정에서 뺀다', () => {
    const unreadable = settlementFile('broken.csv', ['2030-01-01'], { market: 'coupang', readError: 'corrupt' })
    const unknown = settlementFile('unknown.csv', ['2030-01-01'], { market: null, kind: null })
    expect(checkStartScope([orderFile(), settlementFile('settle.csv', ['2026-10-01']), unreadable, unknown])).toBeNull()
  })
})

describe('대조 시작 안내', () => {
  it('올린 파일이 없으면 no_files 이다', () => {
    expect(startHint([])).toEqual({ reason: 'no_files' })
  })

  it('읽기에 실패했거나 종류를 모르는 파일만 있으면 no_files 이다', () => {
    const failed = orderFile('broken.xlsx', { readError: 'encrypted', table: null, mapping: null })
    const unknown = orderFile('unknown.csv', { market: null, kind: null, mapping: null })
    expect(startHint([failed, unknown])).toEqual({ reason: 'no_files' })
  })

  it('주문 파일만 있으면 정산 파일이, 정산 파일만 있으면 주문 파일이 빠졌다고 안내한다', () => {
    expect(startHint([orderFile()])).toEqual({ reason: 'missing_kind', missing: 'settlement' })
    expect(startHint([settlementFile('settle.csv', ['2026-10-01'])])).toEqual({ reason: 'missing_kind', missing: 'order' })
  })

  it('필수 항목이 연결되지 않은 파일이 여럿이면 항목 이름을 주문 파일 먼저 중복 없이 낸다', () => {
    const files = [
      settlementFile('settle-a.csv', [], { mapping: { ...SETTLEMENT_MAPPING, amount: null, settleDate: null } }),
      orderFile('order.xlsx', { mapping: { ...ORDER_MAPPING, amount: null, confirmDate: null } }),
      settlementFile('settle-b.csv', [], { mapping: { ...SETTLEMENT_MAPPING, amount: null } }),
    ]
    expect(startHint(files)).toEqual({ reason: 'missing_fields', fields: ['비교 금액', '구매확정일', '정산일'] })
  })

  it('필수 항목이 모두 연결되면 선택 항목이 비어 있어도 안내하지 않는다', () => {
    expect(startHint([orderFile(), settlementFile('settle.csv', ['2026-10-01'])])).toBeNull()
  })
})
