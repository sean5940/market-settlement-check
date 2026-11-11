// 가격 안내 면(UX-03). 라우터만 대역으로 바꾸고 화면을 그린다.
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PricingPage from '@/app/pricing/page'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))

function keyed(container: HTMLElement, name: string): HTMLElement {
  const found = container.querySelector<HTMLElement>(`[data-ux-key="ux.market_settlement_check.03.${name}"]`)
  expect(found, `${name} 요소`).not.toBeNull()
  return found as HTMLElement
}

describe('가격 안내 면', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('「결과로 돌아가기」를 누르면 앞 화면으로 한 번 돌아간다', () => {
    const { container } = render(<PricingPage />)

    fireEvent.click(keyed(container, 'back_to_result'))

    expect(router.back).toHaveBeenCalledTimes(1)
    expect(router.push).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('제목·기능·요금·출시 전 문장이 화면 명세 글자 그대로 보인다', () => {
    const { container } = render(<PricingPage />)

    expect(keyed(container, 'back_to_result')).toHaveTextContent(/^결과로 돌아가기$/)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^여러 마켓 한 번에, 지난달과 비교$/)
    screen.getByText('매달 정산을 맞춰 보는 셀러를 위한 유료 기능입니다.')
    screen.getByText('여러 마켓 한 번에')
    screen.getByText('스마트스토어와 쿠팡 파일을 함께 올려 한 번에 맞춥니다.')
    screen.getByText('지난달과 비교')
    screen.getByText('지난달 결과와 견줘 새로 생긴 차이와 풀린 차이를 나눠 봅니다.')
    expect(keyed(container, 'price')).toHaveTextContent(/^월 9,900원$/)
    expect(keyed(container, 'prelaunch_note')).toHaveTextContent(
      /^유료 기능은 아직 출시 전이라 결제를 받지 않습니다\. 사전 등록하면 출시 소식을 이메일로 먼저 알려 드립니다\.$/,
    )
  })
})
