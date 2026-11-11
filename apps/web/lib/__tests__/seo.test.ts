// 사이트 주소 읽기, 페이지별 메타 조립, WebApplication JSON-LD 모양을 확인한다.
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  PRICING_DESCRIPTION,
  PRICING_TITLE,
  SITE_NAME,
  pageMetadata,
  siteUrl,
  webApplicationJsonLd,
} from '@/lib/seo'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('사이트 주소 읽기', () => {
  it('환경 변수가 빈 문자열이면 로컬 개발 주소를 돌려준다', () => {
    vi.stubEnv('SDLC_SITE_URL', '')

    expect(siteUrl()).toBe('http://localhost:3000')
  })

  it('환경 변수 끝의 슬래시는 걷어 낸 주소를 돌려준다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://example.test//')

    expect(siteUrl()).toBe('https://example.test')
  })

  it('환경 변수가 슬래시뿐이면 로컬 개발 주소를 돌려준다', () => {
    vi.stubEnv('SDLC_SITE_URL', '/')

    expect(siteUrl()).toBe('http://localhost:3000')
  })
})

describe('페이지별 메타 조립', () => {
  it('제목과 설명과 경로를 넘기면 title, description, canonical, Open Graph 네 필드가 채워진다', () => {
    const metadata = pageMetadata({ title: '제목 하나', description: '설명 하나', path: '/pricing' })

    expect(metadata.title).toBe('제목 하나')
    expect(metadata.description).toBe('설명 하나')
    expect(metadata.alternates?.canonical).toBe('/pricing')
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title: '제목 하나',
      description: '설명 하나',
      url: '/pricing',
    })
  })

  it('공유 이미지는 확장자가 png 인 경로를 가리킨다', () => {
    const metadata = pageMetadata({ title: '제목 하나', description: '설명 하나', path: '/' })

    expect(metadata.openGraph?.images).toEqual([
      { url: '/og.png', width: 1200, height: 630, alt: SITE_NAME, type: 'image/png' },
    ])
  })

  it('첫 화면과 가격 안내는 제목도 설명도 서로 다르다', () => {
    expect(HOME_TITLE).not.toBe(PRICING_TITLE)
    expect(HOME_DESCRIPTION).not.toBe(PRICING_DESCRIPTION)
  })
})

describe('WebApplication JSON-LD', () => {
  it('파싱하면 WebApplication 이고 이름, 설명, 무료 요금이 들어 있다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://example.test/')

    const data = JSON.parse(webApplicationJsonLd())

    expect(data['@context']).toBe('https://schema.org')
    expect(data['@type']).toBe('WebApplication')
    expect(data.name).toBe(SITE_NAME)
    expect(data.description).toBe(HOME_DESCRIPTION)
    expect(data.url).toBe('https://example.test/')
    expect(data.offers).toEqual({ '@type': 'Offer', price: 0, priceCurrency: 'KRW' })
  })

  it('사이트 주소에 스크립트 종료 태그가 섞여도 문자열에 꺾쇠가 남지 않고 파싱하면 원래 주소로 돌아온다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://example.test/</script>')

    const text = webApplicationJsonLd()

    expect(text).not.toContain('<')
    expect(JSON.parse(text).url).toBe('https://example.test/</script>/')
  })
})
