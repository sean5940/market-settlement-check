'use client'

import Link from 'next/link'
import { useEffect, useRef, type JSX } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { track } from '@/lib/analytics'
import { reportOnce } from '@/lib/analytics-events'
import type { Market } from '@/lib/reconcile/types'
import { UX2 } from './keys'

export function UpsellNotice(props: { market: Market; resultId: string }): JSX.Element {
  const { market, resultId } = props
  const sectionRef = useRef<HTMLElement>(null)

  // 안내 묶음의 절반 이상이 처음 화면에 들어올 때 노출을 센다. 결과 id 마다 한 번이다.
  useEffect(() => {
    const section = sectionRef.current
    if (section === null || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.5)) return
        reportOnce(`upsell_impression:${resultId}`, () => track({ name: 'upsell_impression', params: { market } }))
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [market, resultId])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="upsell-title"
      data-ux-key={UX2.upsell}
      className="flex flex-col items-start gap-3 rounded-lg bg-surface p-4"
    >
      <h2 id="upsell-title" className="font-semibold">
        여러 마켓 한 번에·지난달과 비교
      </h2>
      <p className="text-muted-foreground">
        스마트스토어와 쿠팡을 한 번에 맞추고 지난달 결과와 견줘 새로 생긴 차이만 봅니다.
      </p>
      {/* 기록을 쌓는 이동이라 가격 안내의 「결과로 돌아가기」(router.back())를 누르면 이 화면으로 돌아온다. */}
      <Link href="/pricing" data-ux-key={UX2.upsell_pricing} className={buttonVariants('outline')}>
        가격 보기
      </Link>
    </section>
  )
}
