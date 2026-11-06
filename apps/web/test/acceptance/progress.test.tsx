// 처리 중 표시(TC 014). 시계를 고정하고 대조 대역이 끝나지 않게 둔다.
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { clientHooks, fmixFiles, maybe, must, renderApp, resetHarness, routerMock, settle } from './harness'
import { fmixInput } from './helpers'

vi.mock('@/lib/reconcile/client', () => import('./harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('./harness').then((h) => h.navigationMockFactory()))

describe('처리 중 표시', () => {
  beforeEach(() => {
    resetHarness()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('TC-market-settlement-check-014 대조가 1초를 넘으면 단계 이름과 진행률을 보이고 끝나면 결과로 간다', async () => {
    let release: (result: ReconcileResult) => void = () => {}
    clientHooks.reconcileInWorker = (_input, onProgress) => {
      onProgress({ step: 'match', done: 4000, total: 10000, percent: 40 })
      return new Promise<ReconcileResult>((resolve) => {
        release = resolve
      })
    }

    const app = await renderApp('upload')
    await app.add(fmixFiles())
    expect(app.session().files).toHaveLength(2)
    const startButton = must(app.container, '01.start_button')

    // 1초가 지나는지 보려고 시계는 파일을 올린 뒤, 버튼을 누르기 직전에 고정한다.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] })
    fireEvent.click(startButton)
    // 구현이 await 뒤에 타이머를 세워도 1초 경계가 밀리지 않게, 시계를 보내기 전에 마이크로태스크를 한 번 비운다.
    await settle()

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(maybe(app.container, '01.progress')).toBeNull()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    must(app.container, '01.progress')
    expect(must(app.container, '01.progress_step')).toHaveTextContent('주문 건별로 맞추는 중')
    const bar = must(app.container, '01.progress_bar')
    expect(bar).toHaveAttribute('role', 'progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '40')

    await act(async () => {
      release(reconcile(fmixInput()))
    })
    await settle()
    expect(routerMock.replace).toHaveBeenCalledTimes(1)
    expect(routerMock.replace).toHaveBeenCalledWith('/result')
  })
})
