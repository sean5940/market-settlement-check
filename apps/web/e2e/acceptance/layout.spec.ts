// 가로 넘침 TC 041 (AC-market-settlement-check-041, NFR-market-settlement-check-04).
// 1280x800 과 375x812 에서 각각 한 시험이다. 상태마다 표지 요소가 보인 뒤에 측정한다.
import { expect, fmixPair, pickFiles, rowOf, test, ux } from './helpers'
import { fmixKey } from '../../test/acceptance/fixtures/rows'
import type { Page } from '@playwright/test'

const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 375, height: 812 },
] as const

async function expectNoHorizontalOverflow(page: Page, state: string) {
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fits, `${state} 에서 가로로 넘친다`).toBe(true)
}

for (const viewport of VIEWPORTS) {
  test(`TC-market-settlement-check-041 세 화면이 ${viewport.width}px 폭에서 가로로 넘치지 않는다`, async ({ page }) => {
    await page.setViewportSize(viewport)

    await page.goto('/')
    await expect(page.locator(ux('01.drop_zone'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '빈 올리기 화면')

    await pickFiles(page, fmixPair())
    await expect(page.locator(ux('01.col_map'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '열 확인')

    const start = page.locator(ux('01.start_button'))
    await expect(start).toBeEnabled()
    await start.click()
    await expect(page).toHaveURL(/\/result\/?$/)
    await expect(page.locator(ux('02.diff_count'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '결과 화면')

    const open = rowOf(page, '02.result_table', '02.row_open', fmixKey(4)).locator(ux('02.row_open'))
    await expect(open).toBeVisible()
    await open.click()
    await expect(page.locator(ux('02.detail_panel'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '근거 줄 시트를 연 결과 화면')

    await page.goto('/pricing')
    await expect(page.locator(ux('03.price'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '가격 안내')

    const emailInput = page.locator(ux('03.email_input'))
    await expect(emailInput).toBeVisible()
    await emailInput.fill('abc')
    const consent = page.locator(ux('03.consent_check'))
    await expect(consent).toBeVisible()
    await consent.check()
    const submit = page.locator(ux('03.preregister_submit'))
    await expect(submit).toBeVisible()
    await submit.click()
    await expect(page.locator(ux('03.email_error'))).toBeVisible()
    await expectNoHorizontalOverflow(page, '입력 오류를 띄운 가격 안내')
  })
}
