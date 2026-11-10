import { describe, expect, it } from 'vitest'
import { defaultOrderMapping, defaultSettlementMapping, detectFormat, findHeaderRow } from './detect'

const SS_ORDER = ['주문번호', '상품주문번호', '주문일시', '주문상태', '구매확정일', '정산예정금액', '최종상품별총주문금액']
const SS_SETTLE = ['주문번호', '상품주문번호', '주문일', '정산완료일', '정산금액']
const CP_ORDER = ['주문번호', '옵션ID', '주문일', '주문상태', '구매확정일', '결제액']
const CP_SETTLE = ['주문번호', '옵션ID', '주문일', '정산일', '판매액']

describe('형식 인식', () => {
  it('네 형식의 머리 행은 각각 마켓과 종류가 정해진다', () => {
    expect(detectFormat(SS_ORDER)).toEqual({ market: 'smartstore', kind: 'order' })
    expect(detectFormat(SS_SETTLE)).toEqual({ market: 'smartstore', kind: 'settlement' })
    expect(detectFormat(CP_ORDER)).toEqual({ market: 'coupang', kind: 'order' })
    expect(detectFormat(CP_SETTLE)).toEqual({ market: 'coupang', kind: 'settlement' })
  })

  it('서명 열이 모자란 머리 행은 형식 모름(null)이다', () => {
    expect(detectFormat(['번호', '품목', '금액', '날짜'])).toBeNull()
    expect(detectFormat(['주문번호', '상품주문번호', '정산금액'])).toBeNull()
  })

  it('두 서명이 함께 맞으면 표에서 위쪽 형식으로 정한다', () => {
    const both = [...SS_ORDER, '옵션ID', '결제액']
    expect(detectFormat(both)).toEqual({ market: 'smartstore', kind: 'order' })
  })

  it('스마트스토어 정산 열에 구매확정일이 있으면 정산이 아니다', () => {
    expect(detectFormat([...SS_SETTLE, '구매확정일'])).toBeNull()
  })

  it('열 이름 가운데 공백이 있어도 같은 이름으로 본다', () => {
    expect(detectFormat(['주문번호', '상품 주문번호', '구매 확정일', '정산 예정 금액'])).toEqual({
      market: 'smartstore',
      kind: 'order',
    })
  })
})

describe('머리 행 찾기', () => {
  const known = ['주문번호', '상품주문번호', '구매확정일']

  function sheetWithHeaderAt(index: number): string[][] {
    const filler = Array.from({ length: index }, (_, n) => [`제목 ${n}`])
    return [...filler, known, ['7300000001', '9100000000000001', '2026-10-05']]
  }

  it('알려진 열 이름이 둘 이상 든 첫 행의 위치(0부터)를 낸다', () => {
    expect(findHeaderRow(sheetWithHeaderAt(2))).toBe(2)
  })

  it('앞 10행 안(index 9)이면 찾는다', () => {
    expect(findHeaderRow(sheetWithHeaderAt(9))).toBe(9)
  })

  it('11번째 행(index 10)에 있으면 찾지 못해 0 이다', () => {
    expect(findHeaderRow(sheetWithHeaderAt(10))).toBe(0)
  })

  it('알려진 이름이 하나뿐인 행은 건너뛴다', () => {
    expect(findHeaderRow([['주문번호', '메모'], known])).toBe(1)
  })

  it('같은 알려진 이름이 한 행에 두 번 있어도 하나로 센다', () => {
    expect(findHeaderRow([['주문번호', '주문번호'], known])).toBe(1)
  })

  it('빈 시트는 0 이다', () => {
    expect(findHeaderRow([])).toBe(0)
  })
})

describe('기본 열 연결', () => {
  it('스마트스토어 주문 금액은 최종상품별총주문금액이 있어도 정산예정금액 열이다', () => {
    const mapping = defaultOrderMapping('smartstore', SS_ORDER)
    expect(mapping.amount).toBe(SS_ORDER.indexOf('정산예정금액'))
    expect(mapping.itemNo).toBe(1)
  })

  it('별칭이 둘 다 있으면 왼쪽 별칭의 열을 연결한다', () => {
    const headers = ['주문번호', '상품주문번호', '정산예정금액', '정산금액', '정산일', '정산완료일']
    const mapping = defaultSettlementMapping('smartstore', headers)
    expect(mapping.amount).toBe(3)
    expect(mapping.settleDate).toBe(5)
  })

  it('열 이름에 공백이 있어도 연결한다', () => {
    expect(defaultOrderMapping('smartstore', ['주문 번호', '구매 확정일']).confirmDate).toBe(1)
  })

  it('머리 이름이 겹치면 왼쪽 열을 연결한다', () => {
    expect(defaultOrderMapping('coupang', ['주문일', '주문번호', '주문번호']).orderNo).toBe(1)
  })

  it('찾지 못한 항목은 null 이다', () => {
    const mapping = defaultSettlementMapping('coupang', CP_SETTLE.filter((name) => name !== '정산일'))
    expect(mapping.settleDate).toBeNull()
    expect(mapping.orderDate).toBe(2)
  })

  it('쿠팡 정산은 옵션ID 열을 상품주문번호 항목으로 연결한다', () => {
    expect(defaultSettlementMapping('coupang', CP_SETTLE).itemNo).toBe(1)
  })
})
