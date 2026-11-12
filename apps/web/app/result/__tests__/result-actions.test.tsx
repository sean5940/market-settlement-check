// 결과 화면(UX-02)의 결과 CSV 내려받기, 유료 기능 안내와 「가격 보기」, 화면 명세 Key 전체.
// 대조 결과를 그대로 넘겨 화면만 그린다. 내려받기 함수 하나만 대역으로 바꿔 받은 인자를 본다.
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { downloadResultCsv } from '@/lib/reconcile/csv'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import { FMIX_TOTAL_COUNT } from '@/test/acceptance/fixtures/rows'
import { fmixInput, fnodiffInput } from '@/test/acceptance/helpers'
import { must } from '@/test/acceptance/harness'

vi.mock('@/lib/reconcile/csv', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/reconcile/csv')>()),
  downloadResultCsv: vi.fn(),
}))

// brief 5.2 UXKEY 표의 20개. 화면 코드의 상수를 불러오지 않고 명세 글자를 그대로 적는다.
const SPEC_KEYS = [
  'ux.market_settlement_check.02.new_reconcile',
  'ux.market_settlement_check.02.diff_count',
  'ux.market_settlement_check.02.no_diff',
  'ux.market_settlement_check.02.summary',
  'ux.market_settlement_check.02.filter_all',
  'ux.market_settlement_check.02.filter_matched',
  'ux.market_settlement_check.02.filter_pending',
  'ux.market_settlement_check.02.filter_out_of_window',
  'ux.market_settlement_check.02.filter_unsettled',
  'ux.market_settlement_check.02.filter_deduction',
  'ux.market_settlement_check.02.filter_duplicate',
  'ux.market_settlement_check.02.filter_orphan',
  'ux.market_settlement_check.02.csv_download',
  'ux.market_settlement_check.02.result_table',
  'ux.market_settlement_check.02.row_open',
  'ux.market_settlement_check.02.empty_filtered',
  'ux.market_settlement_check.02.detail_panel',
  'ux.market_settlement_check.02.detail_close',
  'ux.market_settlement_check.02.upsell',
  'ux.market_settlement_check.02.upsell_pricing',
]

function renderView(result: ReconcileResult): HTMLElement {
  const { container } = render(
    <ReconcileSessionProvider>
      <ResultView result={result} onNewReconcile={vi.fn()} />
    </ReconcileSessionProvider>,
  )
  return container
}

const screenKeys = (container: HTMLElement): string[] =>
  [...container.querySelectorAll('[data-ux-key^="ux.market_settlement_check.02."]')].map(
    (element) => element.getAttribute('data-ux-key') ?? '',
  )

beforeEach(() => {
  vi.mocked(downloadResultCsv).mockReset()
})

describe('결과 CSV 내려받기', () => {
  it('공제액 차이 칸으로 거른 뒤 「결과 CSV 내려받기」를 누르면 거르기 전 결과 전체를 내려받는다', () => {
    const result = reconcile(fmixInput())
    const container = renderView(result)
    fireEvent.click(must(container, '02.filter_deduction'))

    fireEvent.click(must(container, '02.csv_download'))

    expect(downloadResultCsv).toHaveBeenCalledTimes(1)
    expect(vi.mocked(downloadResultCsv).mock.calls[0][0]).toBe(result)
    expect(result.rows).toHaveLength(FMIX_TOTAL_COUNT)
  })
})

describe('유료 기능 안내', () => {
  it('「가격 보기」는 가격 안내 화면 주소로 가는 링크다', () => {
    const container = renderView(reconcile(fmixInput()))

    const link = screen.getByRole('link', { name: '가격 보기' })
    expect(link).toBe(must(container, '02.upsell_pricing'))
    expect(link).toHaveAttribute('href', '/pricing')
  })

  it('내려받기 버튼과 유료 기능 안내가 화면 명세 글자 그대로 보인다', () => {
    const container = renderView(reconcile(fmixInput()))

    expect(must(container, '02.csv_download')).toHaveTextContent(/^결과 CSV 내려받기$/)
    const upsell = must(container, '02.upsell')
    expect(screen.getByRole('heading', { name: '여러 마켓 한 번에·지난달과 비교' })).toBe(
      upsell.querySelector('h2'),
    )
    expect(upsell).toHaveTextContent(
      '스마트스토어와 쿠팡을 한 번에 맞추고 지난달 결과와 견줘 새로 생긴 차이만 봅니다.',
    )
    expect(must(container, '02.upsell_pricing')).toHaveTextContent(/^가격 보기$/)
  })
})

describe('화면 명세 Key', () => {
  it('차이 0건 결과에서 근거 줄 시트를 연 채 건이 없는 분류로 거르면 명세의 Key 20개가 빠짐없이 나오고 다른 Key 는 없다', () => {
    const container = renderView(reconcile(fnodiffInput()))
    fireEvent.click(must(container, '02.row_open'))
    // 결과 표와 거른 결과 없음 문구는 한 화면에 함께 나오지 않아 거르기 앞뒤로 한 번씩 모은다.
    const seen = new Set(screenKeys(container))

    fireEvent.click(must(container, '02.filter_unsettled'))

    for (const key of screenKeys(container)) seen.add(key)
    expect([...seen].sort()).toEqual([...SPEC_KEYS].sort())
  })
})
