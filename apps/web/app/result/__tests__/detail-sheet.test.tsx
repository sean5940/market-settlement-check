// 결과 화면(UX-02)의 근거 줄 시트. 여는 버튼, 시트 내용, 포커스 가두기, 닫는 길 셋과 닫은 뒤 포커스.
// 대조 결과를 그대로 넘겨 화면만 그리고 대역은 두지 않는다. 표 행 순서에는 기대지 않고 묶음 키로 행을 찾는다.
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ResultView } from '@/app/result/_result/result-view'
import { reconcile } from '@/lib/reconcile/reconcile'
import { ReconcileSessionProvider } from '@/lib/session/reconcile-session'
import {
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
  fmixKey,
  type Row,
} from '@/test/acceptance/fixtures/rows'
import { fmixInput } from '@/test/acceptance/helpers'
import { maybe, must } from '@/test/acceptance/harness'

function renderFmix(): HTMLElement {
  const { container } = render(
    <ReconcileSessionProvider>
      <ResultView result={reconcile(fmixInput())} onNewReconcile={vi.fn()} />
    </ReconcileSessionProvider>,
  )
  return container
}

// 묶음 키가 든 표 행의 「근거 보기」 를 눌러 시트를 연다.
function openSheet(container: HTMLElement, matchKey: string): { opener: HTMLElement; panel: HTMLElement } {
  const row = within(must(container, '02.result_table'))
    .getAllByRole('row')
    .find((tr) => tr.textContent?.includes(matchKey))
  expect(row, `${matchKey} 행`).toBeDefined()
  const opener = must(row as HTMLElement, '02.row_open')
  fireEvent.click(opener)
  return { opener, panel: must(container, '02.detail_panel') }
}

// 원본 위치 줄(「{파일 이름}, {행 번호}행」) 아래에 보이는 (열 이름, 값) 쌍.
function pairsUnder(panel: HTMLElement, location: string): (string | null | undefined)[][] {
  const block = within(panel).getByText(location).parentElement as HTMLElement
  return [...block.querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling?.textContent])
}

// 픽스처 원본 행의 (열 이름, 셀 문자열) 쌍. 빈 셀은 빈 글자다.
const sourcePairs = (headers: readonly string[], row: Row): string[][] =>
  headers.map((header, index) => [header, row[index] === null ? '' : String(row[index])])

describe('근거 줄 시트 열기와 내용', () => {
  it('공제액 차이 행의 「근거 보기」 를 누르면 aria-modal 시트가 열리고 포커스가 시트 안으로 옮겨 간다', () => {
    const container = renderFmix()
    expect(maybe(container, '02.detail_panel')).toBeNull()

    const { opener, panel } = openSheet(container, fmixKey(4))

    expect(opener).toHaveTextContent(/^근거 보기$/)
    expect(screen.getByRole('dialog', { name: '근거 줄' })).toBe(panel)
    expect(panel).toHaveAttribute('aria-modal', 'true')
    expect(panel.contains(document.activeElement)).toBe(true)
  })

  it('공제액 차이 행의 시트는 요약과 함께 주문 줄 하나·정산 줄 하나의 파일 위치와 원본 열 값을 보인다', () => {
    const container = renderFmix()

    const { panel } = openSheet(container, fmixKey(4))

    within(panel).getByText(`공제액 차이, 묶음 키 ${fmixKey(4)}, 차액 -500원`)
    expect(must(container, '02.detail_close')).toHaveTextContent(/^닫기$/)
    within(panel).getByRole('heading', { name: '주문 줄' })
    expect(pairsUnder(panel, 'fmix-order.xlsx, 5행')).toEqual(sourcePairs(SS_ORDER_HEADERS, FMIX_ORDER_ROWS[3] as Row))
    within(panel).getByRole('heading', { name: '정산 줄 1개' })
    expect(pairsUnder(panel, 'fmix-settle.csv, 5행')).toEqual(sourcePairs(SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS[3] as Row))
    within(panel).getByText('값은 올린 파일의 그 행을 그대로 옮겼습니다.')
  })

  it('주문 없는 정산 행의 시트는 주문 줄 절에 「주문 파일에 이 묶음 키가 없습니다.」 를 보인다', () => {
    const container = renderFmix()

    const { panel } = openSheet(container, fmixKey(10))

    within(panel).getByText('주문 파일에 이 묶음 키가 없습니다.')
  })

  it('미정산 행의 시트는 「정산 줄 0개」 아래에 「이 주문의 정산 줄이 없습니다.」 를 보인다', () => {
    const container = renderFmix()

    const { panel } = openSheet(container, fmixKey(3))

    within(panel).getByRole('heading', { name: '정산 줄 0개' })
    within(panel).getByText('이 주문의 정산 줄이 없습니다.')
  })

  it('정산 대기 행의 시트 요약은 차액 대신 「남은 금액 15,000원」 을 보인다', () => {
    const container = renderFmix()

    const { panel } = openSheet(container, fmixKey(2))

    within(panel).getByText(`정산 대기, 묶음 키 ${fmixKey(2)}, 남은 금액 15,000원`)
  })
})

describe('근거 줄 시트 안 포커스', () => {
  it('시트를 연 뒤 Shift+Tab 을 누르면 포커스가 시트 안 마지막 요소 「닫기」 로 간다', () => {
    const container = renderFmix()
    const { panel } = openSheet(container, fmixKey(4))
    expect(document.activeElement).toBe(panel)

    fireEvent.keyDown(panel, { key: 'Tab', shiftKey: true })

    expect(document.activeElement).toBe(must(container, '02.detail_close'))
  })

  it('시트 안 마지막 요소 「닫기」 에서 Tab 을 누르면 브라우저 기본 이동을 막고 첫 요소로 돌아온다', () => {
    const container = renderFmix()
    openSheet(container, fmixKey(4))
    const close = must(container, '02.detail_close')
    close.focus()

    const notPrevented = fireEvent.keyDown(close, { key: 'Tab' })

    expect(notPrevented).toBe(false)
    expect(document.activeElement).toBe(close)
  })
})

describe('근거 줄 시트 닫기', () => {
  it.each([
    ['「닫기」 를 누르면', (panel: HTMLElement) => fireEvent.click(must(panel, '02.detail_close'))],
    ['ESC 를 누르면', (panel: HTMLElement) => fireEvent.keyDown(panel, { key: 'Escape' })],
    ['덮개를 누르면', (panel: HTMLElement) => fireEvent.click(panel.previousElementSibling as Element)],
  ])('%s 시트가 닫히고 포커스가 연 「근거 보기」 로 돌아온다', (_name, close) => {
    const container = renderFmix()
    const { opener, panel } = openSheet(container, fmixKey(4))

    close(panel)

    expect(maybe(container, '02.detail_panel')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })
})
