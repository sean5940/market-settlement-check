// 시작 막음·열 연결 TC 006~011 (UX-market-settlement-check-01).
// 관측 결과와 문구는 context/TASK-0b.md 2절 원문 그대로 단언한다.
import {
  expect,
  fixture,
  fmixPair,
  mapRow,
  mapSelect,
  pickFiles,
  previewPattern,
  rowOf,
  test,
  ux,
} from './helpers'
import {
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
  fmixKey,
  type Row,
} from '../../test/acceptance/fixtures/rows'
import type { Page } from '@playwright/test'

const MSG_FORMAT_UNKNOWN = '형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요.'
const MSG_BLOCK_MIXED = '한 번에 마켓 하나만 대조합니다. 다른 마켓 파일을 빼고 다시 눌러 주세요.'
const MSG_BLOCK_OVER_31 = '정산일이 31일을 넘습니다. 정산 기간을 31일 안으로 줄여 다시 내려받아 주세요.'

const RESULT_URL = /\/result\/?$/

const fileRow = (page: Page, name: string) => rowOf(page, '01.file_list', '01.file_remove', name)

// 파일 줄에 마켓·종류 이름표가 붙었는지 본다. 다음 동작 전에 접수가 끝났는지 확인하는 용도로도 쓴다.
async function expectTags(page: Page, name: string, market: string, kind: string) {
  const row = fileRow(page, name)
  await expect(row).toContainText(market)
  await expect(row).toContainText(kind)
}

// 파일 첫 세 데이터 행에서 한 열의 값을 문자열로 뽑는다. 열 확인 미리보기의 기대값이다.
function firstThree(headers: readonly string[], rows: readonly Row[], column: string): string[] {
  const index = headers.indexOf(column)
  return rows.slice(0, 3).map((row) => String(row[index]))
}

interface MapExpectation {
  key: string
  column: string
  numeric?: boolean
}

// 열 선택이 그 열을 고른 상태이고, 같은 줄의 미리보기가 파일 앞 3행 값인지 본다.
async function expectMapped(
  page: Page,
  expected: MapExpectation,
  headers: readonly string[],
  rows: readonly Row[],
) {
  const select = mapSelect(page, expected.key)
  await expect(select).toBeVisible()
  await expect(select.locator('option:checked')).toHaveText(expected.column)
  await expect(mapRow(page, expected.key)).toContainText(
    previewPattern(firstThree(headers, rows, expected.column), expected.numeric),
  )
}

const ORDER_MAPS: MapExpectation[] = [
  { key: '01.map_order_no', column: '주문번호' },
  { key: '01.map_order_item_no', column: '상품주문번호' },
  { key: '01.map_order_amount', column: '정산예정금액', numeric: true },
  { key: '01.map_order_confirm_date', column: '구매확정일' },
]

const SETTLE_MAPS: MapExpectation[] = [
  { key: '01.map_settle_order_no', column: '주문번호' },
  { key: '01.map_settle_item_no', column: '상품주문번호' },
  { key: '01.map_settle_amount', column: '정산금액', numeric: true },
  { key: '01.map_settle_date', column: '정산완료일' },
]

test('TC-market-settlement-check-006 모르는 형식은 마켓과 종류를 고른 뒤 열 확인으로 넘어간다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')

  await pickFiles(page, [fixture.unknown()])

  const row = fileRow(page, 'unknown.csv')
  const pickSmartstore = row.locator(ux('01.pick_smartstore'))
  const pickSettlement = row.locator(ux('01.pick_settlement'))
  await expect(row.locator(ux('01.format_unknown'))).toContainText(MSG_FORMAT_UNKNOWN)
  await expect(pickSmartstore).toBeVisible()
  await expect(row.locator(ux('01.pick_coupang'))).toBeVisible()
  await expect(row.locator(ux('01.pick_order'))).toBeVisible()
  await expect(pickSettlement).toBeVisible()
  await expect(page.locator(ux('01.col_map'))).not.toBeVisible()

  await pickSmartstore.click()
  await pickSettlement.click()

  await expect(pickSmartstore).toHaveAttribute('aria-pressed', 'true')
  await expect(pickSettlement).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  const tabSettlement = page.locator(ux('01.tab_settlement'))
  await expect(tabSettlement).toBeVisible()
  await tabSettlement.click()
  for (const { key } of SETTLE_MAPS) {
    await expect(mapSelect(page, key)).toBeVisible()
  }
})

test('TC-market-settlement-check-007 마켓이 섞이면 대조를 막고 다른 마켓 파일 이름을 보인다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder(), fixture.fcpSettle()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')
  await expectTags(page, 'fcp-settle.csv', '쿠팡', '정산')
  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeEnabled()

  await start.click()

  const notice = page.locator(ux('01.block_notice'))
  await expect(notice).toBeVisible()
  await expect(notice).toHaveAttribute('role', 'alert')
  await expect(notice).toBeFocused()
  const reason = page.locator(ux('01.block_reason'))
  await expect(reason).toContainText(MSG_BLOCK_MIXED)
  await expect(reason).toContainText('다른 마켓 파일: fcp-settle.csv')
  await expect(page).toHaveURL((url) => url.pathname === '/')
})

test('TC-market-settlement-check-008 정산일 36일은 막고 31일은 대조한다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder(), fixture.f36Settle()])
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  await expectTags(page, 'f36-settle.csv', '스마트스토어', '정산')
  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeEnabled()

  await start.click()

  await expect(page.locator(ux('01.block_reason'))).toContainText(MSG_BLOCK_OVER_31)
  await expect(page).toHaveURL((url) => url.pathname === '/')

  const remove = fileRow(page, 'f36-settle.csv').locator(ux('01.file_remove'))
  await expect(remove).toBeVisible()
  await remove.click()
  await expect(fileRow(page, 'f36-settle.csv')).toHaveCount(0)
  await pickFiles(page, [fixture.fmixSettle()])
  await expectTags(page, 'fmix-settle.csv', '스마트스토어', '정산')
  await expect(start).toBeEnabled()
  await start.click()

  await expect(page).toHaveURL(RESULT_URL)
  await expect(page.locator(ux('02.result_table'))).toBeVisible()
})

test('TC-market-settlement-check-009 열 확인에 필수 항목마다 연결 열과 앞 3행 값이 보인다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, fmixPair())
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  await expect(page.locator(ux('01.tab_order'))).toBeVisible()

  for (const expected of ORDER_MAPS) {
    await expectMapped(page, expected, SS_ORDER_HEADERS, FMIX_ORDER_ROWS)
  }

  const tabSettlement = page.locator(ux('01.tab_settlement'))
  await expect(tabSettlement).toBeVisible()
  await tabSettlement.click()
  for (const expected of SETTLE_MAPS) {
    await expectMapped(page, expected, SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS)
  }
})

test('TC-market-settlement-check-010 비교 금액 열을 바꾸면 미리보기와 기대 금액이 바뀐 열의 값이다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, fmixPair())
  const amount = mapSelect(page, '01.map_order_amount')
  await expect(amount).toBeVisible()

  await amount.selectOption({ label: '최종상품별총주문금액' })

  await expect(mapRow(page, '01.map_order_amount')).toContainText(
    previewPattern(firstThree(SS_ORDER_HEADERS, FMIX_ORDER_ROWS, '최종상품별총주문금액'), true),
  )
  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeEnabled()
  await start.click()
  await expect(page).toHaveURL(RESULT_URL)
  const row = rowOf(page, '02.result_table', '02.row_open', fmixKey(1))
  await expect(row).toContainText('33,000원')
})

test('TC-market-settlement-check-011 필수 항목을 없음으로 두면 대조 시작이 막히고 항목 이름이 보인다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, fmixPair())
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  const tabSettlement = page.locator(ux('01.tab_settlement'))
  await expect(tabSettlement).toBeVisible()
  await tabSettlement.click()
  const settleDate = mapSelect(page, '01.map_settle_date')
  await expect(settleDate).toBeVisible()

  await settleDate.selectOption({ label: '없음' })

  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeDisabled()
  await expect(page.locator(ux('01.start_hint'))).toHaveText('필수 항목을 연결해 주세요: 정산일')

  await settleDate.selectOption({ label: '정산완료일' })

  await expect(start).toBeEnabled()
})
