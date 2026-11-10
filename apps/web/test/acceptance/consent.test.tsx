// 동의 전후의 GA4 로딩(TC 052). lib/analytics 와 ConsentBanner 실제 모듈을 쓴다.
// 시험마다 모듈을 새로 불러 동의 상태를 문서 로딩 직후로 되돌린다.
// react·RTL·대상 모듈을 같은 시점에 함께 불러야 React 복제본이 섞이지 않는다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const GA_ID = 'G-TEST000000'
const CONSENT_KEY = 'msc-consent'

const gtagWindow = window as Window & { dataLayer?: unknown[] }

const gtmScripts = (): NodeListOf<Element> => document.querySelectorAll('script[src*="googletagmanager"]')

const consentButton = (which: 'accept' | 'reject'): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-sdlc-consent=${which}]`)

// gtag 대기열에 이름이 같은 event 항목이 들어갔는지 본다.
function queuedEvent(name: string): boolean {
  return (gtagWindow.dataLayer ?? []).some((entry) => {
    const parts = Array.from(entry as ArrayLike<unknown>)
    const asObject = (entry ?? {}) as { event?: unknown }
    return (parts[0] === 'event' && parts[1] === name) || asObject.event === name
  })
}

async function loadFresh() {
  vi.resetModules()
  const [react, testingLibrary, analytics, banner] = await Promise.all([
    import('react'),
    import('@testing-library/react'),
    import('@/lib/analytics'),
    import('@/components/consent-banner'),
  ])
  return {
    getConsent: analytics.getConsent,
    track: analytics.track,
    fireEvent: testingLibrary.fireEvent,
    mountBanner: () => testingLibrary.render(react.createElement(banner.ConsentBanner)),
  }
}

describe('동의 전후의 GA4 로딩', () => {
  const originalId = process.env.GA4_MEASUREMENT_ID
  const unmounts: Array<() => void> = []

  beforeEach(() => {
    process.env.GA4_MEASUREMENT_ID = GA_ID
    localStorage.clear()
    document.head.querySelectorAll('script').forEach((script) => script.remove())
    delete gtagWindow.dataLayer
  })

  afterEach(() => {
    unmounts.splice(0).forEach((unmount) => unmount())
    if (originalId === undefined) delete process.env.GA4_MEASUREMENT_ID
    else process.env.GA4_MEASUREMENT_ID = originalId
  })

  it('TC-market-settlement-check-052 동의 전에는 GA4 스크립트를 넣지 않고 거절하면 그 뒤 이벤트에도 넣지 않는다', async () => {
    const { getConsent, track, fireEvent, mountBanner } = await loadFresh()

    expect(getConsent()).toBe('unset')
    track({ name: 'pricing_view', params: {} })
    unmounts.push(mountBanner().unmount)
    expect(consentButton('accept')).not.toBeNull()
    const reject = consentButton('reject')
    expect(reject).not.toBeNull()

    fireEvent.click(reject as HTMLElement)

    expect(localStorage.getItem(CONSENT_KEY)).toBe('denied')
    expect(consentButton('accept')).toBeNull()
    expect(consentButton('reject')).toBeNull()
    expect(gtmScripts()).toHaveLength(0)
    track({ name: 'pricing_view', params: {} })
    expect(gtmScripts()).toHaveLength(0)
  })

  it('TC-market-settlement-check-052 새 문서에서 수락하면 GA4 스크립트가 하나 생기고 동의 전 이벤트는 대기열에 없다', async () => {
    const { getConsent, track, fireEvent, mountBanner } = await loadFresh()

    expect(getConsent()).toBe('unset')
    track({ name: 'pricing_view', params: {} })
    unmounts.push(mountBanner().unmount)
    expect(consentButton('reject')).not.toBeNull()
    const accept = consentButton('accept')
    expect(accept).not.toBeNull()

    fireEvent.click(accept as HTMLElement)

    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(gtmScripts()).toHaveLength(1)
    expect(queuedEvent('pricing_view')).toBe(false)
  })

  it('TC-market-settlement-check-052 측정 ID 가 빈 문자열이면 수락해도 GA4 스크립트가 생기지 않는다', async () => {
    process.env.GA4_MEASUREMENT_ID = ''
    const { getConsent, fireEvent, mountBanner } = await loadFresh()

    expect(getConsent()).toBe('unset')
    unmounts.push(mountBanner().unmount)
    const accept = consentButton('accept')
    expect(accept).not.toBeNull()

    fireEvent.click(accept as HTMLElement)

    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(gtmScripts()).toHaveLength(0)
  })
})
