// 동의 배너. 저장값에 따라 뜨는지와 버튼을 누른 뒤의 저장값·높이 변수를 본다.
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConsentBanner } from '@/components/consent-banner'
import { CONSENT_STORAGE_KEY } from '@/lib/analytics'

const HEIGHT_VAR = '--bottom-fixed-h'
const TEST_ID = ['G', 'TEST000000'].join('-')

const gtmScripts = (): NodeListOf<Element> => document.querySelectorAll('script[src*="googletagmanager"]')
const heightVar = (): string => document.documentElement.style.getPropertyValue(HEIGHT_VAR)

describe('동의 배너', () => {
  const originalId = process.env.GA4_MEASUREMENT_ID

  beforeEach(() => {
    process.env.GA4_MEASUREMENT_ID = TEST_ID
    localStorage.clear()
    document.head.querySelectorAll('script').forEach((script) => script.remove())
  })

  afterEach(() => {
    if (originalId === undefined) delete process.env.GA4_MEASUREMENT_ID
    else process.env.GA4_MEASUREMENT_ID = originalId
  })

  it('고른 적이 없으면 질문과 「동의」·「거절」 버튼 둘만 보인다', () => {
    render(<ConsentBanner />)

    screen.getByText('분석 쿠키 사용에 동의하시겠어요?')
    expect(screen.getByRole('button', { name: '동의' })).toHaveAttribute('data-sdlc-consent', 'accept')
    expect(screen.getByRole('button', { name: '거절' })).toHaveAttribute('data-sdlc-consent', 'reject')
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: '확인' })).toBeNull()
  })

  it('띠와 두 버튼이 인수 시험이 찾는 UX Key 를 단다', () => {
    render(<ConsentBanner />)

    const band = screen.getByRole('region', { name: '분석 쿠키 동의' })
    expect(band).toHaveAttribute('data-ux-key', 'ux.epic_20261119.01.consent_band')
    expect(screen.getByRole('button', { name: '동의' })).toHaveAttribute('data-ux-key', 'ux.epic_20261119.01.consent_accept')
    expect(screen.getByRole('button', { name: '거절' })).toHaveAttribute('data-ux-key', 'ux.epic_20261119.01.consent_reject')
  })

  it('「거절」을 누르면 denied 를 저장하고 배너가 사라지며 스크립트를 넣지 않는다', () => {
    render(<ConsentBanner />)

    fireEvent.click(screen.getByRole('button', { name: '거절' }))

    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied')
    expect(screen.queryByText('분석 쿠키 사용에 동의하시겠어요?')).toBeNull()
    expect(gtmScripts()).toHaveLength(0)
  })

  it('「동의」를 누르면 granted 를 저장하고 배너가 사라지며 스크립트가 하나 들어간다', () => {
    render(<ConsentBanner />)

    fireEvent.click(screen.getByRole('button', { name: '동의' }))

    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted')
    expect(screen.queryByText('분석 쿠키 사용에 동의하시겠어요?')).toBeNull()
    expect(gtmScripts()).toHaveLength(1)
  })

  it('앞선 방문에서 거절했으면 배너도 스크립트도 없다', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'denied')

    render(<ConsentBanner />)

    expect(screen.queryByRole('button')).toBeNull()
    expect(gtmScripts()).toHaveLength(0)
  })

  it('앞선 방문에서 동의했으면 배너 없이 스크립트를 다시 넣는다', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')

    render(<ConsentBanner />)

    expect(screen.queryByRole('button')).toBeNull()
    expect(gtmScripts()).toHaveLength(1)
  })

  it('띠가 떠 있는 동안 높이를 --bottom-fixed-h 에 올림한 정수로 쓰고 사라지면 0px 로 되돌린다', () => {
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 97.4 } as DOMRect)
    try {
      render(<ConsentBanner />)
      expect(heightVar()).toBe('98px')

      fireEvent.click(screen.getByRole('button', { name: '거절' }))

      expect(heightVar()).toBe('0px')
    } finally {
      rect.mockRestore()
    }
  })

  it('띠는 [data-bottom-fixed=consent] 를 달고 두 버튼이 같은 보조 버튼 꼴이다', () => {
    render(<ConsentBanner />)

    expect(document.querySelectorAll('[data-bottom-fixed]')).toHaveLength(1)
    expect(screen.getByRole('region', { name: '분석 쿠키 동의' })).toHaveAttribute('data-bottom-fixed', 'consent')
    const accept = screen.getByRole('button', { name: '동의' })
    const reject = screen.getByRole('button', { name: '거절' })
    const shape = (button: HTMLElement): string => button.className.replace(/\blg:\S+|\bflex-\S+/g, '').trim()
    expect(shape(accept)).toBe(shape(reject))
    expect(accept.className).toContain('border-muted-foreground')
  })
})
