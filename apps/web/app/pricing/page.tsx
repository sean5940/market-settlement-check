'use client'

import { useEffect, useRef, type JSX } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { track } from '@/lib/analytics'
import { UX3 } from './_pricing/keys'
import { PreregisterForm } from './_pricing/preregister-form'

const FEATURES = [
  { name: '여러 마켓 한 번에', description: '스마트스토어와 쿠팡 파일을 함께 올려 한 번에 맞춥니다.' },
  { name: '지난달과 비교', description: '지난달 결과와 견줘 새로 생긴 차이와 풀린 차이를 나눠 봅니다.' },
]

export default function PricingPage(): JSX.Element {
  const router = useRouter()
  // 화면이 열릴 때마다 한 번 보낸다. 개발 모드가 effect 를 두 번 돌려도 한 번만 나가게 ref 로 막는다.
  const viewed = useRef(false)
  useEffect(() => {
    if (viewed.current) return
    viewed.current = true
    track({ name: 'pricing_view', params: {} })
  }, [])

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-4 pb-16">
      {/* 앞 화면이 결과 화면이라 기록을 하나 되돌린다(판정 요약 1번). */}
      <Button
        variant="ghost"
        data-ux-key={UX3.back_to_result}
        className="-ml-2 self-start px-2"
        onClick={() => router.back()}
      >
        결과로 돌아가기
      </Button>
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold">여러 마켓 한 번에, 지난달과 비교</h1>
        <p className="text-muted-foreground">매달 정산을 맞춰 보는 셀러를 위한 유료 기능입니다.</p>
      </div>
      <dl className="flex flex-col gap-4">
        {FEATURES.map((feature) => (
          <div key={feature.name} className="flex flex-col gap-1">
            <dt className="font-semibold">{feature.name}</dt>
            <dd className="text-muted-foreground">{feature.description}</dd>
          </div>
        ))}
      </dl>
      <section className="flex flex-col gap-2 rounded-lg bg-surface p-4">
        <p data-ux-key={UX3.price} className="text-xl font-semibold">
          월 9,900원
        </p>
        <p data-ux-key={UX3.prelaunch_note} className="text-sm text-muted-foreground">
          유료 기능은 아직 출시 전이라 결제를 받지 않습니다. 사전 등록하면 출시 소식을 이메일로 먼저 알려 드립니다.
        </p>
      </section>
      <PreregisterForm />
    </main>
  )
}
