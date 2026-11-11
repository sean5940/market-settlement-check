// 첫 화면 아래 고정 바(UX-01). 바가 떠 있는 동안 <html> 에 적는 높이 변수를 본다.
import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { StartBar } from '@/app/_upload/start-bar'

const BAR_VAR = '--start-bar-height'
const CONSENT_VAR = '--consent-banner-height'

const cssVar = (name: string): string => document.documentElement.style.getPropertyValue(name)

describe('아래 고정 바 높이 변수', () => {
  // jsdom 은 배치를 계산하지 않아 offsetHeight 가 늘 0 이다. 바 높이를 120px 로 정해 둔다.
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')

  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 120 })
  })

  afterEach(() => {
    if (original !== undefined) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', original)
    document.documentElement.style.removeProperty(BAR_VAR)
    document.documentElement.style.removeProperty(CONSENT_VAR)
  })

  it('바가 화면에 뜨면 <html> 의 높이 변수가 바 높이 120px 이 된다', () => {
    render(<StartBar hint={null} onStart={() => {}} />)

    expect(cssVar(BAR_VAR)).toBe('120px')
  })

  it('바가 화면에서 빠지면 <html> 의 높이 변수가 지워진다', () => {
    const { unmount } = render(<StartBar hint={null} onStart={() => {}} />)

    unmount()

    expect(cssVar(BAR_VAR)).toBe('')
  })

  it('바가 떴다가 빠져도 동의 배너 높이 변수는 그대로 남는다', () => {
    document.documentElement.style.setProperty(CONSENT_VAR, '80px')
    const { unmount } = render(<StartBar hint={null} onStart={() => {}} />)

    unmount()

    expect(cssVar(CONSENT_VAR)).toBe('80px')
  })
})
