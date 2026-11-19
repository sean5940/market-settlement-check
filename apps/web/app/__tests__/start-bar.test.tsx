// 첫 화면 아래 행동 바(UX-01). 동의 상태에 따라 고정 여부와 --bottom-fixed-h 를 본다.
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StartBar } from '@/app/_upload/start-bar'
import { ConsentBanner } from '@/components/consent-banner'
import { CONSENT_STORAGE_KEY, setConsent } from '@/lib/analytics'

const BAR_VAR = '--bottom-fixed-h'

const cssVar = (name: string): string => document.documentElement.style.getPropertyValue(name)
const fixedElements = (): NodeListOf<Element> => document.querySelectorAll('[data-bottom-fixed]')

describe('아래 고정 행동 바', () => {
  // jsdom 은 배치를 계산하지 않아 높이가 늘 0 이다. 바 높이를 119.2px 로 정해 둔다.
  let rect: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    localStorage.clear()
    rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 119.2 } as DOMRect)
  })

  afterEach(() => {
    rect.mockRestore()
    document.documentElement.style.removeProperty(BAR_VAR)
  })

  it('동의를 고르기 전에는 고정하지 않고 높이 변수도 쓰지 않는다', () => {
    render(<StartBar hint={null} onStart={() => {}} />)

    expect(fixedElements()).toHaveLength(0)
    expect(cssVar(BAR_VAR)).toBe('')
  })

  it('동의를 고른 상태면 아래에 고정되고 높이를 올림한 정수로 쓴다', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'denied')

    render(<StartBar hint={null} onStart={() => {}} />)

    expect(fixedElements()).toHaveLength(1)
    expect(fixedElements()[0]).toHaveAttribute('data-bottom-fixed', 'action-bar')
    expect(cssVar(BAR_VAR)).toBe('120px')
  })

  it('동의를 고르는 순간 고정으로 바뀐다', () => {
    render(<StartBar hint={null} onStart={() => {}} />)

    act(() => setConsent('granted'))

    expect(fixedElements()).toHaveLength(1)
    expect(cssVar(BAR_VAR)).toBe('120px')
  })

  it('동의 띠와 함께 그려도 고정 요소는 하나이고 「거절」 뒤 높이 변수가 행동 바 높이다', () => {
    render(
      <>
        <StartBar hint={null} onStart={() => {}} />
        <ConsentBanner />
      </>,
    )
    expect(fixedElements()).toHaveLength(1)
    expect(fixedElements()[0]).toHaveAttribute('data-bottom-fixed', 'consent')

    fireEvent.click(screen.getByRole('button', { name: '거절' }))

    expect(fixedElements()).toHaveLength(1)
    expect(fixedElements()[0]).toHaveAttribute('data-bottom-fixed', 'action-bar')
    expect(cssVar(BAR_VAR)).toBe('120px')
  })

  it('바가 화면에서 빠지면 높이 변수가 0px 로 돌아간다', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
    const { unmount } = render(<StartBar hint={null} onStart={() => {}} />)

    unmount()

    expect(cssVar(BAR_VAR)).toBe('0px')
  })
})
