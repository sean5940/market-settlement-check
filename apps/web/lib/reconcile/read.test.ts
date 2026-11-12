// @vitest-environment node
import { TextDecoder } from 'node:util'
import { describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'
import { MAX_FILE_BYTES, decodeCsvBytes, readTable } from './read'
import type { SheetTable } from './types'

const SETTLE_HEADERS = ['주문번호', '상품주문번호', '주문일', '정산완료일', '정산금액']

const textBytes = (text: string): Uint8Array => new TextEncoder().encode(text)

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

function readOk(fileName: string, bytes: Uint8Array): SheetTable {
  const outcome = readTable(fileName, toArrayBuffer(bytes))
  if (!outcome.ok) throw new Error(`읽기 실패: ${outcome.error}`)
  return outcome.table
}

// KS X 1001 한글 영역을 디코더로 풀어 만든 역표로 EUC-KR 바이트를 만든다. ASCII 는 그대로 둔다.
function encodeEucKr(text: string): Uint8Array {
  const decoder = new TextDecoder('euc-kr')
  const reverse = new Map<string, [number, number]>()
  for (let lead = 0xb0; lead <= 0xc8; lead += 1) {
    for (let trail = 0xa1; trail <= 0xfe; trail += 1) {
      reverse.set(decoder.decode(new Uint8Array([lead, trail])), [lead, trail])
    }
  }
  const bytes: number[] = []
  for (const ch of text) {
    const code = ch.codePointAt(0) as number
    const pair = reverse.get(ch)
    if (code < 0x80) bytes.push(code)
    else if (pair) bytes.push(pair[0], pair[1])
    else throw new Error(`EUC-KR 역표에 없는 글자: ${ch}`)
  }
  return new Uint8Array(bytes)
}

// 시트 한 장짜리 xlsx. 칸은 { r, c, cell } 로 받고 !ref 는 호출자가 정한다.
function xlsxBytes(cells: { r: number; c: number; cell: XLSX.CellObject }[], ref: string): Uint8Array {
  const sheet: XLSX.WorkSheet = {}
  for (const { r, c, cell } of cells) sheet[XLSX.utils.encode_cell({ r, c })] = cell
  sheet['!ref'] = ref
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1')
  return XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer', compression: false }) as Uint8Array
}

const stringCell = (r: number, c: number, v: string) => ({ r, c, cell: { t: 's', v } satisfies XLSX.CellObject })

describe('XLSX 읽기', () => {
  it('앞에 빈 행 두 줄과 제목 행이 있어도 머리 행과 데이터 행의 시트 행 번호를 낸다', () => {
    const header = ['주문번호', '상품주문번호', '정산금액']
    // !ref 가 3행(A3)부터여도 행 번호는 시트 맨 위에서부터 센다.
    const bytes = xlsxBytes(
      [
        stringCell(2, 0, '정산 내역'),
        ...header.map((name, c) => stringCell(3, c, name)),
        stringCell(4, 0, '7300000001'),
        stringCell(4, 1, '9100000000000001'),
      ],
      'A3:C5',
    )
    const table = readOk('settle.xlsx', bytes)
    expect(table.headers).toEqual(header)
    expect(table.headerRowNumber).toBe(4)
    expect(table.rows[0]?.rowNumber).toBe(5)
  })

  it('문자열 칸의 16자리 번호는 한 글자도 바뀌지 않는다', () => {
    const bytes = xlsxBytes(
      [stringCell(0, 0, '주문번호'), stringCell(0, 1, '상품주문번호'), stringCell(1, 0, '7300000001'), stringCell(1, 1, '9100000000000001')],
      'A1:B2',
    )
    expect(readOk('order.xlsx', bytes).rows[0]?.cells).toEqual(['7300000001', '9100000000000001'])
  })

  it('날짜 서식이 m/d/yy 인 숫자 칸은 YYYY-MM-DD 로 읽고 시각은 버린다', () => {
    const serial = Date.UTC(2026, 9, 5) / 86400000 + 25569 + 0.5
    const bytes = xlsxBytes(
      [stringCell(0, 0, '주문번호'), stringCell(0, 1, '구매확정일'), stringCell(1, 0, '1'), { r: 1, c: 1, cell: { t: 'n', v: serial, z: 'm/d/yy' } }],
      'A1:B2',
    )
    expect(readOk('order.xlsx', bytes).rows[0]?.cells[1]).toBe('2026-10-05')
  })

  it('날짜 서식이 아닌 숫자 칸은 보이는 텍스트 그대로 읽는다', () => {
    const bytes = xlsxBytes(
      [stringCell(0, 0, '주문번호'), stringCell(0, 1, '정산금액'), stringCell(1, 0, '1'), { r: 1, c: 1, cell: { t: 'n', v: 12345, z: '#,##0' } }],
      'A1:B2',
    )
    expect(readOk('settle.xlsx', bytes).rows[0]?.cells[1]).toBe('12,345')
  })

  it('dimension 이 실제 칸보다 넓게 적혀 있어도 값이 있는 끝 행·열까지만 읽는다', () => {
    const bytes = xlsxBytes(
      [stringCell(0, 0, '주문번호'), stringCell(0, 1, '상품주문번호'), stringCell(1, 0, '7300000001'), stringCell(1, 1, '9100000000000001')],
      'A1:Z5000',
    )
    const table = readOk('wide.xlsx', bytes)
    expect(table.headers).toEqual(['주문번호', '상품주문번호'])
    expect(table.rows.map((row) => row.cells)).toEqual([['7300000001', '9100000000000001']])
  })
})

describe('CSV 읽기', () => {
  it('따옴표 안의 쉼표·줄바꿈·큰따옴표는 칸의 내용이고 행 번호는 레코드 순서로 센다', () => {
    const csv = ['주문번호,상품주문번호,메모', '1,2,"a,b"', '3,4,"첫 줄\r\n둘째 줄"', '5,6,"그는 ""안녕"" 했다"', ''].join('\r\n')
    const table = readOk('memo.csv', textBytes(csv))
    expect(table.rows.map((row) => row.cells[2])).toEqual(['a,b', '첫 줄\r\n둘째 줄', '그는 "안녕" 했다'])
    expect(table.rows.map((row) => row.rowNumber)).toEqual([2, 3, 4])
  })

  it('칸 중간의 큰따옴표는 글자 그대로 두고 뒤 행을 삼키지 않는다', () => {
    const csv = '주문번호,상품주문번호,상품명\n1,2,27"모니터\n3,4,키보드\n'
    const table = readOk('inch.csv', textBytes(csv))
    expect(table.rows.map((row) => row.cells)).toEqual([
      ['1', '2', '27"모니터'],
      ['3', '4', '키보드'],
    ])
  })

  it('빈 행은 건너뛰고 행 번호는 건너뛴 만큼 이어진다', () => {
    const csv = '주문번호,상품주문번호\n1,2\n, \n\n3,4\n'
    const table = readOk('gap.csv', textBytes(csv))
    expect(table.rows.map((row) => row.rowNumber)).toEqual([2, 5])
  })

  it('칸이 모자란 행은 머리 행 길이만큼 빈 문자열로 채운다', () => {
    const table = readOk('short.csv', textBytes('주문번호,상품주문번호,정산금액\n1\n'))
    expect(table.rows[0]?.cells).toEqual(['1', '', ''])
  })

  it('CSV 의 16자리 번호도 문자열 그대로 읽는다', () => {
    const table = readOk('id.csv', textBytes('주문번호,상품주문번호\n7300000001,9100000000000001\n'))
    expect(table.rows[0]?.cells[1]).toBe('9100000000000001')
  })

  it('앞에 제목 두 줄이 있어도 머리 행을 찾아 그 아래부터 데이터로 읽는다', () => {
    const table = readOk('title.csv', textBytes('스마트스토어 정산\n기간 2026-10\n주문번호,상품주문번호,정산금액\n1,2,300\n'))
    expect(table.headerRowNumber).toBe(3)
    expect(table.rows[0]?.rowNumber).toBe(4)
  })
})

describe('CSV 인코딩', () => {
  it('UTF-8 BOM 은 지우고 읽는다', () => {
    const body = textBytes(`${SETTLE_HEADERS.join(',')}\n`)
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...body])
    expect(decodeCsvBytes(bytes).startsWith('주문번호')).toBe(true)
  })

  it('UTF-8 로 읽을 수 없는 바이트는 EUC-KR 로 다시 풀어 같은 머리를 낸다', () => {
    const table = readOk('euckr.csv', encodeEucKr(`${SETTLE_HEADERS.join(',')}\r\n7300000001,9100000000000001,2026-10-01,2026-10-05,1000\r\n`))
    expect(table.headers).toEqual(SETTLE_HEADERS)
    expect(table.rows[0]?.cells[1]).toBe('9100000000000001')
  })
})

describe('읽기 실패', () => {
  it('20MB 정확히는 크기 초과가 아니라 손상으로 판정하고 1바이트 넘으면 크기 초과다', () => {
    expect(readTable('zero.xlsx', new ArrayBuffer(MAX_FILE_BYTES))).toEqual({ ok: false, error: 'corrupt' })
    expect(readTable('zero.xlsx', new ArrayBuffer(MAX_FILE_BYTES + 1))).toEqual({ ok: false, error: 'too_large' })
  })

  it('바이트가 0개인 CSV 와 머리 행만 있는 CSV 는 데이터 행 없음이다', () => {
    expect(readTable('empty.csv', new ArrayBuffer(0))).toEqual({ ok: false, error: 'no_data_rows' })
    expect(readTable('head.csv', toArrayBuffer(textBytes(`${SETTLE_HEADERS.join(',')}\r\n`)))).toEqual({
      ok: false,
      error: 'no_data_rows',
    })
  })

  it('형식을 알아볼 수 없는 바이트의 xlsx 는 손상이다', () => {
    const noise = Uint8Array.from({ length: 1024 }, (_, i) => (i * 131 + 7) % 256)
    expect(readTable('noise.xlsx', toArrayBuffer(noise))).toEqual({ ok: false, error: 'corrupt' })
  })

  it('복합 문서 파일에 EncryptedPackage 항목이 있으면 암호 파일이다', () => {
    const cfbHead = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
    const entryName = Array.from('EncryptedPackage').flatMap((ch) => [ch.charCodeAt(0), 0])
    const encrypted = new Uint8Array([...cfbHead, ...new Array<number>(512).fill(0), ...entryName])
    expect(readTable('locked.xlsx', toArrayBuffer(encrypted))).toEqual({ ok: false, error: 'encrypted' })
  })

  it('EncryptedPackage 항목이 없는 복합 문서 파일은 암호가 아니라 손상이다', () => {
    const cfbHead = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
    const legacy = new Uint8Array([...cfbHead, ...new Array<number>(512).fill(0)])
    expect(readTable('legacy.xlsx', toArrayBuffer(legacy))).toEqual({ ok: false, error: 'corrupt' })
  })
})
