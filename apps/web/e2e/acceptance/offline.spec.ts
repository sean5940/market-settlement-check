// 오프라인 TC 037 (AC-market-settlement-check-037).
// 관측 결과와 문구는 context/TASK-0b.md 2절 원문 그대로 단언한다.
import { downloadCsv, expect, fmixPair, newDeniedContext, reachResult, test, uploadAndReconcile, ux } from './helpers'
import { FMIX_DIFF_COUNT, FMIX_TOTAL_COUNT } from '../../test/acceptance/fixtures/rows'

test('TC-market-settlement-check-037 페이지를 연 뒤 연결을 끊어도 결과와 CSV 가 연결 있을 때와 같다', async ({ browser }) => {
  // 연결이 있을 때의 CSV 를 먼저 받아 둔다.
  const onlineContext = await newDeniedContext(browser)
  const onlinePage = await onlineContext.newPage()
  await reachResult(onlinePage, fmixPair())
  const onlineCsv = await downloadCsv(onlinePage)
  await onlineContext.close()

  // 새 컨텍스트로 페이지를 끝까지 연 다음 연결을 끊는다.
  const context = await newDeniedContext(browser)
  const page = await context.newPage()
  const pageErrors: Error[] = []
  page.on('pageerror', (error) => pageErrors.push(error))
  await page.goto('/')
  await page.waitForLoadState('load')
  await page.waitForLoadState('networkidle')
  await expect(page.locator(ux('01.drop_zone'))).toBeVisible()
  await context.setOffline(true)

  await uploadAndReconcile(page, fmixPair())

  await expect(page.locator(ux('02.diff_count'))).toContainText(`차이 ${FMIX_DIFF_COUNT}건`)
  await expect(page.locator(ux('02.result_table')).locator(ux('02.row_open'))).toHaveCount(FMIX_TOTAL_COUNT)
  const offlineCsv = await downloadCsv(page)
  expect(offlineCsv.equals(onlineCsv)).toBe(true)

  const upsellLink = page.locator(ux('02.upsell_pricing'))
  await expect(upsellLink).toBeVisible()
  await upsellLink.click()
  await expect(page).toHaveURL(/\/pricing\/?$/)
  await expect(page.locator(ux('03.price'))).toBeVisible()
  expect(pageErrors).toHaveLength(0)
  await context.close()
})
