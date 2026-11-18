// 스텁이다. 본체는 구현 task 가 채운다.
import type { RefObject } from 'react'
import type { ConsentView } from './use-consent'

export const BOTTOM_FIXED_ATTR = 'data-bottom-fixed' as const

export type BottomFixedKind = 'consent' | 'action-bar'

export const BOTTOM_FIXED_HEIGHT_VAR = '--bottom-fixed-h' as const

export function isActionBarFixed(state: ConsentView): boolean {
  return false
}

export function useBottomFixedHeight(ref: RefObject<HTMLElement | null>, active: boolean): void {}
