// @vitest-environment node
// 고정 파일 생성기 자체를 확인하는 환경 시험이다. 제품 코드를 보지 않아 스텁 위에서도 통과한다.
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'
import {
  BIG_ORDER_COUNT,
  BIG_SETTLE_COUNT,
  decryptAgileXlsx,
  emptyCsv,
  encryptedXlsx,
  ENCRYPTED_PASSWORD,
  f36SettleCsv,
  fbigOrderXlsx,
  fbigSettleCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  fmixSettleCsvEucKr,
  fnodiffOrderXlsx,
  fnodiffSettleCsv,
  funkCsv,
  reportPdf,
} from './fixtures/build-fixtures'

const XLSX_BUILDERS = {
  fmixOrderXlsx,
  fnodiffOrderXlsx,
  fcpOrderXlsx,
}

const SMALL_BUILDERS = {
  ...XLSX_BUILDERS,
  encryptedXlsx,
  fmixSettleCsv,
  fmixSettleCsvEucKr,
  f36SettleCsv,
  fnodiffSettleCsv,
  fcpSettleCsv,
  funkCsv,
  emptyCsv,
  reportPdf,
}

const startsWith = (bytes: Uint8Array, prefix: number[]) =>
  prefix.every((byte, i) => bytes[i] === byte)

afterEach(() => {
  vi.useRealTimers()
})

describe('고정 파일 생성기', () => {
  it('env: 같은 고정 파일을 두 번 만들면 시계가 달라도 바이트가 같다', () => {
    const first: Record<string, Uint8Array> = {}
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
    for (const [name, build] of Object.entries(SMALL_BUILDERS)) first[name] = build()

    vi.setSystemTime(new Date('2027-06-15T12:34:56Z'))
    for (const [name, build] of Object.entries(SMALL_BUILDERS)) {
      expect(Buffer.compare(first[name] as Uint8Array, build()), name).toBe(0)
    }
  })

  it('env: XLSX 는 PK 로, CSV 는 UTF-8 BOM 으로 시작하고 EUC-KR CSV 는 BOM 이 없다', () => {
    for (const build of Object.values(XLSX_BUILDERS)) {
      expect(startsWith(build(), [0x50, 0x4b])).toBe(true)
    }
    for (const build of [fmixSettleCsv, f36SettleCsv, fnodiffSettleCsv, fcpSettleCsv, funkCsv, emptyCsv]) {
      expect(startsWith(build(), [0xef, 0xbb, 0xbf])).toBe(true)
    }
    expect(startsWith(fmixSettleCsvEucKr(), [0xef, 0xbb, 0xbf])).toBe(false)
    expect(startsWith(reportPdf(), [...'%PDF-1.4'].map((ch) => ch.charCodeAt(0)))).toBe(true)
  })

  it('env: 주문 번호 칸은 문자열 칸이고 구매확정일이 빈 주문은 그 칸이 비어 있다', () => {
    const ws = XLSX.read(fmixOrderXlsx(), { type: 'array' }).Sheets['Sheet1'] as XLSX.WorkSheet
    expect(ws['B2']?.t).toBe('s')
    expect(ws['B2']?.v).toBe('9100000000000001')
    expect(ws['E7']).toBeUndefined()
  })

  it('env: 빈 CSV 는 머리 행 하나뿐이다', () => {
    const lines = new TextDecoder().decode(emptyCsv()).split(/\r?\n/).filter((line) => line !== '')
    expect(lines).toEqual(['주문번호,상품주문번호,주문일,정산완료일,정산금액'])
  })

  it('env: F-BIG 는 주문 3000행·정산 10000행이고 두 번 만들어도 바이트가 같다', () => {
    const orders = fbigOrderXlsx()
    const settles = fbigSettleCsv()
    const ws = XLSX.read(orders, { type: 'array' }).Sheets['Sheet1'] as XLSX.WorkSheet
    const orderRows = XLSX.utils.sheet_to_json(ws, { header: 1 })
    const settleLines = new TextDecoder().decode(settles).split(/\r?\n/).filter((line) => line !== '')

    expect(orderRows.length - 1).toBe(BIG_ORDER_COUNT)
    expect(settleLines.length - 1).toBe(BIG_SETTLE_COUNT)
    expect(Buffer.compare(orders, fbigOrderXlsx())).toBe(0)
    expect(Buffer.compare(settles, fbigSettleCsv())).toBe(0)
  }, 30_000)

  it('env: 암호 파일을 비밀번호 test 로 풀면 F-MIX 주문 xlsx 와 같은 바이트가 나온다', () => {
    const plain = decryptAgileXlsx(encryptedXlsx(), ENCRYPTED_PASSWORD)
    expect(startsWith(plain, [0x50, 0x4b])).toBe(true)
    expect(Buffer.compare(plain, fmixOrderXlsx())).toBe(0)
  })

  it('env: 암호 파일을 틀린 비밀번호로 풀면 예외가 난다', () => {
    expect(() => decryptAgileXlsx(encryptedXlsx(), 'wrong')).toThrow()
  })

  it('env: 암호 파일은 CFB 컨테이너이고 EncryptionInfo·EncryptedPackage 스트림을 담는다', () => {
    const bytes = encryptedXlsx()
    expect(startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])).toBe(true)
    const cfb = XLSX.CFB.read(Buffer.from(bytes), { type: 'buffer' })
    expect(XLSX.CFB.find(cfb, 'EncryptionInfo')).not.toBeNull()
    expect(XLSX.CFB.find(cfb, 'EncryptedPackage')).not.toBeNull()
  })

  it('env: 커밋된 fixtures/encrypted.xlsx 는 생성기 출력과 바이트가 같다', () => {
    const committed = readFileSync(new URL('./fixtures/encrypted.xlsx', import.meta.url))
    expect(Buffer.compare(committed, encryptedXlsx())).toBe(0)
  })
})
