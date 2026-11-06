// 고정 파일의 머리 행·데이터 행·기대 분류표.
// 시험(widget)과 e2e 가 같은 기대값을 쓰도록 한 곳에 둔다.
// 날짜 칸은 'YYYY-MM-DD' 문자열로 적고, 생성기가 칸 종류 표를 보고 엑셀 날짜로 바꾼다.
// 빈 칸은 null 이다.

export type Cell = string | number | null
export type Row = readonly Cell[]
export type ColumnKind = 'string' | 'number' | 'date'

/** 분류 이름. 화면에 보이는 문구와 같다. */
export type CategoryLabel =
  | '일치'
  | '정산 대기'
  | '미정산'
  | '공제액 차이'
  | '중복 정산'
  | '대조 기간 밖'
  | '주문 없는 정산'

export interface ExpectedRow {
  /** `주문번호|상품주문번호` 꼴 묶음 키 */
  matchKey: string
  category: CategoryLabel
  /** 표의 차액. 정산 대기는 차액이 아니라 남은 금액을 보이므로 null */
  diff: number | null
  /** 정산 대기 행이 보이는 남은 금액. 해당 없으면 null */
  remaining: number | null
  /** 쿠팡 정산 대기·공제액 차이 행의 남은 금액 예정일. 해당 없으면 null */
  remainingDueDate?: string | null
}

export interface ExpectedSummary {
  count: number
  amount: number
}

// ---------------------------------------------------------------------------
// 머리 행

export const SS_ORDER_HEADERS = [
  '주문번호',
  '상품주문번호',
  '주문일시',
  '주문상태',
  '구매확정일',
  '정산예정금액',
  '최종상품별총주문금액',
  '상품명',
] as const

export const SS_SETTLE_HEADERS = [
  '주문번호',
  '상품주문번호',
  '주문일',
  '정산완료일',
  '정산금액',
] as const

export const CP_ORDER_HEADERS = [
  '주문번호',
  '옵션ID',
  '주문일',
  '주문상태',
  '구매확정일',
  '결제액',
] as const

export const CP_SETTLE_HEADERS = [
  '주문번호',
  '옵션ID',
  '주문일',
  '정산일',
  '판매액',
] as const

export const FUNK_HEADERS = ['번호', '품목', '금액', '날짜'] as const

// 주문 XLSX 의 칸 종류. 머리 행 순서와 같다. 번호는 숫자 같아도 문자열 칸이다.
export const SS_ORDER_KINDS: readonly ColumnKind[] = [
  'string',
  'string',
  'string',
  'string',
  'date',
  'number',
  'number',
  'string',
]

export const CP_ORDER_KINDS: readonly ColumnKind[] = [
  'string',
  'string',
  'string',
  'string',
  'date',
  'number',
]

// ---------------------------------------------------------------------------
// 공통 조립 도구

export function matchKeyOf(orderNo: string, itemNo: string): string {
  return `${orderNo}|${itemNo}`
}

function two(nn: number): string {
  return String(nn).padStart(2, '0')
}

// ---------------------------------------------------------------------------
// F-MIX (스마트스토어). 대조 기간 2026-10-01 ~ 2026-10-31

export const FMIX_PERIOD = { start: '2026-10-01', end: '2026-10-31' } as const

const fmixOrderNo = (nn: number) => `73000000${two(nn)}`
const fmixItemNo = (nn: number) => `91000000000000${two(nn)}`

export const fmixKey = (nn: number) => matchKeyOf(fmixOrderNo(nn), fmixItemNo(nn))

interface MixOrderSpec {
  nn: number
  orderDate: string
  status: string
  confirmDate: string | null
  settleAmount: number
}

// 주문 파일 행 2~9 에 키 01~08 이 차례로 놓인다.
const FMIX_ORDER_SPECS: readonly MixOrderSpec[] = [
  { nn: 1, orderDate: '2026-10-01', status: '구매확정', confirmDate: '2026-09-28', settleAmount: 30000 },
  { nn: 2, orderDate: '2026-10-02', status: '구매확정', confirmDate: '2026-10-29', settleAmount: 15000 },
  { nn: 3, orderDate: '2026-10-03', status: '구매확정', confirmDate: '2026-10-10', settleAmount: 41000 },
  { nn: 4, orderDate: '2026-10-04', status: '구매확정', confirmDate: '2026-10-05', settleAmount: 18000 },
  { nn: 5, orderDate: '2026-10-05', status: '구매확정', confirmDate: '2026-10-06', settleAmount: 20000 },
  { nn: 6, orderDate: '2026-10-06', status: '취소완료', confirmDate: null, settleAmount: 12000 },
  { nn: 7, orderDate: '2026-10-07', status: '반품요청', confirmDate: '2026-10-12', settleAmount: 9000 },
  // 주문 파일 주문일 가운데 가장 이른 값이다. 바꾸면 키 09 의 분류가 달라진다.
  { nn: 8, orderDate: '2026-09-15', status: '구매확정', confirmDate: '2026-09-20', settleAmount: 7000 },
]

export const FMIX_ORDER_ROWS: readonly Row[] = FMIX_ORDER_SPECS.map((s) => [
  fmixOrderNo(s.nn),
  fmixItemNo(s.nn),
  `${s.orderDate} 09:00:00`,
  s.status,
  s.confirmDate,
  s.settleAmount,
  s.settleAmount + 3000,
  `상품-QX7-${two(s.nn)}`,
])

function fmixSettle(nn: number, orderDate: string, settleDate: string, amount: number): Row {
  return [fmixOrderNo(nn), fmixItemNo(nn), orderDate, settleDate, amount]
}

// 정산 파일 행 2~9. 행 2·3·4 는 키 01 의 줄 셋, 행 6·7 은 키 05 의 같은 금액 줄 둘이다.
export const FMIX_SETTLE_ROWS: readonly Row[] = [
  fmixSettle(1, '2026-10-01', '2026-10-01', 10000),
  fmixSettle(1, '2026-10-01', '2026-10-01', 10000),
  fmixSettle(1, '2026-10-01', '2026-10-01', 10000),
  fmixSettle(4, '2026-10-04', '2026-10-08', 17500),
  fmixSettle(5, '2026-10-05', '2026-10-09', 20000),
  fmixSettle(5, '2026-10-05', '2026-10-09', 20000),
  fmixSettle(9, '2026-09-10', '2026-10-02', 5000),
  fmixSettle(10, '2026-10-10', '2026-10-31', 8000),
]

// F-36: F-MIX 정산 파일에 키 11 줄을 더해 정산일 범위를 36일로 만든다.
export const F36_EXTRA_SETTLE_ROW: Row = fmixSettle(11, '2026-10-20', '2026-11-05', 3000)

export const FMIX_EXPECTED: readonly ExpectedRow[] = [
  { matchKey: fmixKey(1), category: '일치', diff: 0, remaining: null },
  { matchKey: fmixKey(2), category: '정산 대기', diff: null, remaining: 15000 },
  { matchKey: fmixKey(3), category: '미정산', diff: -41000, remaining: null },
  { matchKey: fmixKey(4), category: '공제액 차이', diff: -500, remaining: null },
  { matchKey: fmixKey(5), category: '중복 정산', diff: 20000, remaining: null },
  { matchKey: fmixKey(6), category: '일치', diff: 0, remaining: null },
  { matchKey: fmixKey(7), category: '정산 대기', diff: null, remaining: 9000 },
  { matchKey: fmixKey(8), category: '대조 기간 밖', diff: -7000, remaining: null },
  { matchKey: fmixKey(9), category: '대조 기간 밖', diff: 5000, remaining: null },
  { matchKey: fmixKey(10), category: '주문 없는 정산', diff: 8000, remaining: null },
]

// 요약 기대값. 건수와 금액 합이다. 금액은 부호 없이 표의 합계 셈법을 따른다.
export const FMIX_SUMMARY: Readonly<Record<CategoryLabel, ExpectedSummary>> = {
  미정산: { count: 1, amount: -41000 },
  '공제액 차이': { count: 1, amount: -500 },
  '중복 정산': { count: 1, amount: 20000 },
  '주문 없는 정산': { count: 1, amount: 8000 },
  일치: { count: 2, amount: 30000 },
  '정산 대기': { count: 2, amount: 24000 },
  '대조 기간 밖': { count: 2, amount: 12000 },
}

export const FMIX_TOTAL_COUNT = 10
export const FMIX_DIFF_COUNT = 4

// ---------------------------------------------------------------------------
// F-NODIFF (스마트스토어). 키 `74000000NN|92000000000000NN`

const fnodiffOrderNo = (nn: number) => `74000000${two(nn)}`
const fnodiffItemNo = (nn: number) => `92000000000000${two(nn)}`

export const fnodiffKey = (nn: number) => matchKeyOf(fnodiffOrderNo(nn), fnodiffItemNo(nn))

const FNODIFF_ORDER_SPECS: readonly MixOrderSpec[] = [
  { nn: 1, orderDate: '2026-10-01', status: '구매확정', confirmDate: '2026-10-01', settleAmount: 10000 },
  { nn: 2, orderDate: '2026-10-25', status: '구매확정', confirmDate: '2026-10-30', settleAmount: 5000 },
  { nn: 3, orderDate: '2026-10-15', status: '구매확정', confirmDate: '2026-10-20', settleAmount: 7000 },
]

export const FNODIFF_ORDER_ROWS: readonly Row[] = FNODIFF_ORDER_SPECS.map((s) => [
  fnodiffOrderNo(s.nn),
  fnodiffItemNo(s.nn),
  `${s.orderDate} 09:00:00`,
  s.status,
  s.confirmDate,
  s.settleAmount,
  s.settleAmount + 3000,
  `상품-ND1-${two(s.nn)}`,
])

export const FNODIFF_SETTLE_ROWS: readonly Row[] = [
  [fnodiffOrderNo(1), fnodiffItemNo(1), '2026-10-01', '2026-10-01', 10000],
  [fnodiffOrderNo(3), fnodiffItemNo(3), '2026-10-15', '2026-10-31', 7000],
]

export const FNODIFF_EXPECTED: readonly ExpectedRow[] = [
  { matchKey: fnodiffKey(1), category: '일치', diff: 0, remaining: null },
  { matchKey: fnodiffKey(2), category: '정산 대기', diff: null, remaining: 5000 },
  { matchKey: fnodiffKey(3), category: '일치', diff: 0, remaining: null },
]

// ---------------------------------------------------------------------------
// F-CP (쿠팡). 키 `83000000NN|500000NN`

const fcpOrderNo = (nn: number) => `83000000${two(nn)}`
const fcpOptionId = (nn: number) => `500000${two(nn)}`

export const fcpKey = (nn: number) => matchKeyOf(fcpOrderNo(nn), fcpOptionId(nn))

interface CpOrderSpec {
  nn: number
  orderDate: string
  confirmDate: string
  paid: number
  settleDate: string
  sold: number
}

const FCP_SPECS: readonly CpOrderSpec[] = [
  { nn: 1, orderDate: '2026-10-01', confirmDate: '2026-10-05', paid: 10000, settleDate: '2026-10-01', sold: 7000 },
  { nn: 2, orderDate: '2026-08-01', confirmDate: '2026-08-03', paid: 20000, settleDate: '2026-10-15', sold: 19000 },
  { nn: 3, orderDate: '2026-09-05', confirmDate: '2026-09-07', paid: 5000, settleDate: '2026-10-31', sold: 5000 },
]

export const FCP_ORDER_ROWS: readonly Row[] = FCP_SPECS.map((s) => [
  fcpOrderNo(s.nn),
  fcpOptionId(s.nn),
  s.orderDate,
  '구매확정',
  s.confirmDate,
  s.paid,
])

export const FCP_SETTLE_ROWS: readonly Row[] = FCP_SPECS.map((s) => [
  fcpOrderNo(s.nn),
  fcpOptionId(s.nn),
  s.orderDate,
  s.settleDate,
  s.sold,
])

export const FCP_EXPECTED: readonly ExpectedRow[] = [
  { matchKey: fcpKey(1), category: '정산 대기', diff: null, remaining: 3000, remainingDueDate: '2026-12-04' },
  { matchKey: fcpKey(2), category: '공제액 차이', diff: -1000, remaining: null, remainingDueDate: '2026-10-04' },
  { matchKey: fcpKey(3), category: '일치', diff: 0, remaining: null },
]

// ---------------------------------------------------------------------------
// F-UNK (모르는 형식). 열 번호·품목·금액·날짜, 데이터 2행

export const FUNK_ROWS: readonly Row[] = [
  [1, '볼펜', 1200, '2026-10-01'],
  [2, '공책', 3500, '2026-10-02'],
]
