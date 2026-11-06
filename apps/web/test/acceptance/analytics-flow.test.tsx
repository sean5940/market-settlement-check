// 파일 올리기·대조·유료 안내 노출 지표(TC 035·047·048·049). track 만 대역이고 구간 계산은 실제 함수다.
import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { diffBucket, rowsBucket } from '@/lib/analytics'
import {
  emptyCsvFile,
  fcpFiles,
  fmixFiles,
  fnodiffFiles,
  must,
  notifyIntersection,
  pdfFile,
  reachResult,
  renderApp,
  resetHarness,
  settle,
  tracked,
  unknownCsvFile,
} from './harness'

vi.mock('@/lib/analytics', () => import('./harness').then((h) => h.analyticsMockFactory()))
vi.mock('@/lib/reconcile/client', () => import('./harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('./harness').then((h) => h.navigationMockFactory()))

const notify = (target: Element, ratio: number): void => {
  act(() => notifyIntersection(target, ratio))
}

describe('reconcile_complete 매개변수', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-market-settlement-check-035 차이 없는 스마트스토어 결과는 차이 건수 구간 0 으로 한 번 나간다', async () => {
    const app = await renderApp('upload')
    await reachResult(app, fnodiffFiles())

    app.show('result')
    await settle()

    expect(tracked('reconcile_complete')).toEqual([
      {
        name: 'reconcile_complete',
        params: { market: 'smartstore', diff_count_bucket: '0', order_rows_bucket: '0-99', settle_rows_bucket: '0-99' },
      },
    ])
  })

  it('TC-market-settlement-check-035 쿠팡 결과는 마켓 coupang 과 차이 건수 구간 1-4 로 한 번 나간다', async () => {
    const app = await renderApp('upload')
    await reachResult(app, fcpFiles())

    app.show('result')
    await settle()

    const calls = tracked('reconcile_complete')
    expect(calls).toHaveLength(1)
    expect(calls[0]?.params).toMatchObject({ market: 'coupang', diff_count_bucket: '1-4' })
  })

  it('TC-market-settlement-check-035 차이 건수와 행 수는 경계에서 구간이 바뀐다', () => {
    expect([0, 1, 4, 5].map((n) => diffBucket(n))).toEqual(['0', '1-4', '1-4', '5+'])
    expect([99, 100, 499, 500].map((n) => rowsBucket(n))).toEqual(['0-99', '100-499', '100-499', '500+'])
  })
})

describe('file_upload', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-market-settlement-check-047 file_upload 가 받은 파일의 인식이 끝날 때마다 한 번 나간다', async () => {
    const app = await renderApp('upload')
    const [order, settlement] = fmixFiles()
    for (const file of [order, settlement, emptyCsvFile(), unknownCsvFile(), pdfFile()]) {
      await app.add([file])
    }

    const params = tracked('file_upload').map((event) => event.params)
    expect(params).toHaveLength(4)
    expect(params[0]).toEqual({ file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' })
    expect(params[1]).toEqual({
      file_kind: 'settlement',
      market: 'smartstore',
      parse_ok: true,
      settle_rows_bucket: '0-99',
    })
    expect(params[2]).toMatchObject({ parse_ok: false })
    expect(params[2]).not.toHaveProperty('order_rows_bucket')
    expect(params[2]).not.toHaveProperty('settle_rows_bucket')
    expect(params[3]).toMatchObject({ file_kind: 'unknown', market: 'unknown', parse_ok: true })
  })
})

describe('결과 화면 지표', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-market-settlement-check-048 reconcile_complete 가 대조 결과 하나마다 한 번만 나간다', async () => {
    const app = await renderApp('upload')
    await reachResult(app, fmixFiles())

    app.show('result')
    await settle()
    expect(tracked('reconcile_complete')).toHaveLength(1)
    expect(tracked('reconcile_complete')[0]?.params).toMatchObject({
      market: 'smartstore',
      diff_count_bucket: '1-4',
    })

    app.hide()
    app.show('result')
    await settle()
    expect(tracked('reconcile_complete')).toHaveLength(1)

    app.hide()
    act(() => app.session().reset())
    await reachResult(app, fmixFiles())
    app.show('result')
    await settle()
    expect(tracked('reconcile_complete')).toHaveLength(2)
  })

  it('TC-market-settlement-check-049 upsell_impression 이 안내의 절반 이상이 처음 보일 때 결과마다 한 번 나간다', async () => {
    const app = await renderApp('upload')
    await reachResult(app, fmixFiles())
    app.show('result')
    await settle()
    const upsell = must(app.container, '02.upsell')

    notify(upsell, 0.3)
    expect(tracked('upsell_impression')).toHaveLength(0)

    notify(upsell, 0.6)
    expect(tracked('upsell_impression')).toEqual([{ name: 'upsell_impression', params: { market: 'smartstore' } }])

    notify(upsell, 0)
    notify(upsell, 0.8)
    expect(tracked('upsell_impression')).toHaveLength(1)

    app.hide()
    app.show('result')
    await settle()
    notify(must(app.container, '02.upsell'), 0.8)
    expect(tracked('upsell_impression')).toHaveLength(1)
  })
})
