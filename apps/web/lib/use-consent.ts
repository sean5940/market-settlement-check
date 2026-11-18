// 스텁이다. 본체는 구현 task 가 채운다.
import type { ConsentState } from './analytics'

export type ConsentView = ConsentState | 'pending'

export function useConsentState(): ConsentView {
  return 'pending'
}
