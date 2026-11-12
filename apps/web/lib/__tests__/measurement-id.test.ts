// @vitest-environment node
// 측정 ID 가 빌드 환경 변수로만 들어오는지 확인한다. next.config.ts 의 env 통과와 소스 안 사용 형태를 본다.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'

const webRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const GATE = 'if (process.env.GA4_MEASUREMENT_ID)'

// 측정 ID 모양 문자열을 이 파일에도 적지 않으려고 조립한다. 소스 훑기가 이 파일도 같은 규칙으로 본다.
const TEST_ID = ['G', 'TEST000000'].join('-')

async function loadEnvFromConfig(): Promise<Record<string, string | undefined>> {
  vi.resetModules()
  const { default: nextConfig } = await import('../../next.config')
  expect(nextConfig.output).toBe('export')
  return nextConfig.env ?? {}
}

// __tests__ 밖의 app·lib·components 소스 파일(.ts·.tsx)을 읽어 경로와 본문을 돌려준다.
function appSources(): { path: string; text: string }[] {
  const sources: { path: string; text: string }[] = []
  for (const dir of ['app', 'lib', 'components']) {
    for (const entry of readdirSync(join(webRoot, dir), { recursive: true, encoding: 'utf8' })) {
      if (!/\.tsx?$/.test(entry) || entry.split('/').includes('__tests__')) continue
      sources.push({ path: `${dir}/${entry}`, text: readFileSync(join(webRoot, dir, entry), 'utf8') })
    }
  }
  return sources
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('측정 ID 는 빌드 환경 변수로만 들어온다', () => {
  it('next.config 의 env 가 환경 변수 값을 그대로 넘긴다', async () => {
    vi.stubEnv('GA4_MEASUREMENT_ID', TEST_ID)

    const env = await loadEnvFromConfig()

    expect(env.GA4_MEASUREMENT_ID).toBe(TEST_ID)
  })

  it('환경 변수가 없으면 next.config 의 env 값이 빈 문자열이다', async () => {
    vi.stubEnv('GA4_MEASUREMENT_ID', undefined)

    const env = await loadEnvFromConfig()

    expect(env.GA4_MEASUREMENT_ID).toBe('')
  })

  it('analytics.ts 가 환경 변수를 읽는 곳은 모두 GA4_MEASUREMENT_ID 속성이다', () => {
    const text = readFileSync(join(webRoot, 'lib', 'analytics.ts'), 'utf8')

    const uses = text.match(/process\.env\S*/g) ?? []

    expect(uses.length).toBeGreaterThan(0)
    expect(uses.every((use) => /^process\.env\.GA4_MEASUREMENT_ID\b/.test(use))).toBe(true)
  })

  it('app·lib·components 소스에 측정 ID 모양의 문자열이 없다', () => {
    const sources = appSources()

    const hits = sources.filter(({ text }) => /G-[A-Z0-9]{6,}/.test(text)).map(({ path }) => path)

    expect(sources.length).toBeGreaterThan(0)
    expect(hits).toEqual([])
  })

  it('googletagmanager 주소는 analytics.ts 의 측정 ID 조건 블록 뒤에만 나온다', () => {
    const withUrl = appSources().filter(({ text }) => text.includes('googletagmanager'))

    expect(withUrl.map(({ path }) => path)).toEqual(['lib/analytics.ts'])
    const text = withUrl[0]?.text ?? ''
    expect(text.indexOf(GATE)).toBeGreaterThanOrEqual(0)
    expect(text.indexOf('googletagmanager')).toBeGreaterThan(text.indexOf(GATE))
  })
})
