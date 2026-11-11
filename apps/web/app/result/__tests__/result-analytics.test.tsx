// 결과 화면의 지표 이벤트(reconcile_complete·upsell_impression). track 만 대역으로 바꾼다.
import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { track } from '@/lib/analytics'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import { fmixInput } from '@/test/acceptance/helpers'
import { must } from '@/test/acceptance/harness'
import { notifyIntersection } from '@/vitest.setup'

vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  track: vi.fn(),
}))

function renderView(result: ReconcileResult) {
  return render(
    <ReconcileSessionProvider>
      <ResultView result={result} onNewReconcile={vi.fn()} />
    </ReconcileSessionProvider>,
  )
}

const sentNames = (): string[] => vi.mocked(track).mock.calls.map((call) => call[0].name)
const countOf = (name: string): number => sentNames().filter((sent) => sent === name).length

const notify = (target: Element, ratio: number): void => {
  act(() => notifyIntersection(target, ratio))
}

beforeEach(() => {
  vi.mocked(track).mockReset()
})

describe('reconcile_complete', () => {
  it('같은 결과를 다시 그려도 한 번만 나가고 새 결과에서는 다시 나간다', () => {
    const result = reconcile(fmixInput())

    renderView(result).unmount()
    renderView(result).unmount()
    expect(countOf('reconcile_complete')).toBe(1)
    expect(vi.mocked(track).mock.calls[0][0]).toMatchObject({
      name: 'reconcile_complete',
      params: { market: 'smartstore', diff_count_bucket: '1-4' },
    })

    renderView(reconcile(fmixInput()))
    expect(countOf('reconcile_complete')).toBe(2)
  })
})

describe('upsell_impression', () => {
  it('안내가 절반 미만으로 보이면 나가지 않고 절반에 닿으면 한 번 나간다', () => {
    const result = reconcile(fmixInput())
    const { container } = renderView(result)
    const upsell = must(container, '02.upsell')

    notify(upsell, 0.49)
    expect(countOf('upsell_impression')).toBe(0)

    notify(upsell, 0.5)
    notify(upsell, 1)
    expect(countOf('upsell_impression')).toBe(1)
    expect(vi.mocked(track)).toHaveBeenCalledWith({ name: 'upsell_impression', params: { market: 'smartstore' } })
  })

  it('같은 결과 화면에 돌아오면 다시 나가지 않는다', () => {
    const result = reconcile(fmixInput())
    const first = renderView(result)
    notify(must(first.container, '02.upsell'), 0.8)
    first.unmount()

    const second = renderView(result)
    notify(must(second.container, '02.upsell'), 0.8)

    expect(countOf('upsell_impression')).toBe(1)
  })
})
