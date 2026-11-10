import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// apps/web/ 디렉토리. tsconfig 의 `@/*` → `./*` 별칭과 같은 곳을 가리킨다.
const webRoot = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': webRoot,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // e2e/ 의 `.spec.ts` 는 Playwright 몫이다. 플래그 없는 `vitest run` 이 집어 가지 않게 뺀다.
    // e2e/env/ 의 `.test.ts` 는 vitest 가 도는 환경 확인이다. 인수 시험을 뺀 실행(red-first 검증의 나머지 시험 실행)이
    // 1건 이상 돌아야 해서 남긴다. CIC-0002 명령은 `--exclude 'e2e/**'` 로 이것까지 뺀다.
    exclude: [...configDefaults.exclude, 'e2e/**/*.spec.ts'],
    // 진입 웨이브 동안 단위 시험이 0개라도 CIC-0002 명령이 0 으로 끝나게 한다.
    passWithNoTests: true,
  },
})
