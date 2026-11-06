// 비전송 TC 039 (AC-market-settlement-check-039, NFR-market-settlement-check-02).
// 이 시험만 동의 배너의 수락을 눌러 동의한 상태로 돈다. 그래서 거절 상태를 심는 확장 test 가 아니라 기본 test 를 쓴다.
import { test } from '@playwright/test'
import { clearPreregistrations, readPreregistrations } from './emulator'
import { downloadCsv, expect, fmixPair, rowOf, uploadAndReconcile, ux } from './helpers'
import { fmixKey } from '../test/acceptance/fixtures/rows'

const EMAIL = 'seller@example.com'
const EMULATOR_ADDRESS = '127.0.0.1:8080'

interface RecordedRequest {
  url: string
  method: string
  postData: string
}

// 퍼센트 인코딩을 풀어 한글 값도 찾을 수 있게 한다. 잘못된 인코딩이면 원문 그대로 둔다.
function decoded(text: string): string {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

// F-MIX 주문번호 10개와 상품주문번호 10개(키 01~10), 금액 문자열, 상품명 앞머리.
const FORBIDDEN = [
  ...Array.from({ length: 10 }, (_, index) => fmixKey(index + 1).split('|')).flat(),
  '41000',
  '17500',
  '18000',
  '상품-QX7-',
]

test('TC-market-settlement-check-039 파일 올리기부터 CSV 까지 어떤 요청에도 파일 내용이 없다', async ({ page }) => {
  const requests: RecordedRequest[] = []
  page.on('request', (request) => {
    requests.push({ url: request.url(), method: request.method(), postData: request.postData() ?? '' })
  })
  await page.goto('/')
  const accept = page.locator('[data-sdlc-consent=accept]')
  await expect(accept).toBeVisible()
  await accept.click()
  await clearPreregistrations()

  await uploadAndReconcile(page, fmixPair())
  const open = rowOf(page, '02.result_table', '02.row_open', fmixKey(4)).locator(ux('02.row_open'))
  await expect(open).toBeVisible()
  await open.click()
  await expect(page.locator(ux('02.detail_panel'))).toBeVisible()
  const close = page.locator(ux('02.detail_close'))
  await expect(close).toBeVisible()
  await close.click()
  await downloadCsv(page)
  const upsellLink = page.locator(ux('02.upsell_pricing'))
  await expect(upsellLink).toBeVisible()
  await upsellLink.click()
  await expect(page.locator(ux('03.price'))).toBeVisible()
  const emailInput = page.locator(ux('03.email_input'))
  await expect(emailInput).toBeVisible()
  await emailInput.fill(EMAIL)
  const consent = page.locator(ux('03.consent_check'))
  await expect(consent).toBeVisible()
  await consent.check()
  const submit = page.locator(ux('03.preregister_submit'))
  await expect(submit).toBeVisible()
  await submit.click()
  await expect(page.locator(ux('03.done_message'))).toBeVisible()

  expect(requests.length).toBeGreaterThan(0)
  for (const request of requests) {
    const haystack = `${request.url}\n${decoded(request.url)}\n${request.postData}\n${decoded(request.postData)}`
    for (const value of FORBIDDEN) {
      expect(haystack, `${request.method} ${request.url} 에 ${value} 가 있다`).not.toContain(value)
    }
  }
  const writes = requests.filter((request) => request.method === 'POST' || request.method === 'PUT')
  const emulatorWrites = writes.filter((request) => request.url.includes(EMULATOR_ADDRESS))
  expect(emulatorWrites.some((request) => decoded(request.postData).includes(EMAIL))).toBe(true)
  expect(writes.filter((request) => !request.url.includes(EMULATOR_ADDRESS))).toEqual([])
  expect(await readPreregistrations()).toEqual([{ email: EMAIL, consent: true, source: 'pricing' }])
})
