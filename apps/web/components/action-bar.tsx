'use client'

import { useRef, type JSX, type ReactNode } from 'react'
import { BOTTOM_FIXED_ATTR, isActionBarFixed, useBottomFixedHeight } from '@/lib/bottom-fixed'
import { useConsentState } from '@/lib/use-consent'
import { cn } from '@/lib/utils'

// 동의를 고른 뒤에만 아래에 고정되고 그 전에는 본문 흐름 끝의 보통 블록이다.
export function ActionBar(props: { children: ReactNode }): JSX.Element {
  const fixed = isActionBarFixed(useConsentState())
  const ref = useRef<HTMLElement>(null)
  useBottomFixedHeight(ref, fixed)

  const fixedAttr = fixed ? { [BOTTOM_FIXED_ATTR]: 'action-bar' } : {}
  return (
    <footer
      ref={ref}
      {...fixedAttr}
      className={cn('border-t border-border bg-background', fixed && 'fixed inset-x-0 bottom-0')}
    >
      {props.children}
    </footer>
  )
}
