// 올리기 접수 TC 001~005·012·013 (UX-market-settlement-check-01).
// 관측 결과와 문구는 context/TASK-0b.md 2절 원문 그대로 단언한다.
import {
  denyConsent,
  dropFiles,
  expect,
  fcpPair,
  fixture,
  fmixPair,
  pickFiles,
  renamed,
  rowOf,
  test,
  ux,
} from './helpers'
import type { Page } from '@playwright/test'

const HINT_NEED_SETTLE = '정산 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'
const HINT_NEED_ORDER = '주문 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'

const fileRow = (page: Page, name: string) => rowOf(page, '01.file_list', '01.file_remove', name)

// 파일 줄에 마켓·종류 이름표가 붙었는지 본다. 다음 동작 전에 접수가 끝났는지 확인하는 용도로도 쓴다.
async function expectTags(page: Page, name: string, market: string, kind: string) {
  const row = fileRow(page, name)
  await expect(row).toContainText(market)
  await expect(row).toContainText(kind)
}

test('TC-market-settlement-check-001 주문 XLSX 와 정산 CSV 를 끌어다 놓으면 목록에 두 파일이 인식 결과와 함께 보인다', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).toContainText('주문 파일과 정산 파일을 올려 주세요')

  await dropFiles(page, fmixPair())

  const list = page.locator(ux('01.file_list'))
  await expect(list).toContainText('fmix-order.xlsx')
  await expect(list).toContainText('fmix-settle.csv')
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')
  await expectTags(page, 'fmix-settle.csv', '스마트스토어', '정산')
  await expect(page.locator(ux('01.file_error'))).toHaveCount(0)
})

test('TC-market-settlement-check-002 PDF 파일은 목록에 넣지 않고 확장자 거절 문구를 보인다', async ({ page }) => {
  await page.goto('/')

  await pickFiles(page, [fixture.report()])

  const dropError = page.locator(ux('01.drop_error'))
  await expect(dropError).toContainText('XLSX 나 CSV 파일만 올릴 수 있습니다. 엑셀에서 XLSX 로 저장해 다시 올려 주세요.')
  await expect(dropError).toContainText('받지 않은 파일: report.pdf')
  await expect(page.locator(ux('01.file_list')).filter({ hasText: 'report.pdf' })).toHaveCount(0)
})

test('TC-market-settlement-check-003 주문 파일 둘째와 정산 파일 여섯째를 받지 않는다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')

  await pickFiles(page, [renamed(fixture.fmixOrder(), 'fmix-order-2.xlsx')])

  const dropError = page.locator(ux('01.drop_error'))
  const list = page.locator(ux('01.file_list'))
  await expect(dropError).toContainText('주문 파일은 하나만 올릴 수 있습니다.')
  await expect(list).toContainText('fmix-order.xlsx')
  await expect(list.filter({ hasText: 'fmix-order-2.xlsx' })).toHaveCount(0)

  const settleNames = [1, 2, 3, 4, 5].map((n) => `settle-${n}.csv`)
  await pickFiles(
    page,
    settleNames.map((name) => renamed(fixture.fmixSettle(), name)),
  )
  for (const name of settleNames) {
    await expectTags(page, name, '스마트스토어', '정산')
  }

  await pickFiles(page, [renamed(fixture.fmixSettle(), 'settle-6.csv')])

  await expect(dropError).toContainText('정산 파일은 5개까지 올릴 수 있습니다.')
  await expect(list.filter({ hasText: 'settle-6.csv' })).toHaveCount(0)
  for (const name of settleNames) {
    await expect(list).toContainText(name)
  }
})

test('TC-market-settlement-check-004 한 종류만 있으면 대조 시작이 눌리지 않고 빠진 종류를 말한다', async ({ page }) => {
  await page.goto('/')
  const start = page.locator(ux('01.start_button'))
  const hint = page.locator(ux('01.start_hint'))

  await pickFiles(page, [fixture.fmixOrder()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')
  await expect(start).toBeDisabled()
  await expect(hint).toHaveText(HINT_NEED_SETTLE)

  const remove = fileRow(page, 'fmix-order.xlsx').locator(ux('01.file_remove'))
  await expect(remove).toBeVisible()
  await remove.click()
  await expect(fileRow(page, 'fmix-order.xlsx')).toHaveCount(0)

  await pickFiles(page, [fixture.fmixSettle()])
  await expectTags(page, 'fmix-settle.csv', '스마트스토어', '정산')
  await expect(start).toBeDisabled()
  await expect(hint).toHaveText(HINT_NEED_ORDER)
})

test('TC-market-settlement-check-005 네 표본 형식을 마켓과 종류로 알아본다', async ({ page, context }) => {
  await page.goto('/')
  await pickFiles(page, fmixPair())
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')
  await expectTags(page, 'fmix-settle.csv', '스마트스토어', '정산')
  await expect(page.locator(ux('01.format_unknown'))).toHaveCount(0)

  const cpPage = await context.newPage()
  await denyConsent(cpPage)
  await cpPage.goto('/')
  await pickFiles(cpPage, fcpPair())
  await expectTags(cpPage, 'fcp-order.xlsx', '쿠팡', '주문')
  await expectTags(cpPage, 'fcp-settle.csv', '쿠팡', '정산')
  await expect(cpPage.locator(ux('01.format_unknown'))).toHaveCount(0)
})

test('TC-market-settlement-check-012 암호 파일과 20MB 초과 파일만 거절하고 먼저 올린 파일은 남긴다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')

  await pickFiles(page, [fixture.encrypted()])
  const encryptedError = fileRow(page, 'encrypted.xlsx').locator(ux('01.file_error'))
  await expect(encryptedError).toHaveText('암호가 걸린 파일이라 읽지 못했습니다. 암호를 풀고 다시 저장해 올려 주세요.')

  const big = { name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.alloc(20 * 1024 * 1024 + 1) }
  await pickFiles(page, [big])
  const bigError = fileRow(page, 'big.csv').locator(ux('01.file_error'))
  await expect(bigError).toHaveText('20MB 를 넘는 파일은 올릴 수 없습니다. 기간을 나눠 내려받아 올려 주세요.')

  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')
  await expect(page.locator(ux('01.start_hint'))).toContainText('정산 파일을 올려 주세요')
})

test('TC-market-settlement-check-013 데이터 행이 0건인 CSV 를 알리고 대조 대상에서 뺀다', async ({ page }) => {
  await page.goto('/')
  await pickFiles(page, [fixture.fmixOrder()])
  await expectTags(page, 'fmix-order.xlsx', '스마트스토어', '주문')

  await pickFiles(page, [fixture.empty()])

  const emptyError = fileRow(page, 'empty.csv').locator(ux('01.file_error'))
  await expect(emptyError).toHaveText('데이터 행이 없습니다. 기간을 다시 골라 내려받아 주세요.')
  await expect(page.locator(ux('01.start_button'))).toBeDisabled()
  await expect(page.locator(ux('01.start_hint'))).toContainText('정산 파일을 올려 주세요')
})
