import type { Metadata } from 'next'

export const SITE_NAME = '정산 맞춤표'

export const HOME_TITLE = '정산 맞춤표 | 스마트스토어·쿠팡 정산 누락과 금액 차이 찾기'
export const HOME_DESCRIPTION =
  '스마트스토어와 쿠팡의 주문 파일과 정산 파일을 주문 건별로 맞춰 미정산, 공제액 차이, 중복 정산, 주문 없는 정산을 찾습니다. 파일은 이 브라우저 밖으로 나가지 않습니다.'

export const PRICING_TITLE = '요금 안내: 여러 마켓 한 번에, 지난달과 비교 | 정산 맞춤표'
export const PRICING_DESCRIPTION =
  '월 9,900원으로 여러 마켓 파일을 한 번에 맞추고 지난달 결과와 비교하는 유료 기능입니다. 아직 출시 전이라 결제는 받지 않고 사전 등록만 받습니다.'

export const RESULT_TITLE = '대조 결과 | 정산 맞춤표'

// 공유 미리보기 이미지. app/og.png/route.tsx 가 빌드 때 이 경로와 크기로 PNG 를 만든다.
export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: SITE_NAME, type: 'image/png' }

const DEFAULT_SITE_URL = 'http://localhost:3000'

// Next 가 빌드 때 process.env.SDLC_SITE_URL 리터럴을 치환하므로 호출 때마다 이 모양으로 읽는다.
export function siteUrl(): string {
  const trimmed = (process.env.SDLC_SITE_URL ?? '').replace(/\/+$/, '')
  return trimmed === '' ? DEFAULT_SITE_URL : trimmed
}

// path 는 '/' 나 '/pricing' 같은 상대 경로다. 절대 주소는 루트 레이아웃의 metadataBase 가 만든다.
export function pageMetadata(page: { title: string; description: string; path: string }): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title: page.title,
      description: page.description,
      url: page.path,
      images: [OG_IMAGE],
    },
  }
}

// 스크립트 종료 태그가 JSON 문자열에 섞여 들어가지 못하도록 '<' 를 유니코드 이스케이프로 바꾼다.
export function webApplicationJsonLd(): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    description: HOME_DESCRIPTION,
    url: `${siteUrl()}/`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    inLanguage: 'ko',
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' },
  }
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
