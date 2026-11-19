// 회귀 보존(TC-epic-20261119-011). 가격 안내가 열리면 pricing_view, 사전 등록 저장이 성공하면 preregister_submit 이 나가는지 본다.
// track 과 submitPreregistration 만 대역이다.
import { fireEvent } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { must, renderApp, resetHarness, settle, submitMock, trackMock } from '../../acceptance/harness'

vi.mock('@/lib/analytics', () => import('../../acceptance/harness').then((h) => h.analyticsMockFactory()))
vi.mock('@/lib/preregister', () => import('../../acceptance/harness').then((h) => h.preregisterMockFactory()))
vi.mock('@/lib/reconcile/client', () => import('../../acceptance/harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('../../acceptance/harness').then((h) => h.navigationMockFactory()))

const SELLER_EMAIL = 'seller@example.com'

describe('가격 안내의 지표 이벤트', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-epic-20261119-011 가격 안내가 열리면 pricing_view 가, 사전 등록 저장이 성공하면 preregister_submit 이 한 번씩 나간다', async () => {
    const app = await renderApp('pricing')
    await settle()

    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenNthCalledWith(1, { name: 'pricing_view', params: {} })

    fireEvent.change(must(app.container, '03.email_input'), { target: { value: SELLER_EMAIL } })
    fireEvent.click(must(app.container, '03.consent_check'))
    fireEvent.click(must(app.container, '03.preregister_submit'))
    await settle()

    expect(submitMock).toHaveBeenCalledTimes(1)
    expect(submitMock).toHaveBeenCalledWith(SELLER_EMAIL)
    expect(trackMock).toHaveBeenCalledTimes(2)
    expect(trackMock).toHaveBeenNthCalledWith(2, { name: 'preregister_submit', params: {} })
    expect(JSON.stringify(trackMock.mock.calls)).not.toContain(SELLER_EMAIL)
  })
})
