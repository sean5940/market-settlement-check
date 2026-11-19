'use client'

import { useEffect, useRef, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import { setConsent } from '@/lib/analytics'
import { BOTTOM_FIXED_ATTR, useBottomFixedHeight } from '@/lib/bottom-fixed'
import { useConsentState } from '@/lib/use-consent'

// 이 에픽의 UX Key(brief.md 의 uxkey 표). 인수 시험이 이 속성으로 띠와 두 버튼을 찾는다.
const UX_CONSENT_BAND = 'ux.epic_20261119.01.consent_band'
const UX_CONSENT_ACCEPT = 'ux.epic_20261119.01.consent_accept'
const UX_CONSENT_REJECT = 'ux.epic_20261119.01.consent_reject'

// 첫 방문에 화면 아래에 뜨는 분석 쿠키 동의 띠. 고르고 나면 다시 뜨지 않는다.
export function ConsentBanner(): JSX.Element | null {
  // 정적으로 내보낸 HTML 에는 띠가 없고 브라우저에서 저장값을 읽은 뒤에 그린다.
  const state = useConsentState()
  const bannerRef = useRef<HTMLDivElement>(null)
  const visible = state === 'unset'
  useBottomFixedHeight(bannerRef, visible)

  // 앞선 방문에서 이미 동의한 사람은 띠 없이 gtag.js 를 다시 넣는다.
  useEffect(() => {
    if (state === 'granted') setConsent('granted')
  }, [state])

  if (!visible) return null

  return (
    <div
      ref={bannerRef}
      {...{ [BOTTOM_FIXED_ATTR]: 'consent' }}
      data-ux-key={UX_CONSENT_BAND}
      role="region"
      aria-label="분석 쿠키 동의"
      className="fixed inset-x-0 bottom-0 border-t border-border bg-surface"
    >
      <div className="mx-auto flex w-full max-w-content flex-col gap-2.5 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm font-semibold">분석 쿠키 사용에 동의하시겠어요?</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            data-ux-key={UX_CONSENT_REJECT}
            data-sdlc-consent="reject"
            className="flex-1 lg:flex-none"
            onClick={() => setConsent('denied')}
          >
            거절
          </Button>
          <Button
            variant="outline"
            data-ux-key={UX_CONSENT_ACCEPT}
            data-sdlc-consent="accept"
            className="flex-1 lg:flex-none"
            onClick={() => setConsent('granted')}
          >
            동의
          </Button>
        </div>
      </div>
    </div>
  )
}
