import type { FileKind, Market, OrderField, SettlementField } from './types'
import { addDays, type IsoDate } from './values'

export type OrderStatusClass = 'completed' | 'requested' | 'other'

export interface FormatSignature {
  market: Market
  kind: FileKind
  required: string[]
  anyOf?: string[]
  forbidden?: string[]
}

export const FORMAT_SIGNATURES: readonly FormatSignature[] = [
  { market: 'smartstore', kind: 'order', required: ['상품주문번호', '주문번호', '구매확정일', '정산예정금액'] },
  {
    market: 'smartstore',
    kind: 'settlement',
    required: ['상품주문번호', '주문번호', '정산금액'],
    anyOf: ['정산완료일', '정산예정일'],
    forbidden: ['구매확정일'],
  },
  { market: 'coupang', kind: 'order', required: ['주문번호', '옵션ID', '결제액'] },
  { market: 'coupang', kind: 'settlement', required: ['주문번호', '옵션ID', '판매액'], anyOf: ['정산일', '지급일'] },
]

export const COLUMN_ALIASES: Record<
  Market,
  { order: Record<OrderField, string[]>; settlement: Record<SettlementField, string[]> }
> = {
  smartstore: {
    order: {
      orderNo: ['주문번호'],
      itemNo: ['상품주문번호'],
      amount: ['정산예정금액', '최종상품별총주문금액'],
      confirmDate: ['구매확정일'],
      status: ['주문상태', '상품주문상태'],
      orderDate: ['주문일시', '주문일'],
    },
    settlement: {
      orderNo: ['주문번호'],
      itemNo: ['상품주문번호'],
      amount: ['정산금액', '정산예정금액'],
      settleDate: ['정산완료일', '정산예정일', '정산일'],
      orderDate: ['주문일', '주문일시'],
    },
  },
  coupang: {
    order: {
      orderNo: ['주문번호'],
      itemNo: ['옵션ID', '옵션아이디'],
      amount: ['결제액', '결제금액'],
      confirmDate: ['구매확정일', '구매확정일자'],
      status: ['주문상태', '상태'],
      orderDate: ['주문일', '주문일시'],
    },
    settlement: {
      orderNo: ['주문번호'],
      itemNo: ['옵션ID', '옵션아이디'],
      amount: ['판매액', '정산대상액'],
      settleDate: ['정산일', '지급일'],
      orderDate: ['주문일', '주문일시'],
    },
  },
}

export const COMPLETED_STATUSES: readonly string[] = ['취소완료', '반품완료', '취소처리완료', '반품처리완료']
export const REQUESTED_STATUSES: readonly string[] = [
  '취소요청',
  '반품요청',
  '취소접수',
  '반품접수',
  '반품진행중',
  '취소진행중',
]

export interface MarketRule {
  firstPaymentDate(confirmDate: IsoDate): IsoDate
  remainderDate(confirmDate: IsoDate): IsoDate | null
  remainderMaxRatio: number | null
}

// 쿠팡 1차 정산은 구매확정일이 든 주(월~일)의 일요일에 21일을 더한 날이다. 일요일은 getUTCDay 가 0 이라 (7 - 요일) % 7 일 뒤가 그 주 일요일이다.
function coupangFirstPaymentDate(confirmDate: IsoDate): IsoDate {
  const [year, month, day] = confirmDate.split('-').map(Number) as [number, number, number]
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return addDays(confirmDate, (7 - weekday) % 7 + 21)
}

// 쿠팡 남은 금액은 구매확정일이 든 달의 두 달 뒤 1일에 3일을 더한 날이다. 12월을 넘기는 달은 Date.UTC 가 다음 해로 올린다.
function coupangRemainderDate(confirmDate: IsoDate): IsoDate {
  const [year, month] = confirmDate.split('-').map(Number) as [number, number]
  const firstOfSecondNextMonth = new Date(Date.UTC(year, month + 1, 1)).toISOString().slice(0, 10)
  return addDays(firstOfSecondNextMonth, 3)
}

export const MARKET_RULES: Record<Market, MarketRule> = {
  smartstore: { firstPaymentDate: (confirmDate) => addDays(confirmDate, 3), remainderDate: () => null, remainderMaxRatio: null },
  coupang: { firstPaymentDate: coupangFirstPaymentDate, remainderDate: coupangRemainderDate, remainderMaxRatio: 0.3 },
}

export function normalizeHeader(name: string): string {
  return name.replace(/\s/g, '')
}

export function classifyStatus(value: string): OrderStatusClass {
  const status = value.replace(/\s/g, '')
  if (COMPLETED_STATUSES.includes(status)) return 'completed'
  if (REQUESTED_STATUSES.includes(status)) return 'requested'
  return 'other'
}
