// QA 가 vitest.config.ts 를 만들면 이 파일은 읽히지 않는다.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: { passWithNoTests: true },
})
