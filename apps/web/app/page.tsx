import type { Metadata } from 'next'
import type { JSX } from 'react'
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, webApplicationJsonLd } from '@/lib/seo'
import UploadScreen from './_upload/upload-screen'

export const metadata: Metadata = pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' })

// JSON-LD 스크립트는 화면 뒤에 넣는다. 화면 시험이 첫 자식에서 main 을 찾을 때 스크립트가 대신 잡히지 않게 하려는 순서다.
export default function UploadPage(): JSX.Element {
  return (
    <>
      <UploadScreen />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: webApplicationJsonLd() }} />
    </>
  )
}
