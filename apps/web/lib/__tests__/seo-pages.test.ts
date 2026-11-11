// 세 화면이 내보내는 메타가 자기 경로와 색인 여부를 제대로 가리키는지 확인한다.
import { describe, expect, it } from 'vitest'
import { metadata as homeMetadata } from '@/app/page'
import { metadata as pricingMetadata } from '@/app/pricing/layout'
import { metadata as resultMetadata } from '@/app/result/layout'
import { HOME_TITLE, PRICING_TITLE, RESULT_TITLE } from '@/lib/seo'

describe('화면별 메타', () => {
  it('첫 화면은 자기 제목을 쓰고 canonical 과 og:url 이 루트 경로다', () => {
    expect(homeMetadata.title).toBe(HOME_TITLE)
    expect(homeMetadata.alternates?.canonical).toBe('/')
    expect(homeMetadata.openGraph?.url).toBe('/')
  })

  it('가격 안내는 자기 제목을 쓰고 canonical 과 og:url 이 가격 안내 경로다', () => {
    expect(pricingMetadata.title).toBe(PRICING_TITLE)
    expect(pricingMetadata.alternates?.canonical).toBe('/pricing')
    expect(pricingMetadata.openGraph?.url).toBe('/pricing')
  })

  it('결과 화면은 자기 제목을 쓰고 색인에서 빠진다', () => {
    expect(resultMetadata.title).toBe(RESULT_TITLE)
    expect(resultMetadata.robots).toEqual({ index: false, follow: false })
  })
})
