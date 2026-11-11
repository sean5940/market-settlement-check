// 지표 본체. 건수 구간 경계, 측정 ID·동의 조합별 track, 동의 저장과 gtag.js 주입, 매개변수 타입.
// 모듈을 시험마다 새로 불러 동의 상태와 메모리 대체 저장값을 문서 로딩 직후로 되돌린다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Analytics = typeof import('../analytics')

// 측정 ID 모양 문자열을 소스에 그대로 적지 않으려고 조립한다(measurement-id.test.ts 가 소스 전체를 훑는다).
const MEASUREMENT_ID = ['G', 'TEST000000'].join('-')

const gtagWindow = window as Window & { dataLayer?: unknown[] }

async function loadFresh(): Promise<Analytics> {
  vi.resetModules()
  return import('../analytics')
}

// dataLayer 항목은 arguments 객체라 배열로 바꿔 비교한다.
const queued = (): unknown[][] => (gtagWindow.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>))

const queuedEvents = (): unknown[][] => queued().filter((parts) => parts[0] === 'event')

const gtmScripts = (): NodeListOf<Element> => document.querySelectorAll('script[src*="googletagmanager"]')

describe('건수 구간', () => {
  it('행 수 99·100·499·500 은 구간이 0-99·100-499·100-499·500+ 로 바뀐다', async () => {
    const { rowsBucket } = await loadFresh()

    expect([99, 100, 499, 500].map((rows) => rowsBucket(rows))).toEqual(['0-99', '100-499', '100-499', '500+'])
  })

  it('차이 건수 0·1·4·5 는 구간이 0·1-4·1-4·5+ 로 바뀐다', async () => {
    const { diffBucket } = await loadFresh()

    expect([0, 1, 4, 5].map((count) => diffBucket(count))).toEqual(['0', '1-4', '1-4', '5+'])
  })
})

describe('track', () => {
  beforeEach(() => {
    vi.stubEnv('GA4_MEASUREMENT_ID', MEASUREMENT_ID)
    localStorage.clear()
    document.head.querySelectorAll('script').forEach((script) => script.remove())
    delete gtagWindow.dataLayer
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('동의하고 측정 ID 가 있으면 이벤트 이름과 매개변수가 gtag 대기열에 들어간다', async () => {
    const { setConsent, track } = await loadFresh()
    setConsent('granted')

    track({ name: 'upsell_impression', params: { market: 'coupang' } })

    expect(queuedEvents()).toEqual([['event', 'upsell_impression', { market: 'coupang' }]])
  })

  it('측정 ID 가 비어 있으면 동의해도 대기열에 이벤트가 들어가지 않는다', async () => {
    vi.stubEnv('GA4_MEASUREMENT_ID', '')
    const { setConsent, track } = await loadFresh()
    setConsent('granted')

    track({ name: 'pricing_view', params: {} })

    expect(queued()).toEqual([])
  })

  it('동의 선택 전의 이벤트는 버려지고 나중에 동의해도 대기열에 없다', async () => {
    const { setConsent, track } = await loadFresh()

    track({ name: 'pricing_view', params: {} })
    setConsent('granted')

    expect(queuedEvents()).toEqual([])
  })

  it('거절하면 이벤트가 버려지고 스크립트도 들어가지 않는다', async () => {
    const { setConsent, track } = await loadFresh()
    setConsent('denied')

    track({ name: 'pricing_view', params: {} })

    expect(queued()).toEqual([])
    expect(gtmScripts()).toHaveLength(0)
  })
})

describe('동의 저장과 gtag.js 주입', () => {
  beforeEach(() => {
    vi.stubEnv('GA4_MEASUREMENT_ID', MEASUREMENT_ID)
    localStorage.clear()
    document.head.querySelectorAll('script').forEach((script) => script.remove())
    delete gtagWindow.dataLayer
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('수락을 두 번 저장해도 gtag.js 스크립트는 하나이고 config 명령도 한 번이다', async () => {
    const { setConsent } = await loadFresh()

    setConsent('granted')
    setConsent('granted')

    expect(gtmScripts()).toHaveLength(1)
    expect(queued().filter((parts) => parts[0] === 'config')).toEqual([['config', MEASUREMENT_ID]])
  })

  it('거절을 저장하면 스크립트가 없고 getConsent 가 denied 를 돌려준다', async () => {
    const { getConsent, setConsent } = await loadFresh()

    setConsent('denied')

    expect(getConsent()).toBe('denied')
    expect(gtmScripts()).toHaveLength(0)
  })

  it('저장값이 granted 도 denied 도 아니면 getConsent 는 unset 이다', async () => {
    const { getConsent } = await loadFresh()
    localStorage.setItem('msc-consent', 'maybe')

    expect(getConsent()).toBe('unset')
  })

  it('localStorage 를 쓸 수 없으면 이번 방문 동안 선택을 메모리에 기억한다', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('저장 차단')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('저장 차단')
    })
    const { getConsent, setConsent } = await loadFresh()

    setConsent('granted')

    expect(getConsent()).toBe('granted')
    expect(gtmScripts()).toHaveLength(1)
  })
})

describe('이벤트 매개변수 타입', () => {
  it('파일 이름·이메일·금액 키와 빈 매개변수 이벤트의 여분 키를 tsc 가 막는다', async () => {
    const { track } = await loadFresh()

    // 아래 호출은 실행하지 않는다. tsc --noEmit 이 @ts-expect-error 줄마다 오류가 나는지 검사한다.
    const rejectedByTypes = (): void => {
      // @ts-expect-error file_upload 는 파일 이름을 싣는 키가 없다
      track({ name: 'file_upload', params: { file_kind: 'order', market: 'coupang', parse_ok: true, file_name: 'a.xlsx' } })
      // @ts-expect-error reconcile_complete 는 이메일을 싣는 키가 없다
      track({ name: 'reconcile_complete', params: { market: 'coupang', order_rows_bucket: '0-99', settle_rows_bucket: '0-99', diff_count_bucket: '0', email: 'a@b.co' } })
      // @ts-expect-error upsell_impression 은 금액을 싣는 키가 없다
      track({ name: 'upsell_impression', params: { market: 'coupang', amount: 1000 } })
      // @ts-expect-error pricing_view 의 매개변수는 비어 있어야 한다
      track({ name: 'pricing_view', params: { amount: 1000 } })
    }

    expect(rejectedByTypes).toBeTypeOf('function')
  })
})
