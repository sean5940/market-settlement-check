// 결과 화면(UX-02)의 결과 표. 칸에 그리는 값, 표 머리 글자, 숫자 칸 맞춤, 요약 칸을 눌렀을 때 남는 행.
// 대조 결과를 그대로 넘겨 화면만 그리고 대역은 두지 않는다. 표 행 순서에는 기대지 않고 묶음 키로 행을 찾는다.
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import { FMIX_TOTAL_COUNT, fcpKey, fmixKey } from '@/test/acceptance/fixtures/rows'
import { fcpInput, fmixInput, fnodiffInput } from '@/test/acceptance/helpers'
import { maybe, must } from '@/test/acceptance/harness'

function renderView(result: ReconcileResult): HTMLElement {
  const { container } = render(
    <ReconcileSessionProvider>
      <ResultView result={result} onNewReconcile={vi.fn()} />
    </ReconcileSessionProvider>,
  )
  return container
}

// 표 머리 줄을 뺀 본문 행.
const bodyRows = (container: HTMLElement): HTMLElement[] =>
  within(must(container, '02.result_table')).getAllByRole('row').slice(1)

// 묶음 키가 든 행에서 표 머리 이름이 같은 열의 칸.
function cellOf(container: HTMLElement, matchKey: string, header: string): HTMLElement {
  const headers = within(must(container, '02.result_table')).getAllByRole('columnheader')
  const column = headers.findIndex((th) => th.textContent === header)
  expect(column, `${header} 열`).toBeGreaterThanOrEqual(0)
  const row = bodyRows(container).find((tr) => tr.textContent?.includes(matchKey))
  expect(row, `${matchKey} 행`).toBeDefined()
  return within(row as HTMLElement).getAllByRole('cell')[column] as HTMLElement
}

describe('결과 표 칸', () => {
  it('F-MIX 결과를 그리면 공제액 차이 행의 기대 금액·정산 금액 합·차액 칸에 각 금액을 보인다', () => {
    const container = renderView(reconcile(fmixInput()))

    expect(cellOf(container, fmixKey(4), '기대 금액')).toHaveTextContent(/^18,000원$/)
    expect(cellOf(container, fmixKey(4), '정산 금액 합')).toHaveTextContent(/^17,500원$/)
    expect(cellOf(container, fmixKey(4), '차액')).toHaveTextContent(/^-500원$/)
  })

  it('쿠팡 결과를 그리면 정산 대기 행의 차액 칸에 「남은 금액 3,000원」 을 보인다', () => {
    const container = renderView(reconcile(fcpInput()))

    expect(cellOf(container, fcpKey(1), '분류')).toHaveTextContent(/^정산 대기$/)
    expect(cellOf(container, fcpKey(1), '차액')).toHaveTextContent(/^남은 금액 3,000원$/)
  })

  it('결과 표 제목과 표 머리가 화면 명세 글자 그대로 보인다', () => {
    const container = renderView(reconcile(fmixInput()))

    screen.getByRole('heading', { name: '결과 표' })
    const headers = within(must(container, '02.result_table')).getAllByRole('columnheader')
    expect(headers.map((th) => th.textContent)).toEqual(['분류', '묶음 키', '기대 금액', '정산 금액 합', '차액', '정산 줄', '근거'])
  })

  it('금액 칸과 정산 줄 칸은 오른쪽 맞춤에 고른 숫자 폭으로 그린다', () => {
    const container = renderView(reconcile(fmixInput()))

    for (const header of ['기대 금액', '정산 금액 합', '차액', '정산 줄']) {
      expect(cellOf(container, fmixKey(4), header)).toHaveClass('text-right', 'tabular-nums')
    }
  })
})

describe('요약 칸을 누른 뒤 결과 표', () => {
  it('공제액 차이 칸을 누르면 결과 표에 공제액 차이 행 하나만 남는다', () => {
    const container = renderView(reconcile(fmixInput()))
    expect(bodyRows(container)).toHaveLength(FMIX_TOTAL_COUNT)

    fireEvent.click(must(container, '02.filter_deduction'))

    const rows = bodyRows(container)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent(fmixKey(4))
    expect(rows[0]).toHaveTextContent('공제액 차이')
  })

  it('건이 없는 미정산 칸을 누르면 표 대신 「고른 분류의 건이 없습니다.」 를 보인다', () => {
    const container = renderView(reconcile(fnodiffInput()))
    must(container, '02.result_table')
    expect(maybe(container, '02.empty_filtered')).toBeNull()

    fireEvent.click(must(container, '02.filter_unsettled'))

    expect(must(container, '02.empty_filtered')).toHaveTextContent(/^고른 분류의 건이 없습니다\.$/)
    expect(maybe(container, '02.result_table')).toBeNull()
  })
})
