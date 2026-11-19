// 첫 화면 구성(서비스 이름 머리 바·설명 문장·결과 예시)과 h1 하나 규칙.
import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { SampleResult } from '@/components/sample-result'
import { SiteHeader } from '@/components/site-header'
import { reconcile } from '@/lib/reconcile/reconcile'
import { SAMPLE_ROWS } from '@/lib/sample-result'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import { fcpInput } from '@/test/acceptance/helpers'
import { makeFile, renderApp, resetHarness } from '@/test/acceptance/harness'
import { fmixOrderXlsx, fmixSettleCsv } from '@/test/acceptance/fixtures/build-fixtures'

vi.mock('@/lib/reconcile/client', () => import('@/test/acceptance/harness').then((h) => h.clientMockFactory()))
vi.mock('next/navigation', () => import('@/test/acceptance/harness').then((h) => h.navigationMockFactory()))

const EPIC = 'ux.epic_20261119.01.'
const byKey = (root: ParentNode, name: string): HTMLElement | null => root.querySelector(`[data-ux-key="${EPIC}${name}"]`)

beforeEach(() => {
  resetHarness()
})

describe('SAMPLE_ROWS', () => {
  it('네 줄이고 값이 화면 명세 「예시」 줄과 글자 그대로 같다', () => {
    expect(SAMPLE_ROWS.map(({ category, expected, settledSum, diff }) => [category, expected, settledSum, diff])).toEqual([
      ['unsettled', '23,000', '0', '-23,000'],
      ['deduction', '18,000', '17,500', '-500'],
      ['duplicate', '20,000', '40,000', '20,000'],
      ['orphan', '-', '12,000', '12,000'],
    ])
    expect(SAMPLE_ROWS.map((row) => row.meaning)).toEqual([
      '주문은 있는데 정산이 들어오지 않았습니다.',
      '정산 금액이 기대 금액과 다릅니다.',
      '같은 주문이 두 번 정산됐습니다.',
      '정산은 있는데 주문 파일에 그 주문이 없습니다.',
    ])
  })
})

describe('SampleResult', () => {
  it('제목·「예시」 이름표·네 분류의 줄 머리와 예시 값을 그린다', () => {
    const { container } = render(<SampleResult />)

    const sample = byKey(container, 'sample') as HTMLElement
    expect(sample).toHaveTextContent('대조하면 이렇게 나옵니다')
    expect(byKey(sample, 'sample_label')).toHaveTextContent(/^예시$/)
    const rows: [string, string][] = [
      ['sample_unsettled', '미정산'],
      ['sample_deduction', '공제액 차이'],
      ['sample_duplicate', '중복 정산'],
      ['sample_orphan', '주문 없는 정산'],
    ]
    for (const [name, text] of rows) {
      const head = byKey(sample, name) as HTMLElement
      expect(head.tagName).toBe('TH')
      expect(head).toHaveAttribute('scope', 'row')
      expect(head).toHaveTextContent(text)
    }
    for (const value of ['23,000', '17,500', '40,000', '12,000']) expect(sample).toHaveTextContent(value)
    expect(container.querySelector('h1')).toBeNull()
  })
})

describe('SiteHeader', () => {
  it('서비스 이름을 h1 로 그리고 action 을 같은 머리 바에 둔다', () => {
    const { container } = render(<SiteHeader action={<button type="button">새로 대조</button>} />)

    const header = container.querySelector('header') as HTMLElement
    const title = byKey(header, 'service_title') as HTMLElement
    expect(title.tagName).toBe('H1')
    expect(title).toHaveTextContent(/^정산 맞춤표$/)
    expect(header).toHaveTextContent('새로 대조')
  })
})

describe('첫 화면 상태별 구성', () => {
  it('파일 0개일 때 머리 바 h1 하나와 설명 문장·결과 예시가 보이고 끌어다 놓기 안내는 DOM 에 있다', async () => {
    const app = await renderApp('upload')

    expect(app.container.querySelectorAll('h1')).toHaveLength(1)
    expect(byKey(app.container, 'service_title')).toHaveTextContent(/^정산 맞춤표$/)
    expect(byKey(app.container, 'lead')).toHaveTextContent(
      /^스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다\.$/,
    )
    expect(byKey(app.container, 'sample')).not.toBeNull()
    expect(byKey(app.container, 'drop_hint')).toHaveTextContent('파일을 여기로 끌어다 놓으세요')
    // 좁은 폭에서 감추는 요소는 lg 미만 display:none 클래스를 단다.
    expect(byKey(app.container, 'drop_hint')?.className).toContain('hidden')
    expect(byKey(app.container, 'drop_hint')?.className).toContain('lg:block')
  })

  it('파일을 받으면 설명 문장과 결과 예시를 지우고 h1 은 여전히 하나다', async () => {
    const app = await renderApp('upload')
    const input = app.container.querySelector('input[type="file"]') as HTMLInputElement
    act(() => {
      fireEvent.change(input, {
        target: { files: [makeFile('fmix-order.xlsx', fmixOrderXlsx()), makeFile('fmix-settle.csv', fmixSettleCsv())] },
      })
    })
    await waitFor(() => expect(app.session().files).toHaveLength(2))

    expect(byKey(app.container, 'lead')).toBeNull()
    expect(byKey(app.container, 'sample')).toBeNull()
    expect(app.container.querySelectorAll('h1')).toHaveLength(1)
    expect(byKey(app.container, 'service_title')).not.toBeNull()
    const more = [...app.container.querySelectorAll('p')].find((p) => p.textContent === '파일을 더 끌어다 놓거나')
    expect(more?.className).toContain('hidden')
    expect(more?.className).toContain('lg:block')
  })
})

describe('결과 화면 머리 바', () => {
  it('머리 바 h1 이 하나이고 차이 건수는 h2 다', () => {
    const { container } = render(
      <ReconcileSessionProvider>
        <ResultView result={reconcile(fcpInput())} onNewReconcile={vi.fn()} />
      </ReconcileSessionProvider>,
    )

    expect(container.querySelectorAll('h1')).toHaveLength(1)
    expect(byKey(container, 'service_title')).toHaveTextContent(/^정산 맞춤표$/)
    const count = container.querySelector('[data-ux-key="ux.market_settlement_check.02.diff_count"]') as HTMLElement
    expect(count.tagName).toBe('H2')
    expect(count).toHaveTextContent(/^차이 1건$/)
    expect(container.querySelector('header')).toHaveTextContent('새로 대조')
  })
})
