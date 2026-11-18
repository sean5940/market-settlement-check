// 회귀 보존(TC-epic-20261119-010). 동의 띠에서 수락하면 gtag 설정이 한 번 불려 page_view 가 나갈 수 있는지 본다.
// 실제 lib/analytics 와 ConsentBanner 를 쓰고 대역은 없다. 시험마다 모듈을 새로 불러 동의 상태를 문서 로딩 직후로 되돌린다.
// react·RTL·대상 모듈을 같은 시점에 함께 불러야 React 복제본이 섞이지 않는다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const GA_ID = 'G-TESTEPIC01'
const CONSENT_KEY = 'msc-consent'

const gtagWindow = window as Window & { dataLayer?: unknown[] }

const gtmScripts = (): NodeListOf<Element> => document.querySelectorAll('script[src*="googletagmanager"]')

const consentButtons = (which: 'accept' | 'reject'): NodeListOf<HTMLElement> =>
  document.querySelectorAll<HTMLElement>(`[data-sdlc-consent=${which}]`)

// gtag 는 arguments 객체를 대기열에 쌓으므로 배열로 풀어 읽는다. 첫 두 값이 config 와 측정 ID 인 항목만 고른다.
const configEntries = (): unknown[][] =>
  (gtagWindow.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((parts) => parts[0] === 'config' && parts[1] === GA_ID)

const anyConfigEntry = (): boolean =>
  (gtagWindow.dataLayer ?? []).some((entry) => Array.from(entry as ArrayLike<unknown>)[0] === 'config')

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
    fireEvent: testingLibrary.fireEvent,
    mountBanner: () => testingLibrary.render(react.createElement(banner.ConsentBanner)),
  }
}

describe('동의 띠 수락 뒤의 gtag 설정', () => {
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

  it('TC-epic-20261119-010 동의 띠에서 수락하면 gtag 설정이 한 번 불려 page_view 가 나갈 수 있다', async () => {
    const { getConsent, fireEvent, mountBanner } = await loadFresh()
    unmounts.push(mountBanner().unmount)

    expect(consentButtons('accept')).toHaveLength(1)
    expect(consentButtons('reject')).toHaveLength(1)
    expect(gtmScripts()).toHaveLength(0)
    expect(anyConfigEntry()).toBe(false)

    fireEvent.click(consentButtons('accept')[0] as HTMLElement)

    expect(getConsent()).toBe('granted')
    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(gtmScripts()).toHaveLength(1)
    const entries = configEntries()
    expect(entries).toHaveLength(1)
    const settings = (entries[0] as unknown[])[2] ?? {}
    expect(settings).not.toHaveProperty('send_page_view', false)
    expect(document.querySelector('[data-sdlc-consent=accept]')).toBeNull()
    expect(document.querySelector('[data-sdlc-consent=reject]')).toBeNull()
  })
})
