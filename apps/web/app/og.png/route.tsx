import { ImageResponse } from 'next/og'
import { OG_IMAGE } from '@/lib/seo'

export const dynamic = 'force-static'

// 정적 호스팅은 확장자로 Content-Type 을 정한다. 그래서 공유 이미지를 opengraph-image 파일 규약이 아니라
// 빌드 때 out/og.png 로 떨어지는 경로로 만든다.
// 한글 글꼴을 번들할 수 없어 글자 없이 두 파일을 나란히 맞춘 모양만 그린다. 시안이 오면 바꾼다.
export function GET(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 64,
          background: 'teal',
        }}
      >
        <div style={{ width: 300, height: 380, borderRadius: 24, background: 'white' }} />
        <div style={{ width: 300, height: 380, borderRadius: 24, background: 'white' }} />
      </div>
    ),
    { width: OG_IMAGE.width, height: OG_IMAGE.height },
  )
}
