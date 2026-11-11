import { defineConfig, devices } from '@playwright/test'

// CIC-0003 빌드의 SDLC_SITE_URL 과 같은 주소다.
const baseURL = 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: 'e2e',
  // e2e/env/ 의 `.test.ts` 는 vitest 환경 확인이라 Playwright 는 `.spec.ts` 만 돌린다.
  testMatch: '**/*.spec.ts',
  forbidOnly: !!process.env.CI,
  // 사전 등록 시험들이 Firestore 에뮬레이터 하나를 비우고 전체를 읽는다. 파일을 여러 작업자로 나눠 돌리면
  // 다른 파일의 사전 등록 쓰기가 섞여 TC-031 이 2건을 읽는다(2026-11-12 S5 flaky). 그래서 한 작업자로 차례로 돌린다.
  workers: 1,
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // 정적 빌드 out/ 을 띄운다. 빌드는 이 설정 밖(CI 단계 또는 npm run build)에서 먼저 한다.
  webServer: {
    command: 'npx serve out --listen tcp://127.0.0.1:3000',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
