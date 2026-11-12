// 순수 함수 시험(classify·signatures)이 쓰는 입력 조립 도구.
// 열 연결은 열 이름으로 직접 만든다. readTable 을 거치지 않아 읽기 구현과 독립이다.
import type { UploadedFile } from '@/lib/reconcile/intake'
import type { ReconcileInput } from '@/lib/reconcile/reconcile'
import type {
  ColumnMapping,
  FileKind,
  Market,
  OrderField,
  ReconcileResult,
  ResultRow,
  SettlementField,
  SheetTable,
} from '@/lib/reconcile/types'
import {
  CP_ORDER_HEADERS,
  CP_SETTLE_HEADERS,
  FCP_ORDER_ROWS,
  FCP_SETTLE_ROWS,
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  FNODIFF_ORDER_ROWS,
  FNODIFF_SETTLE_ROWS,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
  type Cell,
  type Row,
} from './fixtures/rows'

const text = (cell: Cell): string => (cell === null ? '' : String(cell))

/** 머리 행이 1행인 표. 데이터 행 번호는 2부터 센다. */
export function table(fileName: string, headers: readonly string[], rows: readonly Row[]): SheetTable {
  return {
    fileName,
    headers: [...headers],
    headerRowNumber: 1,
    rows: rows.map((row, i) => ({ rowNumber: i + 2, cells: row.map(text) })),
  }
}

/** 필드별 열 이름으로 열 번호 매핑을 만든다. 이름이 null 이면 연결하지 않는다. */
function mappingOf<F extends string>(
  headers: readonly string[],
  names: Record<F, string | null>,
): ColumnMapping<F> {
  const entries = (Object.entries(names) as [F, string | null][]).map(([field, name]) => {
    if (name === null) return [field, null] as const
    const index = headers.indexOf(name)
    if (index < 0) throw new Error(`시험 도구 오류: 머리 행에 ${name} 열이 없다`)
    return [field, index] as const
  })
  return Object.fromEntries(entries) as ColumnMapping<F>
}

// ---------------------------------------------------------------------------
// 고정 파일 입력

interface FixedNames {
  order: Record<OrderField, string | null>
  settlement: Record<SettlementField, string | null>
}

const SS_NAMES: FixedNames = {
  order: {
    orderNo: '주문번호',
    itemNo: '상품주문번호',
    amount: '정산예정금액',
    confirmDate: '구매확정일',
    status: '주문상태',
    orderDate: '주문일시',
  },
  settlement: {
    orderNo: '주문번호',
    itemNo: '상품주문번호',
    amount: '정산금액',
    settleDate: '정산완료일',
    orderDate: '주문일',
  },
}

const CP_NAMES: FixedNames = {
  order: {
    orderNo: '주문번호',
    itemNo: '옵션ID',
    amount: '결제액',
    confirmDate: '구매확정일',
    status: '주문상태',
    orderDate: '주문일',
  },
  settlement: {
    orderNo: '주문번호',
    itemNo: '옵션ID',
    amount: '판매액',
    settleDate: '정산일',
    orderDate: '주문일',
  },
}

function fixedInput(
  market: Market,
  names: FixedNames,
  order: { fileName: string; headers: readonly string[]; rows: readonly Row[] },
  settle: { fileName: string; headers: readonly string[]; rows: readonly Row[] },
): ReconcileInput {
  const orderTable = table(order.fileName, order.headers, order.rows)
  const settleTable = table(settle.fileName, settle.headers, settle.rows)
  return {
    market,
    order: { table: orderTable, mapping: mappingOf(orderTable.headers, names.order) },
    settlements: [{ table: settleTable, mapping: mappingOf(settleTable.headers, names.settlement) }],
  }
}

export const fmixInput = (): ReconcileInput =>
  fixedInput(
    'smartstore',
    SS_NAMES,
    { fileName: 'fmix-order.xlsx', headers: SS_ORDER_HEADERS, rows: FMIX_ORDER_ROWS },
    { fileName: 'fmix-settle.csv', headers: SS_SETTLE_HEADERS, rows: FMIX_SETTLE_ROWS },
  )

export const fnodiffInput = (): ReconcileInput =>
  fixedInput(
    'smartstore',
    SS_NAMES,
    { fileName: 'fnodiff-order.xlsx', headers: SS_ORDER_HEADERS, rows: FNODIFF_ORDER_ROWS },
    { fileName: 'fnodiff-settle.csv', headers: SS_SETTLE_HEADERS, rows: FNODIFF_SETTLE_ROWS },
  )

export const fcpInput = (): ReconcileInput =>
  fixedInput(
    'coupang',
    CP_NAMES,
    { fileName: 'fcp-order.xlsx', headers: CP_ORDER_HEADERS, rows: FCP_ORDER_ROWS },
    { fileName: 'fcp-settle.csv', headers: CP_SETTLE_HEADERS, rows: FCP_SETTLE_ROWS },
  )

// ---------------------------------------------------------------------------
// 손으로 만드는 입력 (TC 015~024)

export interface OrderSpec {
  orderNo: string
  itemNo: string
  orderDate?: string
  status?: string
  /** 구매확정일. 빈 칸이면 null */
  confirmDate: string | null
  /** 비교 금액(기대 금액) */
  amount: number
}

export interface LineSpec {
  orderNo: string
  itemNo: string
  orderDate?: string
  settleDate: string
  amount: number
}

export const keyOf = (spec: { orderNo: string; itemNo: string }): string => `${spec.orderNo}|${spec.itemNo}`

/** 주문 하나에 붙는 정산 줄 하나. */
export function lineOf(order: OrderSpec, settleDate: string, amount: number, orderDate?: string): LineSpec {
  return { orderNo: order.orderNo, itemNo: order.itemNo, settleDate, amount, ...(orderDate ? { orderDate } : {}) }
}

const HAND_ORDER_HEADERS = ['주문번호', '상품주문번호', '주문일', '주문상태', '구매확정일', '금액'] as const
const HAND_SETTLE_HEADERS = ['주문번호', '상품주문번호', '주문일', '정산일', '금액'] as const

export function orderInput(args: {
  market: Market
  orders: readonly OrderSpec[]
  lines: readonly LineSpec[]
  /** 주문 파일의 주문일 열을 연결할지. 기본은 연결한다. */
  orderDateMapped?: boolean
}): ReconcileInput {
  const { market, orders, lines, orderDateMapped = true } = args
  const orderTable = table(
    'order.xlsx',
    HAND_ORDER_HEADERS,
    orders.map((o) => [o.orderNo, o.itemNo, o.orderDate ?? '', o.status ?? '구매확정', o.confirmDate, o.amount]),
  )
  const settleTable = table(
    'settle.csv',
    HAND_SETTLE_HEADERS,
    lines.map((l) => [l.orderNo, l.itemNo, l.orderDate ?? '', l.settleDate, l.amount]),
  )
  return {
    market,
    order: {
      table: orderTable,
      mapping: mappingOf(orderTable.headers, {
        orderNo: '주문번호',
        itemNo: '상품주문번호',
        amount: '금액',
        confirmDate: '구매확정일',
        status: '주문상태',
        orderDate: orderDateMapped ? '주문일' : null,
      }),
    },
    settlements: [
      {
        table: settleTable,
        mapping: mappingOf(settleTable.headers, {
          orderNo: '주문번호',
          itemNo: '상품주문번호',
          amount: '금액',
          settleDate: '정산일',
          orderDate: '주문일',
        }),
      },
    ],
  }
}

/**
 * 대조 기간 2026-10-01~2026-10-31 을 만드는 일치 주문 하나와 정산 줄 둘(정산일 10-01·10-31).
 * 정산 줄 합이 기대 금액과 같아 어느 마켓에서도 일치로 끝난다.
 */
export function anchorLines(): { order: OrderSpec; lines: LineSpec[] } {
  const order: OrderSpec = {
    orderNo: '9900000001',
    itemNo: '9900000000000001',
    orderDate: '2026-10-01',
    confirmDate: '2026-09-20',
    amount: 20000,
  }
  return { order, lines: [lineOf(order, '2026-10-01', 10000), lineOf(order, '2026-10-31', 10000)] }
}

/** 따옴표를 풀어 주는 한 줄 CSV 분해기. 칸 안에 쉼표가 있어도 따옴표로 묶여 있으면 한 칸으로 읽는다. */
export function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else if (ch === '"') {
        quoted = false
      } else {
        current += ch
      }
    } else if (ch === '"') {
      quoted = true
    } else if (ch === ',') {
      cells.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current)
  return cells
}

export const rowByKey = (result: ReconcileResult, matchKey: string): ResultRow | undefined =>
  result.rows.find((r) => r.matchKey === matchKey)

// ---------------------------------------------------------------------------
// UploadedFile 조립 (TC 044·055)

export function uploaded(args: {
  fileName: string
  kind: FileKind
  market: Market
  table: SheetTable
  mapping: ColumnMapping<OrderField> | ColumnMapping<SettlementField>
}): UploadedFile {
  return {
    id: args.fileName,
    fileName: args.fileName,
    rowCount: args.table.rows.length,
    market: args.market,
    kind: args.kind,
    readError: null,
    table: args.table,
    mapping: args.mapping,
  }
}

/** F-MIX 주문 파일로 연결이 끝난 UploadedFile. */
export function orderFile(fileName = 'fmix-order.xlsx', market: Market = 'smartstore'): UploadedFile {
  const input = fmixInput()
  return uploaded({
    fileName,
    kind: 'order',
    market,
    table: input.order.table,
    mapping: input.order.mapping,
  })
}

/** 정산일 칸이 settleDates 인 정산 UploadedFile. 정산일 열을 연결하지 않을 수도 있다. */
export function settlementFile(
  fileName: string,
  settleDates: readonly string[],
  options: { market?: Market; settleDateMapped?: boolean } = {},
): UploadedFile {
  const { market = 'smartstore', settleDateMapped = true } = options
  const settleTable = table(
    fileName,
    SS_SETTLE_HEADERS,
    settleDates.map((d) => ['7300000001', '9100000000000001', '2026-10-01', d, 1000]),
  )
  return uploaded({
    fileName,
    kind: 'settlement',
    market,
    table: settleTable,
    mapping: mappingOf(settleTable.headers, {
      orderNo: '주문번호',
      itemNo: '상품주문번호',
      amount: '정산금액',
      settleDate: settleDateMapped ? '정산완료일' : null,
      orderDate: '주문일',
    }),
  })
}

export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}
