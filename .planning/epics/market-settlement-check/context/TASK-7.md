# TASK-7 작업 맥락(ADR-0001 2.6 사본)

- 운영 주소는 빌드 환경 변수 `SDLC_SITE_URL` 로 받아 `metadataBase`·canonical·sitemap·robots 에 쓴다.
- 검색 엔진이 본문을 읽는 근거: 세 경로가 빌드 때 정적 HTML 로 렌더된다. `/` 의 HTML 에는 빈 상태 화면(제목 「주문 파일과 정산 파일을 올려 주세요」, 설명, 「어떤 파일을 올리나요」 안내 세 줄, 비전송 안내)이 본문 글로 들어가고 `/pricing` 에는 기능 설명과 요금 문장이 들어간다. 캔버스로 그리지 않는다.
- 산출물을 만드는 주체:
  - 메타 태그·Open Graph: `app/layout.tsx` 와 각 `page.tsx` 의 Next.js `metadata` 내보내기(빌드 단계).
  - schema.org: `/` 에 `WebApplication`(이름·설명·무료 가격) JSON-LD 를 `app/page.tsx` 가 넣는다(빌드 단계). FAQPage 는 두지 않는다. 승인된 화면에 FAQ 화면이 없고 보이지 않는 FAQ 를 구조화 데이터로만 넣으면 본문과 어긋나기 때문이다.
  - sitemap.xml: `app/sitemap.ts`(빌드 단계). `/` 와 `/pricing` 만 넣는다.
  - robots.txt: `app/robots.ts`(빌드 단계). 모두 허용하고 `/result` 만 막으며 sitemap 주소를 적는다. `/result` 페이지는 `noindex` 메타도 단다.
  - llms.txt: `apps/web/public/llms.txt` 정적 파일. 서비스가 하는 일과 파일이 브라우저 밖으로 나가지 않는다는 문장, `/` 와 `/pricing` 상대 경로를 적는다.
  - 개인정보처리방침·운영자 표기 페이지는 S6 가 만든다. 앱은 `privacy/`·`operator/` 경로를 만들지 않는다.
- 스모크가 볼 랜딩 페이지는 `/`(검색어 「스마트스토어 정산 누락」「쿠팡 정산 금액 차이」를 받는 첫 화면)와 `/pricing` 이다.
- 서비스 이름은 「정산 맞춤표」 다(UX-01·02 3절).
