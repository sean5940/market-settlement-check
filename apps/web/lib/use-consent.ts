import { useSyncExternalStore } from 'react'
import { getConsent, subscribeConsent, type ConsentState } from './analytics'

export type ConsentView = ConsentState | 'pending'

// 정적 HTML 과 hydration 전에는 pending 이고 localStorage 를 읽은 뒤 unset·granted·denied 가 된다.
const subscribe = (onChange: () => void): (() => void) => subscribeConsent(() => onChange())
const serverSnapshot = (): ConsentView => 'pending'

export function useConsentState(): ConsentView {
  return useSyncExternalStore<ConsentView>(subscribe, getConsent, serverSnapshot)
}
