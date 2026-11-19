// 올리기·열 확인 화면(UX-01). 하네스처럼 워커 창구와 라우터를 대역으로 바꾸고 화면을 조작한다.
import { act, fireEvent, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reconcile } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { fmixInput } from '@/test/acceptance/helpers'
import {
  emptyCsv,
  encryptedXlsx,
  f36SettleCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  funkCsv,
  reportPdf,
} from '@/test/acceptance/fixtures/build-fixtures'
import {
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  FUNK_ROWS,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
} from '@/test/acceptance/fixtures/rows'
import {
  clientHooks,
  makeFile,
  maybe,
  must,
  renderApp,
  resetHarness,
  routerMock,
  type App,
} from '@/test/acceptance/harness'

// 읽기 응답을 붙들어 두는 스위치. 값이 있는 동안 readFileInWorker 는 그 Promise 가 풀릴 때까지 끝나지 않는다.
const readHold = vi.hoisted(() => ({ until: null as Promise<void> | null }))

vi.mock('@/lib/reconcile/client', async () => {
  const base = (await import('@/test/acceptance/harness')).clientMockFactory()
  return {
    ...base,
    readFileInWorker: async (file: File) => {
      if (readHold.until !== null) await readHold.until
      return base.readFileInWorker(file)
    },
  }
})
vi.mock('next/navigation', () => import('@/test/acceptance/harness').then((h) => h.navigationMockFactory()))

const orderFile = (name = 'fmix-order.xlsx') => makeFile(name, fmixOrderXlsx())
const settleFile = (name = 'fmix-settle.csv') => makeFile(name, fmixSettleCsv())

function fileInput(app: App): HTMLInputElement {
  const inputs = app.container.querySelectorAll<HTMLInputElement>('input[type="file"]')
  expect(inputs, '파일 입력란 개수').toHaveLength(1)
  return inputs[0] as HTMLInputElement
}

const UX_PREFIX = 'ux.market_settlement_check.'

function keyIn(element: HTMLElement, key: string): HTMLElement {
  const found = element.querySelector<HTMLElement>(`[data-ux-key="${UX_PREFIX}${key}"]`)
  expect(found, `${key} 요소`).not.toBeNull()
  return found as HTMLElement
}

const errorOf = (row: HTMLElement): HTMLElement => keyIn(row, '01.file_error')

// e2e rowOf 와 같은 규칙: 목록 안에서 파일 이름과 빼기 버튼을 함께 품은 요소 가운데 문서 순서로 마지막 것.
function fileRow(app: App, name: string): HTMLElement {
  const list = must(app.container, '01.file_list')
  const rows = [...list.querySelectorAll<HTMLElement>('*')].filter(
    (element) =>
      (element.textContent ?? '').includes(name) &&
      element.querySelector(`[data-ux-key="${UX_PREFIX}01.file_remove"]`) !== null,
  )
  expect(rows.length, `${name} 파일 줄`).toBeGreaterThan(0)
  return rows[rows.length - 1] as HTMLElement
}

// e2e mapSelect 와 같은 규칙: key 가 select 자신이거나 그 감싸개다.
function mapSelect(app: App, key: string): HTMLSelectElement {
  const selector = `[data-ux-key="${UX_PREFIX}${key}"]`
  const found = app.container.querySelector<HTMLSelectElement>(`select${selector}, ${selector} select`)
  expect(found, `${key} 열 선택`).not.toBeNull()
  return found as HTMLSelectElement
}

// e2e mapRow 와 같은 규칙: 이 항목의 열 선택을 품고 다른 항목의 열 선택은 품지 않는 가장 바깥 요소.
function mapRow(app: App, key: string): HTMLElement {
  const selector = `[data-ux-key="${UX_PREFIX}${key}"]`
  const others = `[data-ux-key^="${UX_PREFIX}01.map_"]:not(${selector})`
  const row = [...app.container.querySelectorAll<HTMLElement>('*')].find(
    (element) => element.querySelector(selector) !== null && element.querySelector(others) === null,
  )
  expect(row, `${key} 항목 줄`).toBeDefined()
  return row as HTMLElement
}

const selectedColumn = (app: App, key: string): string | null => mapSelect(app, key).selectedOptions[0]?.textContent ?? null

function chooseColumn(app: App, key: string, label: string): void {
  const select = mapSelect(app, key)
  const option = [...select.options].find((candidate) => candidate.textContent === label)
  expect(option, `${key} 의 ${label} 옵션`).toBeDefined()
  act(() => {
    fireEvent.change(select, { target: { value: (option as HTMLOptionElement).value } })
  })
}

// 고정 파일 앞 3행에서 한 열의 값. 열 확인 미리보기의 기대값이다.
function firstThree(headers: readonly string[], rows: readonly (readonly unknown[])[], column: string): string[] {
  const index = headers.indexOf(column)
  return rows.slice(0, 3).map((row) => String(row[index]))
}

// 값 여럿이 차례로 줄 글자에 들어 있는지 본다. 금액의 천 단위 쉼표는 있어도 없어도 같은 값으로 본다.
function expectPreview(row: HTMLElement, values: string[]): void {
  const text = (row.textContent ?? '').replace(/,/g, '')
  let from = 0
  for (const value of values) {
    const at = text.indexOf(value, from)
    expect(at, `미리보기 값 ${value}`).toBeGreaterThanOrEqual(0)
    from = at + value.length
  }
}

// 파일 입력란으로 파일을 고르고 세션이 받은 파일 수가 바뀔 때까지 기다린다.
async function pick(app: App, files: File[]): Promise<void> {
  const before = app.session().files.length
  act(() => {
    fireEvent.change(fileInput(app), { target: { files } })
  })
  await waitFor(() => expect(app.session().files.length > before || maybe(app.container, '01.drop_error') !== null).toBe(true))
}

describe('빈 화면과 끌어다 놓기', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('파일 없이 화면을 열면 빈 화면 제목·설명·받는 것·파일 안내·비전송 안내가 명세 문구로 보인다', async () => {
    const app = await renderApp('upload')

    const text = app.container.textContent ?? ''
    expect(app.container.querySelectorAll('h1')).toHaveLength(1)
    expect(app.container.querySelector('h1')).toHaveTextContent(/^정산 맞춤표$/)
    expect(must(app.container, '01.drop_zone').querySelector('h2')).toHaveTextContent(
      /^주문 파일과 정산 파일을 올려 주세요$/,
    )
    expect(text).toContain(
      '스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다.',
    )
    expect(must(app.container, '01.drop_zone')).toHaveTextContent('파일을 여기로 끌어다 놓으세요')
    expect(must(app.container, '01.file_pick')).toHaveTextContent(/^파일 선택$/)
    expect(text).toContain('XLSX·CSV 파일, 주문 파일 1개와 정산 파일 1~5개, 파일당 20MB까지')
    expect(text).toContain('어떤 파일을 올리나요')
    expect(text).toContain('스마트스토어: 판매자센터에서 내려받은 주문 내역 파일과 정산 내역 파일')
    expect(text).toContain('쿠팡: WING 에서 내려받은 주문 목록 파일과 정산 내역 파일')
    expect(text).toContain('한 번에 마켓 하나, 정산일 31일 안의 파일을 맞춰 봅니다.')
    expect(text).toContain('파일은 이 브라우저 밖으로 나가지 않습니다. 서버에 올리지 않고 이 화면 안에서만 읽습니다.')
  })

  it('PDF 를 파일 입력란으로 고르면 파일을 받지 않고 확장자 거절 문구와 파일 이름을 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [makeFile('report.pdf', reportPdf())])

    const dropError = must(app.container, '01.drop_error')
    expect(dropError).toHaveTextContent('XLSX 나 CSV 파일만 올릴 수 있습니다. 엑셀에서 XLSX 로 저장해 다시 올려 주세요.')
    expect(dropError).toHaveTextContent('받지 않은 파일: report.pdf')
    expect(app.session().files).toHaveLength(0)
  })

  it('주문·정산 파일을 끌어다 놓으면 두 파일을 받고 빈 화면 대신 작은 끌어다 놓기 줄이 보인다', async () => {
    const app = await renderApp('upload')
    expect(must(app.container, '01.drop_zone')).toHaveTextContent('파일을 여기로 끌어다 놓으세요')

    act(() => {
      fireEvent.drop(must(app.container, '01.drop_zone'), { dataTransfer: { files: [orderFile(), settleFile()] } })
    })

    await waitFor(() => expect(app.session().files).toHaveLength(2))
    expect(must(app.container, '01.drop_zone')).toHaveTextContent('파일을 더 끌어다 놓거나')
    expect(app.container.textContent).not.toContain('파일을 여기로 끌어다 놓으세요')
  })

  it('화면을 열면 결과 화면과 가격 화면을 미리 받는다', async () => {
    await renderApp('upload')

    expect(routerMock.prefetch).toHaveBeenCalledWith('/result')
    expect(routerMock.prefetch).toHaveBeenCalledWith('/pricing')
  })
})

describe('파일 목록과 형식 직접 고르기', () => {
  beforeEach(() => {
    resetHarness()
  })

  it('스마트스토어 주문·정산 파일을 고르면 파일 줄마다 마켓·종류 이름표와 행 수가 보이고 읽기 실패 문구는 없다', async () => {
    const app = await renderApp('upload')

    await pick(app, [orderFile(), settleFile()])

    const orderRow = fileRow(app, 'fmix-order.xlsx')
    expect(orderRow).toHaveTextContent('스마트스토어')
    expect(orderRow).toHaveTextContent('주문')
    expect(orderRow).toHaveTextContent(`${FMIX_ORDER_ROWS.length}행`)
    const settleRow = fileRow(app, 'fmix-settle.csv')
    expect(settleRow).toHaveTextContent('스마트스토어')
    expect(settleRow).toHaveTextContent('정산')
    expect(settleRow).toHaveTextContent(`${FMIX_SETTLE_ROWS.length}행`)
    expect(maybe(app.container, '01.file_error')).toBeNull()
  })

  it('쿠팡 주문·정산 파일을 고르면 파일 줄에 쿠팡 이름표가 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [makeFile('fcp-order.xlsx', fcpOrderXlsx()), makeFile('fcp-settle.csv', fcpSettleCsv())])

    expect(fileRow(app, 'fcp-order.xlsx')).toHaveTextContent('쿠팡')
    expect(fileRow(app, 'fcp-settle.csv')).toHaveTextContent('쿠팡')
  })

  it('주문 파일이 있는데 주문 파일을 하나 더 고르면 둘째 파일은 목록에 없고 개수 거절 문구가 보인다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile()])

    await pick(app, [orderFile('fmix-order-2.xlsx')])

    expect(must(app.container, '01.drop_error')).toHaveTextContent(
      '주문 파일은 하나만 올릴 수 있습니다. 먼저 올린 주문 파일을 빼고 다시 올려 주세요.',
    )
    const list = must(app.container, '01.file_list')
    expect(list).toHaveTextContent('fmix-order.xlsx')
    expect(list).not.toHaveTextContent('fmix-order-2.xlsx')
  })

  it('암호 파일과 20MB 넘는 파일을 고르면 각 파일 줄에 원인 문구만 보이고 먼저 올린 파일은 남는다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile()])

    await pick(app, [makeFile('encrypted.xlsx', encryptedXlsx()), makeFile('big.csv', new Uint8Array(20 * 1024 * 1024 + 1))])

    expect(errorOf(fileRow(app, 'encrypted.xlsx'))).toHaveTextContent(
      /^암호가 걸린 파일이라 읽지 못했습니다\. 암호를 풀고 다시 저장해 올려 주세요\.$/,
    )
    expect(errorOf(fileRow(app, 'big.csv'))).toHaveTextContent(
      /^20MB 를 넘는 파일은 올릴 수 없습니다\. 기간을 나눠 내려받아 올려 주세요\.$/,
    )
    expect(fileRow(app, 'fmix-order.xlsx')).toHaveTextContent('스마트스토어')
  })

  it('데이터 행이 없는 CSV 를 고르면 그 파일 줄에 빈 파일 문구가 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [makeFile('empty.csv', emptyCsv())])

    expect(errorOf(fileRow(app, 'empty.csv'))).toHaveTextContent(/^데이터 행이 없습니다\. 기간을 다시 골라 내려받아 주세요\.$/)
  })

  it('모르는 형식 파일 줄에서 스마트스토어와 정산 파일을 누르면 두 버튼이 눌린 채 남고 정산 이름표가 붙는다', async () => {
    const app = await renderApp('upload')
    await pick(app, [makeFile('unknown.csv', funkCsv())])
    const row = fileRow(app, 'unknown.csv')
    expect(keyIn(row, '01.format_unknown')).toHaveTextContent('형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요.')
    expect(keyIn(row, '01.pick_coupang')).toHaveAttribute('aria-pressed', 'false')
    expect(keyIn(row, '01.pick_order')).toHaveAttribute('aria-pressed', 'false')

    act(() => {
      fireEvent.click(keyIn(row, '01.pick_smartstore'))
    })
    act(() => {
      fireEvent.click(keyIn(fileRow(app, 'unknown.csv'), '01.pick_settlement'))
    })

    const picked = fileRow(app, 'unknown.csv')
    expect(keyIn(picked, '01.pick_smartstore')).toHaveAttribute('aria-pressed', 'true')
    expect(keyIn(picked, '01.pick_settlement')).toHaveAttribute('aria-pressed', 'true')
    expect(picked).toHaveTextContent('정산')
    expect(picked).toHaveTextContent(`${FUNK_ROWS.length}행`)
  })

  it('파일 줄의 파일 빼기를 누르면 그 파일 줄이 목록에서 사라진다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    const remove = keyIn(fileRow(app, 'fmix-order.xlsx'), '01.file_remove')
    expect(remove).toHaveAccessibleName('파일 빼기')

    act(() => {
      fireEvent.click(remove)
    })

    const list = must(app.container, '01.file_list')
    expect(list).toHaveTextContent('fmix-settle.csv')
    expect(list).not.toHaveTextContent('fmix-order.xlsx')
  })
})

describe('열 확인', () => {
  beforeEach(() => {
    resetHarness()
  })

  const ORDER_MAPS = [
    { key: '01.map_order_no', column: '주문번호' },
    { key: '01.map_order_item_no', column: '상품주문번호' },
    { key: '01.map_order_amount', column: '정산예정금액' },
    { key: '01.map_order_confirm_date', column: '구매확정일' },
  ]
  const SETTLE_MAPS = [
    { key: '01.map_settle_order_no', column: '주문번호' },
    { key: '01.map_settle_item_no', column: '상품주문번호' },
    { key: '01.map_settle_amount', column: '정산금액' },
    { key: '01.map_settle_date', column: '정산완료일' },
  ]

  it('주문·정산 파일을 고르면 주문 탭의 필수 항목마다 고른 열 이름과 그 열의 앞 3행 값이 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [orderFile(), settleFile()])

    for (const { key, column } of ORDER_MAPS) {
      expect(selectedColumn(app, key), key).toBe(column)
      expectPreview(mapRow(app, key), firstThree(SS_ORDER_HEADERS, FMIX_ORDER_ROWS, column))
    }
  })

  it('정산 파일 열 탭을 누르면 정산 항목마다 고른 열 이름과 그 열의 앞 3행 값이 보인다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])

    act(() => {
      fireEvent.click(must(app.container, '01.tab_settlement'))
    })

    expect(must(app.container, '01.tab_settlement')).toHaveAttribute('aria-selected', 'true')
    for (const { key, column } of SETTLE_MAPS) {
      expect(selectedColumn(app, key), key).toBe(column)
      expectPreview(mapRow(app, key), firstThree(SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS, column))
    }
  })

  it('비교 금액 열을 다른 열로 바꾸면 그 줄 미리보기가 바뀐 열의 앞 3행 값이 된다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])

    chooseColumn(app, '01.map_order_amount', '최종상품별총주문금액')

    expectPreview(
      mapRow(app, '01.map_order_amount'),
      firstThree(SS_ORDER_HEADERS, FMIX_ORDER_ROWS, '최종상품별총주문금액'),
    )
  })

  it('주문 파일과 모르는 형식 파일만 있다가 그 파일을 스마트스토어 정산으로 고르면 열 확인이 나타난다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile()])
    await pick(app, [makeFile('unknown.csv', funkCsv())])
    must(app.container, '01.format_unknown')
    expect(maybe(app.container, '01.col_map')).toBeNull()

    act(() => {
      fireEvent.click(keyIn(fileRow(app, 'unknown.csv'), '01.pick_smartstore'))
    })
    act(() => {
      fireEvent.click(keyIn(fileRow(app, 'unknown.csv'), '01.pick_settlement'))
    })

    must(app.container, '01.col_map')
  })

  it('열 확인 제목·설명·탭·항목 이름·필수와 선택 이름표가 명세 문구로 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [orderFile(), settleFile()])

    const colMap = must(app.container, '01.col_map')
    expect(colMap.querySelector('h2')).toHaveTextContent(/^열 확인$/)
    expect(colMap).toHaveTextContent('자동으로 연결했습니다. 앞 3행 값이 맞지 않으면 열을 바꿔 주세요.')
    expect(must(app.container, '01.tab_order')).toHaveTextContent(/^주문 파일 열$/)
    expect(must(app.container, '01.tab_settlement')).toHaveTextContent(/^정산 파일 열$/)
    expect(mapRow(app, '01.map_order_no')).toHaveTextContent('주문번호')
    expect(mapRow(app, '01.map_order_no')).toHaveTextContent('필수')
    expect(mapRow(app, '01.map_order_item_no')).toHaveTextContent('상품주문번호')
    expect(mapRow(app, '01.map_order_amount')).toHaveTextContent('비교 금액')
    expect(mapRow(app, '01.map_order_confirm_date')).toHaveTextContent('구매확정일')
    expect(mapRow(app, '01.map_order_status')).toHaveTextContent('주문 상태')
    expect(mapRow(app, '01.map_order_status')).toHaveTextContent('선택')
    expect(mapRow(app, '01.map_order_date')).toHaveTextContent('주문일')
    expect(mapSelect(app, '01.map_order_status').options[0]).toHaveTextContent(/^없음$/)
  })

  it('주문·정산 파일을 고르면 열 확인이 보이는 화면에 제목 h1 이 하나만 있다', async () => {
    const app = await renderApp('upload')

    await pick(app, [orderFile(), settleFile()])

    must(app.container, '01.col_map')
    expect(app.container.querySelectorAll('h1')).toHaveLength(1)
  })
})

describe('아래 고정 바와 막음 안내', () => {
  beforeEach(() => {
    resetHarness()
  })

  const clickStart = (app: App) => {
    act(() => {
      fireEvent.click(must(app.container, '01.start_button'))
    })
  }

  it('파일 없이 화면을 열면 대조 시작이 눌리지 않고 두 파일을 올리라는 안내가 보인다', async () => {
    const app = await renderApp('upload')

    expect(must(app.container, '01.start_button')).toBeDisabled()
    expect(must(app.container, '01.start_hint')).toHaveTextContent(/^주문 파일과 정산 파일을 올리면 대조를 시작할 수 있습니다\.$/)
  })

  it('주문 파일만 고르면 대조 시작이 눌리지 않고 정산 파일을 올리라는 안내가 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [orderFile()])

    expect(must(app.container, '01.start_button')).toBeDisabled()
    expect(must(app.container, '01.start_hint')).toHaveTextContent(
      /^정산 파일을 올려 주세요\. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다\.$/,
    )
  })

  it('정산 파일만 고르면 대조 시작이 눌리지 않고 주문 파일을 올리라는 안내가 보인다', async () => {
    const app = await renderApp('upload')

    await pick(app, [settleFile()])

    expect(must(app.container, '01.start_button')).toBeDisabled()
    expect(must(app.container, '01.start_hint')).toHaveTextContent(
      /^주문 파일을 올려 주세요\. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다\.$/,
    )
  })

  it('정산일 열을 없음으로 바꾸면 대조 시작이 눌리지 않고 빠진 항목 이름을 말한다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    expect(must(app.container, '01.start_button')).toBeEnabled()
    act(() => {
      fireEvent.click(must(app.container, '01.tab_settlement'))
    })

    chooseColumn(app, '01.map_settle_date', '없음')

    expect(must(app.container, '01.start_button')).toBeDisabled()
    expect(must(app.container, '01.start_hint')).toHaveTextContent(/^필수 항목을 연결해 주세요: 정산일$/)
  })

  it('없음으로 둔 정산일 열을 정산완료일로 다시 고르면 대조 시작이 눌리고 안내가 사라진다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    act(() => {
      fireEvent.click(must(app.container, '01.tab_settlement'))
    })
    chooseColumn(app, '01.map_settle_date', '없음')
    expect(must(app.container, '01.start_button')).toBeDisabled()

    chooseColumn(app, '01.map_settle_date', '정산완료일')

    expect(must(app.container, '01.start_button')).toBeEnabled()
    expect(maybe(app.container, '01.start_hint')).toBeNull()
  })

  it('마켓이 섞인 두 파일로 대조 시작을 누르면 막음 안내가 경고로 포커스를 받고 다른 마켓 파일 이름을 보이며 결과로 가지 않는다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), makeFile('fcp-settle.csv', fcpSettleCsv())])

    clickStart(app)

    await waitFor(() => expect(must(app.container, '01.block_notice')).toHaveFocus())
    const notice = must(app.container, '01.block_notice')
    expect(notice).toHaveAttribute('role', 'alert')
    expect(notice).toHaveAttribute('tabindex', '-1')
    expect(notice).toHaveTextContent('대조를 시작하지 못했습니다')
    const reason = must(app.container, '01.block_reason')
    expect(reason).toHaveTextContent('한 번에 마켓 하나만 대조합니다. 다른 마켓 파일을 빼고 다시 눌러 주세요.')
    expect(reason).toHaveTextContent('다른 마켓 파일: fcp-settle.csv')
    expect(routerMock.replace).not.toHaveBeenCalled()
  })

  it('정산일이 31일을 넘는 정산 파일로 대조 시작을 누르면 31일 초과 문구를 보인다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), makeFile('f36-settle.csv', f36SettleCsv())])

    clickStart(app)

    await waitFor(() =>
      expect(must(app.container, '01.block_reason')).toHaveTextContent(
        '정산일이 31일을 넘습니다. 정산 기간을 31일 안으로 줄여 다시 내려받아 주세요.',
      ),
    )
    expect(routerMock.replace).not.toHaveBeenCalled()
  })

  it('막음 안내가 뜬 뒤 파일을 빼면 막음 안내가 사라진다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), makeFile('fcp-settle.csv', fcpSettleCsv())])
    clickStart(app)
    await waitFor(() => must(app.container, '01.block_notice'))

    act(() => {
      fireEvent.click(keyIn(fileRow(app, 'fcp-settle.csv'), '01.file_remove'))
    })

    expect(maybe(app.container, '01.block_notice')).toBeNull()
  })

  it('파일 빼기와 대조 시작이 한꺼번에 들어와 시작할 파일이 없어지면 결과 화면으로 이동하지 않는다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    const remove = keyIn(fileRow(app, 'fmix-order.xlsx'), '01.file_remove')
    const start = must(app.container, '01.start_button')

    await act(async () => {
      fireEvent.click(remove)
      fireEvent.click(start)
    })

    expect(app.session().files).toHaveLength(1)
    expect(routerMock.replace).not.toHaveBeenCalled()
  })

  it('두 파일이 준비된 채 대조 시작을 누르면 결과 화면으로 한 번 이동한다', async () => {
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])

    clickStart(app)

    await waitFor(() => expect(routerMock.replace).toHaveBeenCalledWith('/result'))
    expect(routerMock.replace).toHaveBeenCalledTimes(1)
    expect(maybe(app.container, '01.block_notice')).toBeNull()
  })
})

describe('처리 중 묶음', () => {
  let releaseRead: () => void = () => {}

  beforeEach(() => {
    resetHarness()
    readHold.until = null
  })

  afterEach(() => {
    releaseRead()
    readHold.until = null
    vi.useRealTimers()
  })

  // 진행 하나를 알리고 끝나지 않는 대조 대역을 건다.
  const holdReconcile = () => {
    clientHooks.reconcileInWorker = (_input, onProgress) => {
      onProgress({ step: 'match', done: 4000, total: 10000, percent: 40 })
      return new Promise<ReconcileResult>(() => {})
    }
  }

  const startAndWait = (app: App) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    act(() => {
      fireEvent.click(must(app.container, '01.start_button'))
    })
    expect(maybe(app.container, '01.progress')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
  }

  it('대조 시작을 누르고 오래 기다리면 처리 중 묶음이 열 확인 대신 단계 이름·진행률·정산 줄 수를 보인다', async () => {
    holdReconcile()
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    must(app.container, '01.col_map')

    startAndWait(app)

    const panel = must(app.container, '01.progress')
    expect(must(app.container, '01.progress_step')).toHaveTextContent(/^주문 건별로 맞추는 중$/)
    const bar = must(app.container, '01.progress_bar')
    expect(bar).toHaveAttribute('role', 'progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '40')
    expect(panel).toHaveTextContent('정산 줄 4,000 / 10,000')
    expect(panel).toHaveTextContent('40%')
    expect(panel).toHaveTextContent('파일은 이 브라우저 안에서만 처리합니다.')
    expect(maybe(app.container, '01.col_map')).toBeNull()
  })

  it('대조 시작을 누르고 오래 기다리면 단계 목록이 지난 단계는 끝남, 지금 단계는 진행 중, 남은 단계는 기다리는 중으로 보인다', async () => {
    holdReconcile()
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])

    startAndWait(app)

    const steps = [...must(app.container, '01.progress').querySelectorAll('ol > li')].map((item) => item.textContent)
    expect(steps).toEqual([
      '파일 읽기끝남',
      '열 연결 확인끝남',
      '주문 건별로 맞추기진행 중',
      '결과 표 만들기기다리는 중',
    ])
  })

  it('처리 중 묶음이 보이는 동안 대조가 끝나면 결과 화면으로 이동하고 묶음은 이동하는 동안 그대로 남는다', async () => {
    let finish: () => void = () => {}
    clientHooks.reconcileInWorker = (_input, onProgress) => {
      onProgress({ step: 'match', done: 4000, total: 10000, percent: 40 })
      return new Promise<ReconcileResult>((resolve) => {
        finish = () => resolve(reconcile(fmixInput()))
      })
    }
    const app = await renderApp('upload')
    await pick(app, [orderFile(), settleFile()])
    startAndWait(app)
    must(app.container, '01.progress')

    await act(async () => {
      finish()
    })

    expect(routerMock.replace).toHaveBeenCalledTimes(1)
    expect(routerMock.replace).toHaveBeenCalledWith('/result')
    expect(must(app.container, '01.progress_bar')).toHaveAttribute('aria-valuenow', '40')
    expect(maybe(app.container, '01.col_map')).toBeNull()
  })

  it('파일을 고르고 읽기가 오래 걸리면 처리 중 묶음에 파일 읽는 중과 진행률이 보이고 정산 줄 수는 없다', async () => {
    readHold.until = new Promise<void>((resolve) => {
      releaseRead = resolve
    })
    const app = await renderApp('upload')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    act(() => {
      fireEvent.change(fileInput(app), { target: { files: [orderFile(), settleFile()] } })
    })
    expect(maybe(app.container, '01.progress')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(5000)
    })

    expect(must(app.container, '01.progress_step')).toHaveTextContent(/^파일 읽는 중$/)
    expect(must(app.container, '01.progress_bar')).toHaveAttribute('aria-valuenow', '0')
    expect(must(app.container, '01.progress')).not.toHaveTextContent('정산 줄')
  })

  it('파일을 고르고 읽기가 오래 걸리면 처리 중 묶음이 보이는 화면에 제목 h1 이 하나만 있다', async () => {
    readHold.until = new Promise<void>((resolve) => {
      releaseRead = resolve
    })
    const app = await renderApp('upload')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    act(() => {
      fireEvent.change(fileInput(app), { target: { files: [orderFile(), settleFile()] } })
    })
    act(() => {
      vi.advanceTimersByTime(5000)
    })

    must(app.container, '01.progress')
    expect(app.container.querySelectorAll('h1')).toHaveLength(1)
  })
})
