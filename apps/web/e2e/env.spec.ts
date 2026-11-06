import { expect, test } from '@playwright/test'

// 실행 환경 확인용 시험이다. TC 가 아니다.
// Playwright 는 시험이 0개면 `--list` 도 1 로 끝나므로 TASK-0b 의 TC 가 들어오기 전에도
// 설정이 시험을 찾고 webServer 가 out/ 을 띄우는지 이 한 건으로 확인한다.
test('env: 정적 빌드 out/ 의 첫 화면이 200 으로 열린다', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
})
