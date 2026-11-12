// 고정 파일 생성기. widget 시험과 e2e 가 같은 바이트를 쓰도록 한 곳에서 만든다.
// 같은 호출은 언제나 같은 바이트를 낸다(작성 시각·난수 없음).
// 디스크에 쓰는 코드는 두지 않는다. import.meta·__dirname 도 쓰지 않아 vitest 와 Playwright 양쪽에서 불러온다.
import { TextDecoder } from 'node:util'
import * as XLSX from 'xlsx'
import { decryptAgile, encryptAgile } from './agile-encryption'
import {
  CP_ORDER_HEADERS,
  CP_ORDER_KINDS,
  CP_SETTLE_HEADERS,
  F36_EXTRA_SETTLE_ROW,
  FCP_ORDER_ROWS,
  FCP_SETTLE_ROWS,
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  FNODIFF_ORDER_ROWS,
  FNODIFF_SETTLE_ROWS,
  FUNK_HEADERS,
  FUNK_ROWS,
  SS_ORDER_HEADERS,
  SS_ORDER_KINDS,
  SS_SETTLE_HEADERS,
  type Cell,
  type ColumnKind,
  type Row,
} from './rows'

const TEXT_ENCODER = new TextEncoder()
const UTF8_BOM = [0xef, 0xbb, 0xbf]

/** 시드 고정 난수. 같은 시드는 같은 수열을 낸다. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------------------
// XLSX

// 엑셀 일련번호. 시간대에 흔들리지 않도록 Date.UTC 산술만 쓴다.
function excelSerial(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return Date.UTC(y, m - 1, d) / 86400000 + 25569
}

function toCell(value: Cell, kind: ColumnKind): XLSX.CellObject | null {
  if (value === null) return null
  if (kind === 'date') return { t: 'n', v: excelSerial(value as string), z: 'yyyy-mm-dd' }
  if (kind === 'number') return { t: 'n', v: value as number }
  return { t: 's', v: String(value) }
}

// zip 의 지역·중앙 디렉토리 헤더에 든 수정 시각·날짜를 1980-01-01 00:00 으로 고정한다.
// SheetJS 가 쓴 시각이 흔들려도 바이트가 같아지게 한다. CRC 는 본문만 보므로 영향이 없다.
function freezeZipTimestamps(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes)
  const view = new DataView(out.buffer)
  const DOS_TIME = 0
  const DOS_DATE = (0 << 9) | (1 << 5) | 1

  let eocd = out.length - 22
  while (view.getUint32(eocd, true) !== 0x06054b50) eocd--
  const entryCount = view.getUint16(eocd + 10, true)
  let central = view.getUint32(eocd + 16, true)
  for (let i = 0; i < entryCount; i++) {
    view.setUint16(central + 12, DOS_TIME, true)
    view.setUint16(central + 14, DOS_DATE, true)
    const local = view.getUint32(central + 42, true)
    view.setUint16(local + 10, DOS_TIME, true)
    view.setUint16(local + 12, DOS_DATE, true)
    central +=
      46 +
      view.getUint16(central + 28, true) +
      view.getUint16(central + 30, true) +
      view.getUint16(central + 32, true)
  }
  return out
}

function xlsxBytes(
  headers: readonly string[],
  kinds: readonly ColumnKind[],
  rows: readonly Row[],
): Uint8Array {
  const ws: XLSX.WorkSheet = {}
  headers.forEach((header, c) => {
    ws[XLSX.utils.encode_cell({ r: 0, c })] = { t: 's', v: header }
  })
  rows.forEach((row, r) => {
    row.forEach((value, c) => {
      const cell = toCell(value, kinds[c] as ColumnKind)
      if (cell) ws[XLSX.utils.encode_cell({ r: r + 1, c })] = cell
    })
  })
  ws['!ref'] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: rows.length, c: headers.length - 1 },
  })

  const fixed = new Date(Date.UTC(2026, 0, 1))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  wb.Props = { Author: 'fixture', LastAuthor: 'fixture', CreatedDate: fixed, ModifiedDate: fixed }

  // 압축을 끄면 zlib 판이 달라도 바이트가 흔들리지 않는다.
  const written = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer', compression: false }) as Uint8Array
  return freezeZipTimestamps(written)
}

// ---------------------------------------------------------------------------
// CSV (UTF-8 BOM, 쉼표 구분)

function csvText(headers: readonly string[], rows: readonly Row[]): string {
  const lines = [headers.join(','), ...rows.map((row) => row.map((v) => (v === null ? '' : String(v))).join(','))]
  return lines.join('\r\n') + '\r\n'
}

function utf8Csv(headers: readonly string[], rows: readonly Row[]): Uint8Array {
  const body = TEXT_ENCODER.encode(csvText(headers, rows))
  const out = new Uint8Array(UTF8_BOM.length + body.length)
  out.set(UTF8_BOM, 0)
  out.set(body, UTF8_BOM.length)
  return out
}

// KS X 1001 한글 영역(0xB0A1~0xC8FE)을 디코더로 풀어 만든 한글 -> 바이트 역표.
function buildEucKrTable(): Map<string, [number, number]> {
  const decoder = new TextDecoder('euc-kr')
  const table = new Map<string, [number, number]>()
  for (let lead = 0xb0; lead <= 0xc8; lead++) {
    for (let trail = 0xa1; trail <= 0xfe; trail++) {
      const ch = decoder.decode(new Uint8Array([lead, trail]))
      if (ch.length === 1 && ch !== '�') table.set(ch, [lead, trail])
    }
  }
  return table
}

/** ASCII 는 그대로, 한글은 역표로 EUC-KR 바이트를 만든다. 표에 없는 글자는 예외를 던진다. */
export function encodeEucKr(text: string): Uint8Array {
  const table = buildEucKrTable()
  const bytes: number[] = []
  for (const ch of text) {
    const code = ch.codePointAt(0) as number
    if (code < 0x80) {
      bytes.push(code)
      continue
    }
    const pair = table.get(ch)
    if (!pair) throw new Error(`EUC-KR 역표에 없는 글자: ${ch}`)
    bytes.push(pair[0], pair[1])
  }
  return new Uint8Array(bytes)
}

// ---------------------------------------------------------------------------
// 고정 파일

export const fmixOrderXlsx = (): Uint8Array =>
  xlsxBytes(SS_ORDER_HEADERS, SS_ORDER_KINDS, FMIX_ORDER_ROWS)

export const fmixSettleCsv = (): Uint8Array => utf8Csv(SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS)

// BOM 없는 EUC-KR. 인코딩 자동 판별을 시험하려고 BOM 을 붙이지 않는다.
export const fmixSettleCsvEucKr = (): Uint8Array =>
  encodeEucKr(csvText(SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS))

export const f36SettleCsv = (): Uint8Array =>
  utf8Csv(SS_SETTLE_HEADERS, [...FMIX_SETTLE_ROWS, F36_EXTRA_SETTLE_ROW])

export const fnodiffOrderXlsx = (): Uint8Array =>
  xlsxBytes(SS_ORDER_HEADERS, SS_ORDER_KINDS, FNODIFF_ORDER_ROWS)

export const fnodiffSettleCsv = (): Uint8Array => utf8Csv(SS_SETTLE_HEADERS, FNODIFF_SETTLE_ROWS)

export const fcpOrderXlsx = (): Uint8Array =>
  xlsxBytes(CP_ORDER_HEADERS, CP_ORDER_KINDS, FCP_ORDER_ROWS)

export const fcpSettleCsv = (): Uint8Array => utf8Csv(CP_SETTLE_HEADERS, FCP_SETTLE_ROWS)

export const funkCsv = (): Uint8Array => utf8Csv(FUNK_HEADERS, FUNK_ROWS)

// 스마트스토어 정산 머리 행만 있는 CSV
export const emptyCsv = (): Uint8Array => utf8Csv(SS_SETTLE_HEADERS, [])

export const reportPdf = (): Uint8Array =>
  TEXT_ENCODER.encode('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n')

// 비밀번호가 걸린 주문 xlsx. 비밀번호는 `test`, 평문은 F-MIX 주문 파일이다.
export const ENCRYPTED_PASSWORD = 'test'

export const encryptedXlsx = (): Uint8Array => encryptAgile(fmixOrderXlsx(), ENCRYPTED_PASSWORD)

export const decryptAgileXlsx = (bytes: Uint8Array, password: string): Uint8Array =>
  decryptAgile(bytes, password)

// ---------------------------------------------------------------------------
// F-BIG: 스마트스토어 주문 3,000행·정산 10,000행

export const BIG_ORDER_COUNT = 3000
export const BIG_SETTLE_COUNT = 10000

const pad = (n: number, width: number) => String(n).padStart(width, '0')

function buildBigRows(): { orders: Row[]; settles: Row[] } {
  const shapeCount = FMIX_ORDER_ROWS.length
  const orders: Row[] = []
  const settles: Row[] = []

  // 주문은 F-MIX 여덟 가지 행 모양을 번갈아 되풀이한다. 묶음 키는 F-MIX 와 겹치지 않는다.
  for (let i = 0; i < BIG_ORDER_COUNT; i++) {
    const shape = FMIX_ORDER_ROWS[i % shapeCount] as Row
    const orderNo = `75${pad(i, 8)}`
    const itemNo = `93${pad(i, 14)}`
    orders.push([orderNo, itemNo, shape[2] as Cell, shape[3] as Cell, shape[4] as Cell, shape[5] as Cell, shape[6] as Cell, `상품-BG5-${pad(i, 4)}`])
    for (const line of FMIX_SETTLE_ROWS) {
      if (line[0] === shape[0]) settles.push([orderNo, itemNo, line[2] as Cell, line[3] as Cell, line[4] as Cell])
    }
  }

  // 모자라는 정산 줄은 주문 없는 줄로 채운다. 주문일은 대조 기간 안과 밖을 섞는다.
  const rand = mulberry32(20261006)
  for (let i = 0; settles.length < BIG_SETTLE_COUNT; i++) {
    const orderDate = rand() < 0.5 ? `2026-10-${pad(1 + Math.floor(rand() * 28), 2)}` : `2026-09-${pad(1 + Math.floor(rand() * 28), 2)}`
    const settleDate = `2026-10-${pad(1 + Math.floor(rand() * 31), 2)}`
    const amount = 1000 + Math.floor(rand() * 90) * 100
    settles.push([`76${pad(i, 8)}`, `94${pad(i, 14)}`, orderDate, settleDate, amount])
  }
  return { orders, settles }
}

export const fbigOrderXlsx = (): Uint8Array =>
  xlsxBytes(SS_ORDER_HEADERS, SS_ORDER_KINDS, buildBigRows().orders)

export const fbigSettleCsv = (): Uint8Array => utf8Csv(SS_SETTLE_HEADERS, buildBigRows().settles)
