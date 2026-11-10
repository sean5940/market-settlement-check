import { describe, expect, it } from 'vitest'
import { addDays, daysInclusive, normalizeKeyPart, parseAmount, parseDate } from './values'

describe('금액 읽기', () => {
  it('쉼표와 원이 붙은 문자열은 그 숫자의 정수로 읽는다', () => {
    expect(parseAmount('1,234원')).toBe(1234)
  })

  it('숫자 사이에 공백이 있으면 공백을 지우고 읽는다', () => {
    expect(parseAmount(' 7 000 ')).toBe(7000)
  })

  it('앞에 붙은 빼기 부호는 음수로 읽고 -0 은 0 으로 읽는다', () => {
    expect(parseAmount('-500')).toBe(-500)
    expect(parseAmount('-0')).toBe(0)
  })

  it('빈 칸이나 숫자가 아닌 칸은 0원으로 읽는다', () => {
    expect(parseAmount('')).toBe(0)
    expect(parseAmount('abc')).toBe(0)
  })

  it('소수가 있으면 반올림해 정수로 읽는다', () => {
    expect(parseAmount('12.5')).toBe(13)
    expect(parseAmount('12.4')).toBe(12)
  })
})

describe('날짜 읽기', () => {
  it('네 가지 서식은 모두 같은 YYYY-MM-DD 로 읽는다', () => {
    expect(parseDate('2026-10-05')).toBe('2026-10-05')
    expect(parseDate('2026.10.05')).toBe('2026-10-05')
    expect(parseDate('2026/10/05')).toBe('2026-10-05')
    expect(parseDate('20261005')).toBe('2026-10-05')
  })

  it('월과 일이 한 자리여도 0 을 채워 읽는다', () => {
    expect(parseDate('2026.10.5')).toBe('2026-10-05')
  })

  it('날짜 뒤에 시각이 붙어 있으면 시각을 버리고 날짜만 읽는다', () => {
    expect(parseDate('2026-10-05 09:00:00')).toBe('2026-10-05')
    expect(parseDate('2026-10-05T09:00:00')).toBe('2026-10-05')
  })

  it('달력에 없는 날이나 빈 칸은 읽지 못해 null 이다', () => {
    expect(parseDate('2026-02-30')).toBeNull()
    expect(parseDate('2026-13-01')).toBeNull()
    expect(parseDate('')).toBeNull()
  })

  it('윤년의 2월 29일은 읽고 평년의 2월 29일은 읽지 못한다', () => {
    expect(parseDate('2028-02-29')).toBe('2028-02-29')
    expect(parseDate('2026-02-29')).toBeNull()
  })
})

describe('날수 세기', () => {
  it('시작일과 기준일을 모두 포함해 센다', () => {
    expect(daysInclusive('2026-10-01', '2026-10-31')).toBe(31)
    expect(daysInclusive('2026-10-01', '2026-11-01')).toBe(32)
  })

  it('같은 날이면 1일이다', () => {
    expect(daysInclusive('2026-10-05', '2026-10-05')).toBe(1)
  })
})

describe('날짜 더하기', () => {
  it('달의 마지막 날에 1일을 더하면 다음 달 1일이다', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01')
  })

  it('연말을 넘기면 다음 해로 넘어간다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('윤년 2월 말에서 하루를 더하면 2월 29일을 거친다', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01')
  })
})

describe('묶음 키 조각', () => {
  it('숫자 칸 끝의 .0 은 지우고 앞뒤 공백도 지운다', () => {
    expect(normalizeKeyPart(' 9100000000000001.0 ')).toBe('9100000000000001')
  })

  it('영문이 섞인 번호의 .0 은 그대로 둔다', () => {
    expect(normalizeKeyPart('A1.0')).toBe('A1.0')
  })
})
