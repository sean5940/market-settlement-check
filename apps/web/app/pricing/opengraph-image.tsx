// 이 폴더의 layout.tsx 에서 openGraph 를 내보내면 루트의 공유 이미지가 이어지지 않으므로 같은 이미지를 여기서도 내보낸다.
export { default, alt, size, contentType } from '../opengraph-image'

// 세그먼트 설정은 Next 가 파일에서 직접 읽으므로 다시 내보내지 않고 여기에 적는다.
export const dynamic = 'force-static'
