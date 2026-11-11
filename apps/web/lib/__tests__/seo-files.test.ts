// 사이트맵과 robots 출력, llms.txt 문장이 두 페이지 기준으로 채워졌는지 확인한다.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'

const webRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('sitemap', () => {
  it('사이트 주소가 정해져 있으면 첫 화면과 가격 안내 두 주소만 낸다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://example.test/')

    expect(sitemap().map((entry) => entry.url)).toEqual(['https://example.test/', 'https://example.test/pricing'])
  })
})

describe('robots', () => {
  it('모든 크롤러에게 사이트를 열고 결과 화면만 막은 뒤 사이트맵 주소를 알려 준다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://example.test/')

    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: '/result' },
      sitemap: 'https://example.test/sitemap.xml',
    })
  })
})

describe('llms.txt', () => {
  const text = readFileSync(join(webRoot, 'public', 'llms.txt'), 'utf8')

  it('서비스가 하는 일과 파일이 브라우저 밖으로 나가지 않는다는 문장이 들어 있다', () => {
    expect(text).toContain('주문 건별로 맞춰')
    expect(text).toContain('브라우저 밖으로 나가지 않')
  })

  it('첫 화면과 가격 안내를 상대 경로 링크로 가리킨다', () => {
    expect(text).toContain('](/)')
    expect(text).toContain('](/pricing)')
  })
})
