import { describe, expect, it } from 'vitest'
import { COLUMN_ALIASES, FORMAT_SIGNATURES, classifyStatus, normalizeHeader } from './rules'

describe('열 이름 정규화', () => {
  it('가운데 공백과 줄바꿈이 있어도 같은 이름이 된다', () => {
    expect(normalizeHeader('구매 확정일')).toBe('구매확정일')
    expect(normalizeHeader(' 정산\n금액 ')).toBe('정산금액')
    expect(normalizeHeader('옵션 ID')).toBe('옵션ID')
  })

  it('줄 바꿈 없는 공백(NBSP)과 BOM 도 공백처럼 지운다', () => {
    expect(normalizeHeader('구매 확정일')).toBe('구매확정일')
    expect(normalizeHeader('﻿주문번호')).toBe('주문번호')
  })
})

describe('주문 상태 판정', () => {
  it('취소 완료와 반품 완료는 공백이 끼어도 완료로 판정한다', () => {
    expect(classifyStatus('취소 완료')).toBe('completed')
    expect(classifyStatus('반품처리완료')).toBe('completed')
  })

  it('반품 요청과 취소 진행 중은 요청 중으로 판정한다', () => {
    expect(classifyStatus('반품요청')).toBe('requested')
    expect(classifyStatus('취소 진행 중')).toBe('requested')
  })

  it('구매확정이나 빈 값은 그 밖으로 판정한다', () => {
    expect(classifyStatus('구매확정')).toBe('other')
    expect(classifyStatus('')).toBe('other')
  })
})

describe('형식 서명표 순서', () => {
  it('서명은 스마트스토어 주문, 스마트스토어 정산, 쿠팡 주문, 쿠팡 정산 순서다', () => {
    expect(FORMAT_SIGNATURES.map((signature) => `${signature.market}:${signature.kind}`)).toEqual([
      'smartstore:order',
      'smartstore:settlement',
      'coupang:order',
      'coupang:settlement',
    ])
  })

  it('스마트스토어 정산 서명은 구매확정일 열이 있으면 맞지 않는다', () => {
    const settlement = FORMAT_SIGNATURES.find(
      (signature) => signature.market === 'smartstore' && signature.kind === 'settlement',
    )
    expect(settlement?.forbidden).toEqual(['구매확정일'])
    expect(settlement?.anyOf).toEqual(['정산완료일', '정산예정일'])
  })
})

describe('기본 열 연결 별칭표', () => {
  it('스마트스토어 주문의 비교 금액은 정산예정금액이 최종상품별총주문금액보다 앞이다', () => {
    expect(COLUMN_ALIASES.smartstore.order.amount).toEqual(['정산예정금액', '최종상품별총주문금액'])
  })

  it('쿠팡은 상품주문번호 항목에 옵션ID 열을 연결한다', () => {
    expect(COLUMN_ALIASES.coupang.order.itemNo).toEqual(['옵션ID', '옵션아이디'])
    expect(COLUMN_ALIASES.coupang.settlement.itemNo).toEqual(['옵션ID', '옵션아이디'])
  })
})
