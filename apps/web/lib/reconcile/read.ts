import * as XLSX from 'xlsx'
import { findHeaderRow } from './detect'
import type { SheetTable } from './types'
import { parseDate } from './values'

export const MAX_FILE_BYTES: number = 20 * 1024 * 1024

export type ReadError = 'encrypted' | 'corrupt' | 'too_large' | 'no_data_rows'

export type ReadOutcome = { ok: true; table: SheetTable } | { ok: false; error: ReadError }

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
const ENCRYPTED_PACKAGE_UTF16LE = Array.from('EncryptedPackage').flatMap((ch) => [ch.charCodeAt(0), 0])

const isBlank = (cells: string[]): boolean => cells.every((cell) => cell.trim() === '')

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((byte, index) => bytes[index] === byte)
}

function containsSequence(bytes: Uint8Array, sequence: number[]): boolean {
  const last = bytes.length - sequence.length
  for (let start = 0; start <= last; start += 1) {
    if (bytes[start] === sequence[0] && sequence.every((byte, offset) => bytes[start + offset] === byte)) return true
  }
  return false
}

export function decodeCsvBytes(bytes: Uint8Array): string {
  const utf8 = new TextDecoder('utf-8').decode(bytes)
  if (!utf8.includes('�')) return utf8
  return new TextDecoder('euc-kr').decode(bytes)
}

// RFC 4180: 큰따옴표 안의 쉼표·줄바꿈은 칸의 일부이고 "" 는 큰따옴표 하나다.
function parseCsv(text: string): string[][] {
  const records: string[][] = []
  let record: string[] = []
  let cell = ''
  let quoted = false
  let touched = false

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i] as string
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'
        i += 1
      } else if (ch === '"') {
        quoted = false
      } else {
        cell += ch
      }
      continue
    }
    // 따옴표 묶음은 칸 첫 글자에서만 연다. 칸 중간의 " (예: 27"모니터)는 글자 그대로 둔다.
    if (ch === '"' && cell === '') {
      quoted = true
      touched = true
    } else if (ch === ',') {
      record.push(cell)
      cell = ''
      touched = true
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1
      record.push(cell)
      records.push(record)
      record = []
      cell = ''
      touched = false
    } else {
      cell += ch
      touched = true
    }
  }
  if (touched) {
    record.push(cell)
    records.push(record)
  }
  return records
}

function cellText(cell: XLSX.CellObject | undefined): string {
  if (!cell) return ''
  if (cell.t === 'n' && typeof cell.v === 'number' && cell.v >= 1 && typeof cell.z === 'string') {
    if (XLSX.SSF.is_date(cell.z)) {
      const parts: { y: number; m: number; d: number } = XLSX.SSF.parse_date_code(cell.v)
      const date = parseDate(`${parts.y}-${parts.m}-${parts.d}`)
      if (date) return date
    }
  }
  if (cell.w !== undefined) return cell.w
  return cell.v === undefined ? '' : String(cell.v)
}

// 시트의 !ref 시작 위치와 상관없이 0행 0열부터 읽어 배열 index+1 이 엑셀 행 번호가 되게 한다.
function readXlsxGrid(bytes: Uint8Array): string[][] | 'encrypted' | 'corrupt' {
  if (startsWith(bytes, CFB_SIGNATURE)) {
    return containsSequence(bytes, ENCRYPTED_PACKAGE_UTF16LE) ? 'encrypted' : 'corrupt'
  }
  if (!startsWith(bytes, ZIP_SIGNATURE)) return 'corrupt'

  let workbook: XLSX.WorkBook
  try {
    workbook = XLSX.read(bytes, { type: 'array', cellNF: true, cellDates: false })
  } catch (error) {
    return error instanceof Error && /password|encrypt/i.test(error.message) ? 'encrypted' : 'corrupt'
  }
  const firstName = workbook.SheetNames[0]
  const sheet = firstName === undefined ? undefined : workbook.Sheets[firstName]
  if (!sheet) return 'corrupt'

  // !ref(dimension)는 서식만 남은 칸까지 넓게 적힐 수 있어 믿지 않는다. 실제로 있는 칸의 끝 행·열까지만 돈다.
  let lastRow = -1
  let lastCol = -1
  for (const address of Object.keys(sheet)) {
    if (address.startsWith('!')) continue
    const { r, c } = XLSX.utils.decode_cell(address)
    if (r > lastRow) lastRow = r
    if (c > lastCol) lastCol = c
  }
  const grid: string[][] = []
  for (let r = 0; r <= lastRow; r += 1) {
    const cells: string[] = []
    for (let c = 0; c <= lastCol; c += 1) {
      cells.push(cellText(sheet[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined))
    }
    grid.push(cells)
  }
  return grid
}

export function readTable(fileName: string, bytes: ArrayBuffer): ReadOutcome {
  if (bytes.byteLength > MAX_FILE_BYTES) return { ok: false, error: 'too_large' }

  const view = new Uint8Array(bytes)
  let grid: string[][]
  if (/\.csv$/i.test(fileName)) {
    grid = parseCsv(decodeCsvBytes(view))
  } else {
    const xlsxGrid = readXlsxGrid(view)
    if (xlsxGrid === 'encrypted' || xlsxGrid === 'corrupt') return { ok: false, error: xlsxGrid }
    grid = xlsxGrid
  }

  const headerIndex = findHeaderRow(grid)
  const headers = grid[headerIndex]
  if (!headers) return { ok: false, error: 'no_data_rows' }

  const rows: SheetTable['rows'] = []
  for (let i = headerIndex + 1; i < grid.length; i += 1) {
    const cells = grid[i] as string[]
    if (isBlank(cells)) continue
    const padded = cells.length >= headers.length ? cells : [...cells, ...Array<string>(headers.length - cells.length).fill('')]
    rows.push({ rowNumber: i + 1, cells: padded })
  }
  if (rows.length === 0) return { ok: false, error: 'no_data_rows' }

  return { ok: true, table: { fileName, headers, headerRowNumber: headerIndex + 1, rows } }
}
