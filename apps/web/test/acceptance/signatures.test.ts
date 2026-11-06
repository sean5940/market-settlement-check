// @vitest-environment node
// ADR 6절 공개 함수의 시그니처 단위 확인(TC 042~046·055).
import { describe, expect, it } from 'vitest'
import { checkKindLimit, checkStartScope, hasAcceptedExtension, startHint } from '@/lib/reconcile/intake'
import { csvFileName, CSV_HEADERS, resultToCsv } from '@/lib/reconcile/csv'
import { defaultOrderMapping, defaultSettlementMapping, detectFormat, findHeaderRow } from '@/lib/reconcile/detect'
import { decodeCsvBytes, MAX_FILE_BYTES, readTable } from '@/lib/reconcile/read'
import { reconcile } from '@/lib/reconcile/reconcile'
import { normalizeHeader } from '@/lib/reconcile/rules'
import { CATEGORY_LABELS } from '@/lib/reconcile/types'
import { daysInclusive } from '@/lib/reconcile/values'
import { EMAIL_PATTERN, validatePreregistration } from '@/lib/preregister'
import {
  emptyCsv,
  encryptedXlsx,
  fmixOrderXlsx,
  fmixSettleCsv,
  fmixSettleCsvEucKr,
  mulberry32,
} from './fixtures/build-fixtures'
import {
  CP_ORDER_HEADERS,
  CP_SETTLE_HEADERS,
  FMIX_EXPECTED,
  FMIX_TOTAL_COUNT,
  FUNK_HEADERS,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
  fmixKey,
} from './fixtures/rows'
import { fmixInput, orderFile, parseCsvLine, settlementFile, toArrayBuffer } from './helpers'

const SETTLE_HEADER_LINE = '주문번호,상품주문번호,주문일,정산완료일,정산금액'

describe('시그니처 단위 확인', () => {
  it('TC-market-settlement-check-042 네 표본 머리 행을 형식과 기본 열 연결로 알아본다', () => {
    expect(detectFormat([...SS_ORDER_HEADERS])).toEqual({ market: 'smartstore', kind: 'order' })
    expect(detectFormat([...SS_SETTLE_HEADERS])).toEqual({ market: 'smartstore', kind: 'settlement' })
    expect(detectFormat([...CP_ORDER_HEADERS])).toEqual({ market: 'coupang', kind: 'order' })
    expect(detectFormat([...CP_SETTLE_HEADERS])).toEqual({ market: 'coupang', kind: 'settlement' })
    expect(detectFormat([...FUNK_HEADERS])).toBeNull()

    // 최종상품별총주문금액 열이 있어도 스마트스토어 주문 금액은 정산예정금액 열이다.
    expect(defaultOrderMapping('smartstore', [...SS_ORDER_HEADERS]).amount).toBe(SS_ORDER_HEADERS.indexOf('정산예정금액'))
    expect(defaultOrderMapping('coupang', [...CP_ORDER_HEADERS]).itemNo).toBe(CP_ORDER_HEADERS.indexOf('옵션ID'))
    const coupangSettlement = defaultSettlementMapping('coupang', [...CP_SETTLE_HEADERS])
    expect(coupangSettlement.amount).toBe(CP_SETTLE_HEADERS.indexOf('판매액'))
    expect(coupangSettlement.settleDate).toBe(CP_SETTLE_HEADERS.indexOf('정산일'))

    expect(normalizeHeader('구매 확정일')).toBe(normalizeHeader('구매확정일'))

    // 앞에 제목 행 두 줄이 있으면 머리 행은 0부터 세어 2번째다.
    const sheet = [['스마트스토어 주문 내역'], ['조회 기간: 2026-10-01 ~ 2026-10-31'], [...SS_ORDER_HEADERS], ['7300000001', '9100000000000001']]
    expect(findHeaderRow(sheet)).toBe(2)
  })

  it('TC-market-settlement-check-043 CSV 를 UTF-8·EUC-KR 로 풀고 16자리 번호를 문자열 그대로 읽는다', () => {
    for (const bytes of [fmixSettleCsv(), fmixSettleCsvEucKr()]) {
      const decoded = decodeCsvBytes(bytes)
      expect(decoded).toContain(SETTLE_HEADER_LINE)
      expect(decoded).not.toContain('�')

      const outcome = readTable('fmix-settle.csv', toArrayBuffer(bytes))
      const table = outcome.ok ? outcome.table : undefined
      expect(table?.headers).toEqual(['주문번호', '상품주문번호', '주문일', '정산완료일', '정산금액'])
      expect(table?.rows[0]?.rowNumber).toBe(2)
      expect(table?.rows[0]?.cells[1]).toBe('9100000000000001')
    }

    const order = readTable('fmix-order.xlsx', toArrayBuffer(fmixOrderXlsx()))
    const orderTable = order.ok ? order.table : undefined
    expect(orderTable?.rows[0]?.cells[1]).toBe('9100000000000001')
    expect(orderTable?.rows[0]?.cells[SS_ORDER_HEADERS.indexOf('구매확정일')]).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('TC-market-settlement-check-044 대조 시작 범위 검사가 31일 경계와 마켓 섞임을 가른다', () => {
    const order = orderFile()
    const rangeTo = (end: string) => [order, settlementFile('fmix-settle.csv', ['2026-10-01', end])]

    expect(daysInclusive('2026-10-01', '2026-10-31')).toBe(31)
    expect(checkStartScope(rangeTo('2026-10-31'))).toBeNull()
    expect(checkStartScope(rangeTo('2026-11-01'))).toEqual({ reason: 'window_too_long', days: 32 })
    expect(checkStartScope(rangeTo('2026-11-05'))).toEqual({ reason: 'window_too_long', days: 36 })

    const coupangSettle = settlementFile('fmix-settle.csv', ['2026-10-01', '2026-10-31'], { market: 'coupang' })
    expect(checkStartScope([order, coupangSettle])).toEqual({ reason: 'mixed_market', otherMarketFiles: ['fmix-settle.csv'] })

    expect(checkStartScope([order, settlementFile('fmix-settle.csv', ['', ''])])).toEqual({ reason: 'no_settle_date' })

    expect(startHint([order])).toEqual({ reason: 'missing_kind', missing: 'settlement' })
    const withoutSettleDate = settlementFile('fmix-settle.csv', ['2026-10-01'], { settleDateMapped: false })
    expect(startHint([order, withoutSettleDate])?.reason).toBe('missing_fields')
  })

  it('TC-market-settlement-check-045 사전 등록 입력 검사가 빈칸·꼴·동의를 가른다', () => {
    expect(validatePreregistration('', true)).toEqual({ email: 'empty' })
    expect(validatePreregistration('abc', true)).toEqual({ email: 'format' })
    expect(validatePreregistration('seller@example.com', false)).toEqual({ consent: 'missing' })
    expect(validatePreregistration('seller@example.com', true)).toEqual({})

    expect(EMAIL_PATTERN.test('a@b.co')).toBe(true)
    expect(EMAIL_PATTERN.test('a@b')).toBe(false)
  })

  it('TC-market-settlement-check-046 결과 CSV 문자열이 BOM·머리·전체 행을 담는다', () => {
    const result = reconcile(fmixInput())
    const csv = resultToCsv(result)
    const bom = String.fromCharCode(0xfeff)
    const lines = csv.split(/\r?\n/).filter((line) => line !== '')
    const columnsOf = (line: string | undefined) => (line === undefined ? undefined : parseCsvLine(line))

    expect(csv.startsWith(bom)).toBe(true)
    expect(columnsOf(lines[0]?.replace(bom, ''))).toEqual([...CSV_HEADERS])
    expect(result.rows).toHaveLength(FMIX_TOTAL_COUNT)
    expect(lines.length - 1).toBe(result.rows.length)

    // 분류 칸은 한국어 이름이다. 기대 이름은 CATEGORY_LABELS 가 아니라 고정 파일 기대표에서 가져온다.
    for (const expected of FMIX_EXPECTED) {
      const columns = columnsOf(lines.find((line) => line.includes(expected.matchKey)))
      expect(columns?.[0]).toBe(expected.category)
      expect(Object.values(CATEGORY_LABELS)).toContain(columns?.[0])
    }

    const tripleLine = columnsOf(lines.find((line) => line.includes(fmixKey(1))))
    expect(tripleLine?.[6]).toBe('fmix-settle.csv:2; fmix-settle.csv:3; fmix-settle.csv:4')

    const fileName = csvFileName(result)
    expect(fileName.startsWith('정산맞춤표_')).toBe(true)
    expect(fileName.endsWith('.csv')).toBe(true)
  })

  it('TC-market-settlement-check-055 읽기 실패 사유 넷을 가른다', () => {
    const randomBytes = mulberry32(55)
    const corrupt = Uint8Array.from({ length: 1024 }, () => Math.floor(randomBytes() * 256))

    expect(readTable('encrypted.xlsx', toArrayBuffer(encryptedXlsx()))).toEqual({ ok: false, error: 'encrypted' })
    expect(readTable('broken.xlsx', toArrayBuffer(corrupt))).toEqual({ ok: false, error: 'corrupt' })
    expect(readTable('empty.csv', toArrayBuffer(emptyCsv()))).toEqual({ ok: false, error: 'no_data_rows' })
    expect(readTable('big.csv', new ArrayBuffer(MAX_FILE_BYTES + 1))).toEqual({ ok: false, error: 'too_large' })
    expect(MAX_FILE_BYTES).toBe(20971520)

    expect(hasAcceptedExtension('a.XLSX')).toBe(true)
    expect(hasAcceptedExtension('a.csv')).toBe(true)
    expect(hasAcceptedExtension('a.pdf')).toBe(false)
    expect(hasAcceptedExtension('a.xls')).toBe(false)

    const settlements = [1, 2, 3, 4, 5].map((n) => settlementFile(`settle-${n}.csv`, ['2026-10-01']))
    expect(checkKindLimit([orderFile()], 'order')).toBe('order_limit')
    expect(checkKindLimit(settlements, 'settlement')).toBe('settlement_limit')
  })
})
