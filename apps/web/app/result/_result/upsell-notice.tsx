import Link from 'next/link'
import type { JSX } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { UX2 } from './keys'

export function UpsellNotice(): JSX.Element {
  return (
    <section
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
