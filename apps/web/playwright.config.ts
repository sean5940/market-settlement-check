import { defineConfig, devices } from '@playwright/test'

// CIC-0003 빌드의 SDLC_SITE_URL 과 같은 주소다.
const baseURL = 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: 'e2e',
  // e2e/env/ 의 `.test.ts` 는 vitest 환경 확인이라 Playwright 는 `.spec.ts` 만 돌린다.
  testMatch: '**/*.spec.ts',
  forbidOnly: !!process.env.CI,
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
