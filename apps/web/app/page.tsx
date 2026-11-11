import type { Metadata } from 'next'
import type { JSX } from 'react'
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, webApplicationJsonLd } from '@/lib/seo'
import UploadScreen from './_upload/upload-screen'

export const metadata: Metadata = pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' })

// JSON-LD 스크립트는 화면 뒤에 넣어 본문의 첫 요소가 전과 같이 main 이게 둔다.
export default function UploadPage(): JSX.Element {
  return (
    <>
      <UploadScreen />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: webApplicationJsonLd() }} />
    </>
  )
}
