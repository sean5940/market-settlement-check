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
    // e2e/ 는 Playwright 몫이다. 플래그 없는 `vitest run` 이 집어 가지 않게 뺀다.
    exclude: [...configDefaults.exclude, 'e2e/**'],
    // 진입 웨이브 동안 단위 시험이 0개라도 CIC-0002 명령이 0 으로 끝나게 한다.
    passWithNoTests: true,
  },
})
