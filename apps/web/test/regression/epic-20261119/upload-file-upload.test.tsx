// 회귀 보존(TC-epic-20261119-009). 첫 화면에서 파일을 받으면 file_upload 지표가 그대로 나가는지 본다.
// track 만 대역이고 파일 읽기와 구간 계산은 앞 에픽의 실제 코드다.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fmixOrderXlsx } from '../../acceptance/fixtures/build-fixtures'
import { makeFile, must, renderApp, resetHarness, trackMock } from '../../acceptance/harness'

vi.mock('@/lib/analytics', () => import('../../acceptance/harness').then((h) => h.analyticsMockFactory()))
vi.mock('@/lib/reconcile/client', () => import('../../acceptance/harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('../../acceptance/harness').then((h) => h.navigationMockFactory()))

describe('첫 화면의 file_upload 지표', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('TC-epic-20261119-009 첫 화면에서 파일을 받으면 file_upload 가 파일마다 한 번 나간다', async () => {
    const app = await renderApp('upload')
    expect(trackMock).not.toHaveBeenCalled()

    await app.add([makeFile('fmix-order.xlsx', fmixOrderXlsx())])

    expect(must(app.container, '01.file_list').textContent).toContain('fmix-order.xlsx')
    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenCalledWith({
      name: 'file_upload',
      params: { file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' },
    })
  })
})
