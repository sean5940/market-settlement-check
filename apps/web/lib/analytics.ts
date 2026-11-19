import type { FileKind, Market } from './reconcile/types'

export type RowsBucket = '0-99' | '100-499' | '500+'
export type DiffBucket = '0' | '1-4' | '5+'

export function rowsBucket(rows: number): RowsBucket {
  if (rows < 100) return '0-99'
  if (rows < 500) return '100-499'
  return '500+'
}

export function diffBucket(diffCount: number): DiffBucket {
  if (diffCount < 1) return '0'
  if (diffCount < 5) return '1-4'
  return '5+'
}

export type AnalyticsEvent =
  | {
      name: 'file_upload'
      params: {
        file_kind: FileKind | 'unknown'
        market: Market | 'unknown'
        parse_ok: boolean
        order_rows_bucket?: RowsBucket
        settle_rows_bucket?: RowsBucket
      }
    }
  | {
      name: 'reconcile_complete'
      params: {
        market: Market
        order_rows_bucket: RowsBucket
        settle_rows_bucket: RowsBucket
        diff_count_bucket: DiffBucket
      }
    }
  | { name: 'upsell_impression'; params: { market: Market } }
  | { name: 'pricing_view'; params: Record<string, never> }
  | { name: 'preregister_submit'; params: Record<string, never> }

export const CONSENT_STORAGE_KEY = 'msc-consent' as const

export type ConsentState = 'granted' | 'denied' | 'unset'

type GtagWindow = Window & { dataLayer?: unknown[] }

// localStorage 를 못 쓰는 브라우저(저장 차단 등)에서는 이 변수가 선택을 대신 기억한다.
let memoryConsent: ConsentState = 'unset'

const consentListeners = new Set<(state: ConsentState) => void>()

export function getConsent(): ConsentState {
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY)
    return stored === 'granted' || stored === 'denied' ? stored : 'unset'
  } catch {
    return memoryConsent
  }
}

// gtag.js 는 dataLayer 에 배열이 아니라 arguments 객체가 들어와야 명령으로 읽는다.
function gtag(...args: unknown[]): void {
  const gtagWindow = window as GtagWindow
  gtagWindow.dataLayer = gtagWindow.dataLayer ?? []
  // eslint-disable-next-line prefer-rest-params
  gtagWindow.dataLayer.push(arguments)
}

// 측정 ID 는 빌드 환경 변수로만 받는다. 아래 조건이 빌드 때 상수로 바뀌어,
// ID 가 비어 있는 빌드에서는 블록이 통째로 빠지고 스크립트 주소도 번들에 남지 않는다.
function loadGtag(): void {
  if (process.env.GA4_MEASUREMENT_ID) {
    if (document.querySelector('script[data-msc-gtag]')) return
    gtag('js', new Date())
    gtag('config', process.env.GA4_MEASUREMENT_ID)
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${process.env.GA4_MEASUREMENT_ID}`
    script.setAttribute('data-msc-gtag', '')
    document.head.appendChild(script)
  }
}

export function setConsent(state: 'granted' | 'denied'): void {
  memoryConsent = state
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, state)
  } catch {
    // 저장하지 못해도 memoryConsent 가 이번 방문 동안 선택을 기억한다.
  }
  if (state === 'granted') loadGtag()
  // 구독자는 저장과 gtag.js 삽입이 끝난 뒤 새 값을 받는다.
  for (const listener of [...consentListeners]) listener(state)
}

// setConsent 뒤에 불린다. 돌려주는 함수로 구독을 끊는다.
export function subscribeConsent(listener: (state: ConsentState) => void): () => void {
  consentListeners.add(listener)
  return () => {
    consentListeners.delete(listener)
  }
}

export function track(event: AnalyticsEvent): void {
  if (!process.env.GA4_MEASUREMENT_ID) return
  if (getConsent() !== 'granted') return
  gtag('event', event.name, event.params)
}
