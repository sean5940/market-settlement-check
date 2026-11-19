import { useEffect, type RefObject } from 'react'
import type { ConsentView } from './use-consent'

export const BOTTOM_FIXED_ATTR = 'data-bottom-fixed' as const

export type BottomFixedKind = 'consent' | 'action-bar'

export const BOTTOM_FIXED_HEIGHT_VAR = '--bottom-fixed-h' as const

// 동의를 고른 뒤(granted·denied)에만 행동 바가 아래에 고정된다. pending·unset 에는 동의 띠가 그 자리를 쓴다.
export function isActionBarFixed(state: ConsentView): boolean {
  return state === 'granted' || state === 'denied'
}

// 고정된 요소의 높이(올림한 정수 px)를 <html> 변수에 쓴다. active 가 풀리거나 요소가 사라지면 0px 로 되돌린다.
// active 가 아닌 인스턴스는 변수를 건드리지 않아 다른 고정 요소가 쓴 값을 덮지 않는다.
export function useBottomFixedHeight(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useEffect(() => {
    const element = ref.current
    if (!active || element === null) return
    const root = document.documentElement
    const apply = (): void => {
      root.style.setProperty(BOTTOM_FIXED_HEIGHT_VAR, `${Math.ceil(element.getBoundingClientRect().height)}px`)
    }
    apply()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(apply)
    observer?.observe(element)
    return () => {
      observer?.disconnect()
      root.style.setProperty(BOTTOM_FIXED_HEIGHT_VAR, '0px')
    }
  }, [ref, active])
}
