import { ImageResponse } from 'next/og'
import { SITE_NAME } from '@/lib/seo'

export const dynamic = 'force-static'

export const alt = SITE_NAME
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// 한글 글꼴을 번들할 수 없어 글자 없이 두 파일을 나란히 맞춘 모양만 그린다. 시안이 오면 바꾼다.
export default function OpengraphImage(): ImageResponse {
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
    size,
  )
}
