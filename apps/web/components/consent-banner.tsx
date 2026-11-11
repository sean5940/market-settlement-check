'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import { getConsent, setConsent, type ConsentState } from '@/lib/analytics'

// 배너 높이를 <html> 에 적어 두는 변수. 아래 고정 바와 body 아래 여백이 이 값만큼 비켜 선다.
const HEIGHT_VAR = '--consent-banner-height'

// 저장값은 이 컴포넌트가 직접 바꿀 때만 달라져서 따로 구독하지 않는다.
const subscribe = (): (() => void) => () => {}
const serverSnapshot = (): null => null

// 첫 방문에 화면 아래에 뜨는 분석 쿠키 동의 배너. 고르고 나면 다시 뜨지 않는다.
export function ConsentBanner(): JSX.Element | null {
  // 정적으로 내보낸 HTML 에는 배너가 없고 브라우저에서 저장값을 읽은 뒤에 그린다.
  const stored = useSyncExternalStore<ConsentState | null>(subscribe, getConsent, serverSnapshot)
  const [answered, setAnswered] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)
  const visible = stored === 'unset' && !answered

  // 앞선 방문에서 이미 동의한 사람은 배너 없이 gtag.js 를 다시 넣는다.
  useEffect(() => {
    if (stored === 'granted') setConsent('granted')
  }, [stored])

  useEffect(() => {
    const banner = bannerRef.current
    if (!visible || banner === null) return
    const root = document.documentElement
    const apply = (): void => root.style.setProperty(HEIGHT_VAR, `${banner.offsetHeight}px`)
    apply()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(apply)
    observer?.observe(banner)
    return () => {
      observer?.disconnect()
      root.style.removeProperty(HEIGHT_VAR)
    }
  }, [visible])

  if (!visible) return null

  const answer = (state: 'granted' | 'denied'): void => {
    setConsent(state)
    setAnswered(true)
  }

  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label="분석 쿠키 동의"
      className="fixed inset-x-0 bottom-0 border-t border-border bg-background"
    >
      <div className="mx-auto flex w-full max-w-content flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold">분석 쿠키 사용에 동의하시겠어요?</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            data-sdlc-consent="reject"
            className="flex-1 sm:flex-none"
            onClick={() => answer('denied')}
          >
            거절
          </Button>
          <Button data-sdlc-consent="accept" className="flex-1 sm:flex-none" onClick={() => answer('granted')}>
            동의
          </Button>
        </div>
      </div>
    </div>
  )
}
