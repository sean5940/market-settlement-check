// 가격 안내 화면의 지표 이벤트(pricing_view·preregister_submit). track 과 저장 함수만 대역으로 바꾼다.
import { StrictMode } from 'react'
import { act, fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PricingPage from '@/app/pricing/page'
import { track } from '@/lib/analytics'
import { submitPreregistration } from '@/lib/preregister'

vi.mock('next/navigation', () => ({ useRouter: () => ({ back: vi.fn() }) }))
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  track: vi.fn(),
}))
vi.mock('@/lib/preregister', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/preregister')>()),
  submitPreregistration: vi.fn(),
}))

const keyed = (container: HTMLElement, name: string): HTMLElement => {
  const found = container.querySelector<HTMLElement>(`[data-ux-key="ux.market_settlement_check.03.${name}"]`)
  expect(found, `${name} 요소`).not.toBeNull()
  return found as HTMLElement
}

const countOf = (name: string): number =>
  vi.mocked(track).mock.calls.filter((call) => call[0].name === name).length

async function fillAndSubmit(container: HTMLElement): Promise<void> {
  fireEvent.change(keyed(container, 'email_input'), { target: { value: 'seller@example.com' } })
  fireEvent.click(keyed(container, 'consent_check'))
  await act(async () => {
    fireEvent.click(keyed(container, 'preregister_submit'))
  })
}

beforeEach(() => {
  vi.mocked(track).mockReset()
  vi.mocked(submitPreregistration).mockReset()
})

describe('pricing_view', () => {
  it('화면을 열 때마다 한 번 나간다', () => {
    render(<PricingPage />).unmount()
    expect(countOf('pricing_view')).toBe(1)

    render(<PricingPage />)
    expect(countOf('pricing_view')).toBe(2)
    expect(vi.mocked(track)).toHaveBeenLastCalledWith({ name: 'pricing_view', params: {} })
  })

  it('개발 모드가 effect 를 두 번 돌려도 한 번만 나간다', () => {
    render(
      <StrictMode>
        <PricingPage />
      </StrictMode>,
    )

    expect(countOf('pricing_view')).toBe(1)
  })
})

describe('preregister_submit', () => {
  it('저장이 실패하면 나가지 않는다', async () => {
    vi.mocked(submitPreregistration).mockResolvedValue({ ok: false, error: 'network' })
    const { container } = render(<PricingPage />)

    await fillAndSubmit(container)

    keyed(container, 'save_error')
    expect(countOf('preregister_submit')).toBe(0)
  })

  it('저장이 성공하면 빈 매개변수로 한 번 나간다', async () => {
    vi.mocked(submitPreregistration).mockResolvedValue({ ok: true })
    const { container } = render(<PricingPage />)

    await fillAndSubmit(container)

    keyed(container, 'done_message')
    expect(countOf('preregister_submit')).toBe(1)
    expect(vi.mocked(track)).toHaveBeenLastCalledWith({ name: 'preregister_submit', params: {} })
  })
})
