// 가격 안내·사전 등록 TC 030~033 (UX-market-settlement-check-03).
// 관측 결과와 문구는 context/TASK-0b.md 2절 원문 그대로 단언한다.
// 사전 등록은 Firestore 에뮬레이터 REST 로 비우고 읽는다. 에뮬레이터 호출은 화면 단언이 통과한 뒤 시험 본문에서 한다.
import { clearPreregistrations, readPreregistrations } from './emulator'
import { expect, test, ux } from './helpers'
import type { Page } from '@playwright/test'

const EMAIL = 'seller@example.com'

// 가격 안내를 열고 화면이 뜬 것을 본 다음 에뮬레이터를 비운다.
async function openPricing(page: Page) {
  await page.goto('/pricing')
  await expect(page.locator(ux('03.price'))).toBeVisible()
  await clearPreregistrations()
}

// 이메일을 넣고 동의 체크를 원하는 상태로 둔다.
async function fillForm(page: Page, email: string, consent: boolean) {
  const input = page.locator(ux('03.email_input'))
  await expect(input).toBeVisible()
  await input.fill(email)
  const check = page.locator(ux('03.consent_check'))
  await expect(check).toBeVisible()
  await check.setChecked(consent)
}

async function submit(page: Page) {
  const button = page.locator(ux('03.preregister_submit'))
  await expect(button).toBeVisible()
  await button.click()
}

test('TC-market-settlement-check-030 가격 안내가 월 9,900원과 결제 없음을 밝히고 결제 입력이 없다', async ({ page }) => {
  await page.goto('/pricing')

  await expect(page.locator(ux('03.price'))).toContainText('월 9,900원')
  await expect(page.locator(ux('03.prelaunch_note'))).toContainText('유료 기능은 아직 출시 전이라 결제를 받지 않습니다.')
  await expect(page.locator('input')).toHaveCount(2)
  await expect(page.locator(ux('03.email_input'))).toHaveAttribute('type', 'email')
  await expect(page.locator(ux('03.consent_check'))).toHaveAttribute('type', 'checkbox')
  await expect(page.locator('[autocomplete^="cc-"]')).toHaveCount(0)
})

test('TC-market-settlement-check-031 올바른 이메일과 동의로 사전 등록하면 완료 문구와 저장소 1건이 생긴다', async ({ page }) => {
  await openPricing(page)
  await fillForm(page, EMAIL, true)

  await submit(page)

  const done = page.locator(ux('03.done_message'))
  await expect(done).toContainText('사전 등록을 마쳤습니다.')
  await expect(done).toHaveAttribute('role', 'status')
  expect(await readPreregistrations()).toEqual([{ email: EMAIL, consent: true, source: 'pricing' }])
})

test('TC-market-settlement-check-032 이메일 꼴이 틀리면 입력란 옆에 알리고 저장하지 않는다', async ({ page }) => {
  await openPricing(page)
  await fillForm(page, 'abc', true)

  await submit(page)

  await expect(page.locator(ux('03.email_error'))).toContainText('이메일 주소 꼴이 아닙니다.')
  const input = page.locator(ux('03.email_input'))
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toBeFocused()
  expect(await readPreregistrations()).toHaveLength(0)
})

test('TC-market-settlement-check-032 동의에 체크하지 않으면 체크 옆에 알리고 저장하지 않는다', async ({ page }) => {
  await openPricing(page)
  await fillForm(page, EMAIL, false)

  await submit(page)

  await expect(page.locator(ux('03.consent_error'))).toContainText('수집 동의에 체크해야 사전 등록할 수 있습니다.')
  expect(await readPreregistrations()).toHaveLength(0)
})

test('TC-market-settlement-check-033 연결이 끊긴 채 누르면 실패와 다시 시도를 보이고 연결 뒤 다시 시도로 저장된다', async ({ page, context }) => {
  test.setTimeout(60_000)
  await openPricing(page)
  await fillForm(page, EMAIL, true)
  const button = page.locator(ux('03.preregister_submit'))
  await expect(button).toBeVisible()

  await context.setOffline(true)
  await button.click()

  // 구현의 저장 제한 시간 안내(10초)를 고려해 이 단언만 15초까지 기다린다.
  const saveError = page.locator(ux('03.save_error'))
  await expect(saveError).toContainText('저장하지 못했습니다.', { timeout: 15_000 })
  await expect(saveError).toHaveAttribute('role', 'alert')
  const retry = page.locator(ux('03.retry'))
  await expect(retry).toBeVisible()
  await expect(page.locator(ux('03.email_input'))).toHaveValue(EMAIL)
  await expect(page.locator(ux('03.consent_check'))).toBeChecked()

  await context.setOffline(false)
  await retry.click()

  await expect(page.locator(ux('03.done_message'))).toBeVisible()
  expect(await readPreregistrations()).toHaveLength(1)
})
