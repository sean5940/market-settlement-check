// 가격 안내·사전 등록 지표와 이벤트 전체의 비식별 확인(TC 036·050·051). track 과 submitPreregistration 만 대역이다.
import { act, fireEvent } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  fmixFiles,
  must,
  notifyIntersection,
  reachResult,
  renderApp,
  resetHarness,
  settle,
  submitMock,
  tracked,
  trackMock,
  type App,
} from './harness'

vi.mock('@/lib/analytics', () => import('./harness').then((h) => h.analyticsMockFactory()))
vi.mock('@/lib/preregister', () => import('./harness').then((h) => h.preregisterMockFactory()))
vi.mock('@/lib/reconcile/client', () => import('./harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('./harness').then((h) => h.navigationMockFactory()))

const SELLER_EMAIL = 'seller@example.com'

const typeEmail = (app: App, email: string): void => {
  fireEvent.change(must(app.container, '03.email_input'), { target: { value: email } })
}

const checkConsent = (app: App): void => {
  fireEvent.click(must(app.container, '03.consent_check'))
}

const submit = async (app: App): Promise<void> => {
  fireEvent.click(must(app.container, '03.preregister_submit'))
  await settle()
}

describe('이벤트 매개변수 전체', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-market-settlement-check-036 이벤트 매개변수 전체에 파일·거래·이메일 값이 없다', async () => {
    const app = await renderApp('upload')
    await reachResult(app, fmixFiles())
    app.show('result')
    await settle()
    act(() => notifyIntersection(must(app.container, '02.upsell'), 0.6))
    app.hide()
    app.show('pricing')
    await settle()
    typeEmail(app, SELLER_EMAIL)
    checkConsent(app)
    await submit(app)

    const names = trackMock.mock.calls.map((call) => call[0].name)
    const countOf = (name: string): number => names.filter((n) => n === name).length
    expect({
      file_upload: countOf('file_upload'),
      reconcile_complete: countOf('reconcile_complete'),
      upsell_impression: countOf('upsell_impression'),
      pricing_view: countOf('pricing_view'),
      preregister_submit: countOf('preregister_submit'),
    }).toEqual({ file_upload: 2, reconcile_complete: 1, upsell_impression: 1, pricing_view: 1, preregister_submit: 1 })

    const allParams = trackMock.mock.calls.map((call) => call[0].params)
    const joined = allParams.map((params) => JSON.stringify(params)).join('')
    const pad = (n: number): string => String(n).padStart(2, '0')
    const forbidden = [
      ...Array.from({ length: 10 }, (_, i) => `73000000${pad(i + 1)}`),
      ...Array.from({ length: 10 }, (_, i) => `91000000000000${pad(i + 1)}`),
      '30000',
      '15000',
      '41000',
      '18000',
      '17500',
      '20000',
      '12000',
      '9000',
      '7000',
      '5000',
      '8000',
      'fmix-order.xlsx',
      'fmix-settle.csv',
      SELLER_EMAIL,
      '@',
    ]
    expect(forbidden.filter((value) => joined.includes(value))).toEqual([])

    const allowedKeys = [
      'file_kind',
      'market',
      'parse_ok',
      'order_rows_bucket',
      'settle_rows_bucket',
      'diff_count_bucket',
    ]
    const usedKeys = allParams.flatMap((params) => Object.keys(params))
    expect(usedKeys.filter((key) => !allowedKeys.includes(key))).toEqual([])
  })
})

describe('가격 안내 지표', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-market-settlement-check-050 pricing_view 가 가격 안내가 열릴 때마다 한 번 나간다', async () => {
    const app = await renderApp('pricing')
    await settle()
    app.hide()
    app.show('pricing')
    await settle()

    expect(tracked('pricing_view')).toEqual([
      { name: 'pricing_view', params: {} },
      { name: 'pricing_view', params: {} },
    ])
  })

  it('TC-market-settlement-check-051 preregister_submit 이 저장 성공 때만 한 번 나간다', async () => {
    const app = await renderApp('pricing')
    await settle()

    // (가) 이메일 꼴이 틀리면 저장도 지표도 없다.
    typeEmail(app, 'abc')
    checkConsent(app)
    await submit(app)
    must(app.container, '03.email_error')
    expect(submitMock).not.toHaveBeenCalled()
    expect(tracked('preregister_submit')).toHaveLength(0)

    // (나) 저장이 네트워크 오류로 실패하면 실패 문구만 보이고 지표는 없다.
    submitMock.mockClear()
    trackMock.mockClear()
    submitMock.mockResolvedValueOnce({ ok: false, error: 'network' })
    typeEmail(app, SELLER_EMAIL)
    await submit(app)
    must(app.container, '03.save_error')
    expect(submitMock).toHaveBeenCalledTimes(1)
    expect(tracked('preregister_submit')).toHaveLength(0)

    // (다) 다시 시도해 저장되면 완료 문구가 보이고 지표가 한 번 나간다.
    submitMock.mockClear()
    trackMock.mockClear()
    fireEvent.click(must(app.container, '03.retry'))
    await settle()
    expect(submitMock).toHaveBeenCalledWith(SELLER_EMAIL)
    must(app.container, '03.done_message')
    expect(tracked('preregister_submit')).toEqual([{ name: 'preregister_submit', params: {} }])
  })
})
