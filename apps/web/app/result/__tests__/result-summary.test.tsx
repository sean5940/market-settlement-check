// 결과 화면(UX-02)의 들어오기·나가기, 차이 건수, 요약 칸 거르기.
// 들어오기·나가기는 하네스로 세션과 라우터 대역을 함께 그린다. 나머지는 대조 결과를 그대로 넘겨 화면만 그린다.
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import { fcpInput, fmixInput, fnodiffInput } from '@/test/acceptance/helpers'
import { fmixFiles, maybe, must, reachResult, renderApp, resetHarness, routerMock } from '@/test/acceptance/harness'

vi.mock('@/lib/reconcile/client', () => import('@/test/acceptance/harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('@/test/acceptance/harness').then((h) => h.navigationMockFactory()))

const LAG_NOTE = '정산 대기와 대조 기간 밖은 시차로 설명돼 차이에 넣지 않았습니다.'

const FILTER_KEYS = [
  '02.filter_unsettled',
  '02.filter_deduction',
  '02.filter_duplicate',
  '02.filter_orphan',
  '02.filter_matched',
  '02.filter_pending',
  '02.filter_out_of_window',
  '02.filter_all',
]

function renderView(result: ReconcileResult): HTMLElement {
  const { container } = render(
    <ReconcileSessionProvider>
      <ResultView result={result} onNewReconcile={vi.fn()} />
    </ReconcileSessionProvider>,
  )
  return container
}

const pressedKeys = (container: HTMLElement): string[] =>
  FILTER_KEYS.filter((key) => must(container, key).getAttribute('aria-pressed') === 'true')

beforeEach(() => {
  resetHarness()
})

describe('결과 화면 들어오기와 나가기', () => {
  it('대조 결과 없이 결과 화면을 열면 파일 올리기 화면으로 한 번 돌려보낸다', async () => {
    await renderApp('result')

    expect(routerMock.replace).toHaveBeenCalledTimes(1)
    expect(routerMock.replace).toHaveBeenCalledWith('/')
  })

  it('대조를 마친 뒤 결과 화면을 열면 돌려보내지 않고 차이 건수를 보인다', async () => {
    const app = await renderApp(null)
    await reachResult(app, fmixFiles())

    app.show('result')

    must(app.container, '02.diff_count')
    expect(routerMock.replace).not.toHaveBeenCalled()
  })

  it('「새로 대조」를 누르면 올린 파일과 결과를 비우고 파일 올리기 화면으로 한 번만 이동한다', async () => {
    const app = await renderApp(null)
    await reachResult(app, fmixFiles())
    app.show('result')

    fireEvent.click(must(app.container, '02.new_reconcile'))

    expect(app.session().result).toBeNull()
    expect(app.session().files).toHaveLength(0)
    expect(routerMock.replace).toHaveBeenCalledTimes(1)
    expect(routerMock.replace).toHaveBeenCalledWith('/')
  })
})

describe('차이 건수', () => {
  it('차이가 1건이면 차이 건수와 시차 설명을 보이고 차이 없음 문구는 그리지 않는다', () => {
    const container = renderView(reconcile(fcpInput()))

    expect(must(container, '02.diff_count')).toHaveTextContent(/^차이 1건$/)
    screen.getByText(LAG_NOTE)
    expect(maybe(container, '02.no_diff')).toBeNull()
  })

  it('차이가 0건이면 차이 없음 문구와 정산 대기 건수 줄을 보이고 시차 설명은 그리지 않는다', () => {
    const container = renderView(reconcile(fnodiffInput()))

    expect(must(container, '02.diff_count')).toHaveTextContent(/^차이 0건$/)
    const noDiff = must(container, '02.no_diff')
    expect(noDiff).toHaveTextContent('차이가 없습니다.')
    expect(noDiff).toHaveTextContent('정산 대기 1건은 정산 예정일이 지난 뒤 다시 대조해 보세요.')
    expect(screen.queryByText(LAG_NOTE)).toBeNull()
  })

  it('차이도 정산 대기도 0건이면 다시 대조하라는 줄 없이 차이 없음 문구만 보인다', () => {
    const base = reconcile(fnodiffInput())
    const container = renderView({
      ...base,
      summary: { ...base.summary, counts: { ...base.summary.counts, pending: 0 } },
    })

    expect(must(container, '02.no_diff')).toHaveTextContent(/^차이가 없습니다\.$/)
  })
})

describe('요약 칸', () => {
  it('F-MIX 결과를 그리면 분류 칸마다 건수와 금액 합을, 전체 칸은 건수만 보인다', () => {
    const container = renderView(reconcile(fmixInput()))

    expect(must(container, '02.filter_unsettled')).toHaveTextContent(/^미정산 1건 -41,000원$/)
    expect(must(container, '02.filter_deduction')).toHaveTextContent(/^공제액 차이 1건 -500원$/)
    expect(must(container, '02.filter_duplicate')).toHaveTextContent(/^중복 정산 1건 20,000원$/)
    expect(must(container, '02.filter_orphan')).toHaveTextContent(/^주문 없는 정산 1건 8,000원$/)
    expect(must(container, '02.filter_matched')).toHaveTextContent(/^일치 2건 30,000원$/)
    expect(must(container, '02.filter_pending')).toHaveTextContent(/^정산 대기 2건 24,000원$/)
    expect(must(container, '02.filter_out_of_window')).toHaveTextContent(/^대조 기간 밖 2건 12,000원$/)
    expect(must(container, '02.filter_all')).toHaveTextContent(/^전체 10건$/)
    expect(must(container, '02.diff_count')).toHaveTextContent(/^차이 4건$/)
  })

  it('머리 이름·새로 대조·범위 줄·요약 묶음 이름이 화면 명세 글자 그대로 보인다', () => {
    const container = renderView(reconcile(fmixInput()))

    screen.getByText('정산 맞춤표')
    expect(must(container, '02.new_reconcile')).toHaveTextContent(/^새로 대조$/)
    screen.getByText('스마트스토어, 정산일 2026.10.01 ~ 2026.10.31')
    expect(screen.getByRole('group', { name: '분류별 요약, 누르면 그 분류만 봅니다' })).toBe(
      must(container, '02.summary'),
    )
  })
})

describe('요약 칸 거르기', () => {
  it('공제액 차이 칸을 누르면 그 칸만 눌린 표시가 되고 전체 칸은 풀린다', () => {
    const container = renderView(reconcile(fmixInput()))
    expect(pressedKeys(container)).toEqual(['02.filter_all'])

    fireEvent.click(must(container, '02.filter_deduction'))

    expect(pressedKeys(container)).toEqual(['02.filter_deduction'])
  })

  it('눌린 공제액 차이 칸을 다시 눌러도 눌린 표시가 풀리지 않는다', () => {
    const container = renderView(reconcile(fmixInput()))
    fireEvent.click(must(container, '02.filter_deduction'))

    fireEvent.click(must(container, '02.filter_deduction'))

    expect(pressedKeys(container)).toEqual(['02.filter_deduction'])
  })

  it('다른 칸을 고른 뒤 전체 칸을 누르면 전체 칸이 다시 눌린다', () => {
    const container = renderView(reconcile(fmixInput()))
    fireEvent.click(must(container, '02.filter_pending'))

    fireEvent.click(must(container, '02.filter_all'))

    expect(pressedKeys(container)).toEqual(['02.filter_all'])
  })
})
