// @vitest-environment node
// 결과 CSV 문자열과 파일 이름(ADR-0001 2.2). 내려받기 호출(downloadResultCsv)은 브라우저 전역이 필요해 여기서 다루지 않는다.
import { describe, expect, it } from 'vitest'
import { CSV_HEADERS, csvFileName, resultToCsv } from '../csv'
import type { ReconcileResult, ResultRow } from '../types'

const BOM = String.fromCharCode(0xfeff)

function rowOf(overrides: Partial<ResultRow>): ResultRow {
  return {
    id: 'order:7100000001|9100000000000001',
    category: 'matched',
    matchKey: '7100000001|9100000000000001',
    expected: 30000,
    settledSum: 30000,
    diff: 0,
    remaining: null,
    settlementLineCount: 0,
    orderRow: null,
    settlementRows: [],
    ...overrides,
  }
}

function resultOf(rows: ResultRow[], overrides: Partial<ReconcileResult> = {}): ReconcileResult {
  return {
    resultId: 'result-1',
    market: 'smartstore',
    windowStart: '2026-10-01',
    windowEnd: '2026-10-31',
    rows,
    summary: {
      counts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
      amounts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
      diffCount: 0,
      total: rows.length,
    },
    ...overrides,
  }
}

const source = (fileName: string, rowNumber: number) => ({ fileName, rowNumber, values: [] })

describe('결과 CSV 문자열', () => {
  it('BOM 과 머리 줄 다음에 행마다 한 줄이 오고 줄 끝은 CRLF 다', () => {
    const csv = resultToCsv(resultOf([rowOf({}), rowOf({ matchKey: 'K2', category: 'deduction', diff: -500 })]))

    const lines = csv.split('\r\n')
    expect(csv.startsWith(BOM + CSV_HEADERS.join(','))).toBe(true)
    // 마지막 줄 끝에도 CRLF 가 있어 split 결과의 끝은 빈 문자열이다.
    expect(lines).toHaveLength(4)
    expect(lines[3]).toBe('')
  })

  it('주문 행과 정산 행 번호는 파일 이름과 행 번호를 짝지어 적고 정산 행은 세미콜론과 공백으로 잇는다', () => {
    const row = rowOf({
      category: 'duplicate',
      expected: 20000,
      settledSum: 40000,
      diff: 20000,
      settlementLineCount: 2,
      orderRow: source('order.xlsx', 7),
      settlementRows: [source('settle.csv', 2), source('settle.csv', 3)],
    })

    const line = resultToCsv(resultOf([row])).split('\r\n')[1]

    expect(line).toBe('중복 정산,7100000001|9100000000000001,20000,40000,20000,order.xlsx:7,settle.csv:2; settle.csv:3')
  })

  it('주문 없는 정산은 기대 금액과 주문 행 번호 칸이 빈 칸이고 음수 차액은 쉼표 없이 적는다', () => {
    const row = rowOf({
      category: 'orphan',
      expected: null,
      settledSum: 1234567,
      diff: -1234567,
      settlementLineCount: 1,
      settlementRows: [source('settle.csv', 9)],
    })

    const line = resultToCsv(resultOf([row])).split('\r\n')[1]

    expect(line).toBe('주문 없는 정산,7100000001|9100000000000001,,1234567,-1234567,,settle.csv:9')
  })

  it('쉼표나 큰따옴표나 줄바꿈이 든 칸은 큰따옴표로 감싸고 안의 큰따옴표는 둘로 쓴다', () => {
    const row = rowOf({ matchKey: 'A,1', orderRow: source('a "중요".xlsx', 2), settlementRows: [source('줄\n바꿈.csv', 3)] })

    const csv = resultToCsv(resultOf([row]))

    expect(csv).toContain('"A,1"')
    expect(csv).toContain('"a ""중요"".xlsx:2"')
    expect(csv).toContain('"줄\n바꿈.csv:3"')
  })
})

describe('결과 CSV 파일 이름', () => {
  it('마켓 한국어 이름과 대조 시작일과 기준일로 짓는다', () => {
    const smartstore = csvFileName(resultOf([]))
    const coupang = csvFileName(resultOf([], { market: 'coupang', windowStart: '2026-09-01', windowEnd: '2026-09-30' }))

    expect(smartstore).toBe('정산맞춤표_스마트스토어_2026-10-01_2026-10-31.csv')
    expect(coupang).toBe('정산맞춤표_쿠팡_2026-09-01_2026-09-30.csv')
  })
})
