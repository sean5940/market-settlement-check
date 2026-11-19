// ADR-0003 2.1: 아래 고정 요소를 동의 상태 하나로 고르고 높이를 변수에 쓴다.
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setConsent, subscribeConsent } from '@/lib/analytics'
import { BOTTOM_FIXED_HEIGHT_VAR, isActionBarFixed, useBottomFixedHeight } from '@/lib/bottom-fixed'
import { useConsentState } from '@/lib/use-consent'

const heightVar = (): string => document.documentElement.style.getPropertyValue(BOTTOM_FIXED_HEIGHT_VAR)

describe('isActionBarFixed', () => {
  it('granted·denied 에만 참이다', () => {
    expect(isActionBarFixed('granted')).toBe(true)
    expect(isActionBarFixed('denied')).toBe(true)
    expect(isActionBarFixed('unset')).toBe(false)
    expect(isActionBarFixed('pending')).toBe(false)
  })
})

describe('subscribeConsent', () => {
  beforeEach(() => localStorage.clear())

  it('구독자가 setConsent 직후 새 값을 받고 해제 뒤에는 받지 않는다', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeConsent(listener)

    setConsent('denied')
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenLastCalledWith('denied')

    unsubscribe()
    setConsent('granted')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('useConsentState', () => {
  beforeEach(() => localStorage.clear())

  it('저장값을 읽고 setConsent 뒤에 바로 새 값이 된다', () => {
    const { result } = renderHook(() => useConsentState())
    expect(result.current).toBe('unset')

    act(() => setConsent('denied'))

    expect(result.current).toBe('denied')
  })
})

describe('useBottomFixedHeight', () => {
  let rect: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 98.2 } as DOMRect)
  })

  afterEach(() => {
    rect.mockRestore()
    document.documentElement.style.removeProperty(BOTTOM_FIXED_HEIGHT_VAR)
  })

  it('active 면 올림한 정수 px 를 쓰고 풀리면 0px 로 되돌린다', () => {
    const element = document.createElement('div')
    const ref = { current: element }
    const { rerender } = renderHook(({ active }) => useBottomFixedHeight(ref, active), {
      initialProps: { active: true },
    })
    expect(heightVar()).toBe('99px')

    rerender({ active: false })

    expect(heightVar()).toBe('0px')
  })

  it('active 가 아닌 인스턴스는 변수를 건드리지 않는다', () => {
    document.documentElement.style.setProperty(BOTTOM_FIXED_HEIGHT_VAR, '77px')
    const ref = { current: document.createElement('div') }

    renderHook(() => useBottomFixedHeight(ref, false))

    expect(heightVar()).toBe('77px')
  })
})
