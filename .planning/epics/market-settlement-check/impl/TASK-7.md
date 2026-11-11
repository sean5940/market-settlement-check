<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-11
last-reviewed: 2026-11-11
status: active
epic-key: market-settlement-check
task-id: TASK-7
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-7.md
  - .planning/epics/market-settlement-check/context/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)

## 판정 요약

- 만드는 것: `SDLC_SITE_URL` 에서 사이트 주소를 읽는 `lib/seo.ts`(메타 조립과 WebApplication JSON-LD), 스텁이던 `sitemap.ts`·`robots.ts`·`llms.txt` 채우기, 세 화면의 `<head>`(title·description·canonical·Open Graph·noindex)와 공유 이미지. 영향 파일은 코드와 시험 13개(수정 5, 신규 8: 시험 3 포함)이고 2절 표의 행 수와 같다. 이 구현 문서까지 세면 `git diff --stat` 의 14개다. batch 5개와 리뷰·검토 반영 커밋. 본문과 Key 는 그대로이고 브라우저 탭 제목과 공유 미리보기만 달라진다.
- 지금 판정할 것(task V·brief 와 다르게 가거나 명세에 없어 정한 것):
  - (1) V1 명령 꼴이 다르다. `seo_static.py` 는 `--base-url` 이 필수이고 FAQPage 가 없으면 기본 호출에서 `faq_missing` ERROR 를 낸다. 스크립트에 `--no-faq` 가 이미 있어 Notes 의 blocked 조건("FAQPage 없음을 ERROR 로 냄")이 아니라고 판정했다. 그래서 V1 은 `python3 ~/.ai-config/scripts/sdlc/seo_static.py out --base-url https://example.test --no-faq` 로 돌린다(task V1 원문 위치: 4절 V1).
  - (2) V1 의 "0건" 은 이 task 만으로 닿지 않는다. 같은 스크립트가 첫 화면 바닥의 `/privacy`·`/operator` 링크를 요구해 `legal_link_missing` 1건이 남는다. 바닥 링크는 이 task 의 명시적 제외(2절 non-goals, TASK-8 몫)다. 이 task 의 통과 기준을 "`legal_link_missing` 하나만 남고 나머지 코드는 0건"으로 둔다. 완전한 0건은 바닥 링크가 들어간 뒤에 닿는다(원문 위치: 4절 V1 "0건(ERROR 0, 종료 0)").
  - (3) `og:image` 는 task V2 목록에 없지만 `seo_static` 의 `og_missing` 이 요구한다. `app/og.png/route.tsx` 로 PNG 를 빌드 때 `out/og.png` 로 만들고 `pageMetadata` 가 `openGraph.images` 로 가리킨다. 처음에는 `app/opengraph-image.tsx` 파일 규약을 썼는데 산출물이 확장자 없는 `out/opengraph-image` 라 정적 호스팅(Firebase Hosting)이 PNG 로 내려 주지 않아 바꿨다(6절 「검토 지적 재작업」). 한글 글꼴을 번들할 수 없어 글자 없는 도형으로 둔다. 시안이 없다(미결 사안).
  - (4) task 2절은 `app/page.tsx`·`app/pricing/page.tsx`·`app/result/page.tsx` 에 메타를 단다고 적었다. 세 파일은 `'use client'` 라 `metadata` 를 내보낼 수 없다. 첫 화면은 JSON-LD 도 `/` 에만 들어가야 해서 `page.tsx` 를 서버 컴포넌트로 바꾸고 기존 본문을 `app/_upload/upload-screen.tsx` 로 옮긴다. 가격 안내와 결과 화면은 같은 폴더에 `layout.tsx` 를 새로 두어 메타를 달고 두 `page.tsx` 는 건드리지 않는다. 시험이 `@/app/pricing/page` 를 직접 import 한다.
  - (5) 사이트 주소 환경 변수가 비어 있으면 `http://localhost:3000` 으로 대신한다. S6 배포 빌드가 이 값을 빠뜨리면 `seo_static` 의 `sitemap_base_mismatch` 가 잡는다.
  - (6) JSON-LD `offers.price` 는 숫자 `0` 으로 두고 `priceCurrency` 는 `KRW` 로 둔다.
  - (7) 탭 제목 문구를 정했다: 첫 화면 `정산 맞춤표 | 스마트스토어·쿠팡 정산 누락과 금액 차이 찾기`, 가격 안내 `요금 안내: 여러 마켓 한 번에, 지난달과 비교 | 정산 맞춤표`, 결과 `대조 결과 | 정산 맞춤표`. 검색어 두 개(「스마트스토어 정산 누락」「쿠팡 정산 금액 차이」)에 맞춘 문구다.
  - (8) 눈에 보이는 화면: 세 화면의 본문·배치·Key·문구는 달라지지 않는다. 달라지는 것은 브라우저 탭 제목과 공유 미리보기뿐이다. 화면 캡처 대조는 필요 없고 TC 001·030·041 이 그대로 green 인지가 회귀 판정이다.
- 남은 위험: `seo_static.py` 와 Playwright 는 무인 워커의 Bash 허용 목록 밖이라 워커가 못 돌린다. 워커는 `out/` 파일을 직접 읽어 같은 항목을 대신 확인하고 V1 명령과 TC-041·001·030 은 오케스트레이터나 PR CI 가 돌린다. 공유 이미지는 `app/og.png/route.tsx` 가 `output: 'export'` 빌드에서 `out/og.png` 로 만들어지는 것을 확인했다(6절). PR CI 세 job 은 GitHub 계정 결제 문제로 시작되지 못해 TC-041·001·030 을 돌린 기록이 없다(6절 「검토 지적 재작업 2」). `~/.ai-config/stacks/nextjs/*.md` 는 파일이 하나도 없어 읽지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 공유 이미지(Open Graph) 시안이 없고 지금은 글자 없는 도형이다 | 디자이너(S3) | 시안을 받아 `app/og.png/route.tsx` 를 바꾸거나 `public/og.png` 정적 파일로 교체한다 |
| V1 완전 0건은 `/privacy`·`/operator` 바닥 링크(TASK-8)가 들어간 뒤에 닿는다 | 오케스트레이터 | TASK-8 머지 뒤 V1 명령을 다시 돌려 ERROR 0 을 확인한다 |

## 1. 가정·전제

- A1: 컨테이너 판단. 이 task 는 새 화면을 띄우지 않는다. 메타는 기존 세 라우트의 `<head>` 에 붙는다.
- A2: 사이트 주소는 `lib/seo.ts` 의 `siteUrl()` 이 호출할 때마다 `process.env.SDLC_SITE_URL` 리터럴로 읽는다. 끝의 `/` 는 걷는다. 비어 있으면 `http://localhost:3000` 이다. Next 가 `next.config.ts` 의 `env` 로 이 리터럴을 빌드 때 치환하고 시험은 런타임에 `vi.stubEnv` 로 값을 바꾼다(TASK-6 의 측정 ID 와 같은 모양).
- A3: 제목은 템플릿(`title.template`)을 쓰지 않고 페이지마다 완성된 문자열을 넘긴다. Open Graph 제목이 템플릿을 거치는지에 기대지 않으려는 선택이다. `pageMetadata({ title, description, path })` 가 `title`·`description`·`alternates.canonical`·`openGraph`(type website, locale ko_KR, siteName, title, description, url, images)를 만든다. `images` 는 `OG_IMAGE`(`/og.png`, 1200x630, image/png) 하나다. `path` 는 `/` 나 `/pricing` 이고 절대 주소는 루트 레이아웃의 `metadataBase` 가 만든다.
- A4: 설명 문구는 화면에 실제 있는 말만 쓴다. 첫 화면은 두 파일을 건별로 맞춰 미정산·공제액 차이·중복 정산·주문 없는 정산을 찾는다는 문장과 파일이 브라우저 밖으로 나가지 않는다는 문장이다. 가격 안내는 `월 9,900원` 과 출시 전이라 결제를 받지 않고 사전 등록을 받는다는 문장이다. 두 설명은 서로 달라야 한다(`page_description_duplicate`).
- A5: JSON-LD 는 `app/page.tsx` 가 `<script type="application/ld+json">` 으로 넣는다. 본문은 `webApplicationJsonLd()` 가 만든 문자열이고 `<` 를 `<` 로 바꿔 스크립트 종료 태그 주입을 막는다. 필드는 `@context`·`@type`(WebApplication)·`name`·`description`·`url`·`applicationCategory`(BusinessApplication)·`operatingSystem`(Any)·`inLanguage`(ko)·`offers`(Offer, price 0, priceCurrency KRW)다. FAQPage 는 두지 않는다.
- A6: `/result` 는 `app/result/layout.tsx` 가 `robots: { index: false, follow: false }` 를 단다. `robots.ts` 는 `/result` 를 막는다. 막힌 쪽은 크롤러가 noindex 를 읽지 못하는 한계가 있지만 ADR-0001 2.6 이 둘 다 정했으므로 따른다.
- A7: `robots.ts` 규칙은 `{ userAgent: '*', allow: '/', disallow: '/result' }` 와 `sitemap: ${siteUrl()}/sitemap.xml` 이다. `sitemap.ts` 는 `${siteUrl()}/` 와 `${siteUrl()}/pricing` 두 항목만 낸다.
- A8: `llms.txt` 는 llms.txt 관례(제목 한 줄, 인용문 요약, 링크 목록)로 쓴다. 내용: 서비스가 하는 일, 파일이 이 브라우저 밖으로 나가지 않는다는 문장, `/` 와 `/pricing` 상대 경로 링크와 각 한 줄 설명.
- A9: 새 파일은 hex·`rgb()` 색을 쓰지 않는다. `ui_lint.py` 가 `.tsx` 의 `raw_color` 로 잡는다. 공유 이미지는 이름 색(`teal`·`white` 등)만 쓴다. 문구가 들어 있는 `.tsx` 도 만들지 않아 문구 검사에 걸릴 것이 없다(문구는 `lib/seo.ts` 에 둔다).
- A10: Twitter 카드 메타는 코드에서 따로 선언하지 않는다. task 범위가 Open Graph 까지다. 다만 Next 가 Open Graph 이미지에서 `twitter:card`·`twitter:title`·`twitter:description`·`twitter:image` 를 스스로 만들어 `out/index.html`·`out/pricing.html` 에는 이 메타가 들어 있다(처음에 "만들지 않는다"고만 적어 산출물과 어긋났다).

## 2. 영향 파일

qmd 색인이 0건이고 graphify 그래프 파일이 worktree 에 없어 Read·Glob·Grep 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/seo.ts` | 신규 | `siteUrl()`·`SITE_NAME`·페이지별 제목과 설명·`pageMetadata`·`webApplicationJsonLd` (batch 1) | read |
| `apps/web/lib/__tests__/seo.test.ts` | 신규 | 주소 빈값·끝 슬래시, 메타 필드, JSON-LD 모양, 두 설명 구분 (batch 1) | read |
| `apps/web/app/sitemap.ts` | 수정 | 스텁 `[]` 를 두 페이지로 채운다 (batch 2) | read |
| `apps/web/app/robots.ts` | 수정 | 스텁 `{ userAgent: '*' }` 에 allow·disallow·sitemap 을 더한다 (batch 2) | read |
| `apps/web/public/llms.txt` | 수정 | 스텁 한 줄을 서비스 설명으로 바꾼다 (batch 2) | read |
| `apps/web/lib/__tests__/seo-files.test.ts` | 신규 | `sitemap()`·`robots()` 출력과 `llms.txt` 문장 단언 (batch 2) | read |
| `apps/web/app/layout.tsx` | 수정 | `metadata` 에 `metadataBase`·기본 제목·`applicationName` (화면 아님, batch 3) | read |
| `apps/web/app/page.tsx` | 수정 | `'use client'` 본문을 걷어내고 `metadata`·JSON-LD 를 내는 서버 컴포넌트로 교체 (batch 3) | read |
| `apps/web/app/_upload/upload-screen.tsx` | 신규 | 기존 `page.tsx` 본문을 그대로 옮긴 클라이언트 컴포넌트 `UploadScreen` (batch 3) | read |
| `apps/web/app/pricing/layout.tsx` | 신규 | 가격 안내 메타(제목·설명·canonical·Open Graph) (batch 4) | read |
| `apps/web/app/result/layout.tsx` | 신규 | `/result` noindex 와 제목 (batch 4) | read |
| `apps/web/app/og.png/route.tsx` | 신규 | 빌드 때 `out/og.png` 로 만드는 공유 이미지 (batch 5 의 `app/opengraph-image.tsx`·`app/pricing/opengraph-image.tsx` 를 검토 지적 재작업에서 이 파일로 바꿨다) | read |
| `apps/web/lib/__tests__/seo-pages.test.ts` | 신규 | 화면별 메타의 경로와 색인 여부 단언 (리뷰 반영) | read |

**손대지 말 것**: `apps/web/app/pricing/page.tsx`·`apps/web/app/result/page.tsx`(client 컴포넌트 그대로이고 시험이 import 한다). 화면 문구와 Key(`_upload/keys.ts`·`pricing/_pricing/keys.ts`·`result/_result/keys.ts`; TC-001·030 이 같은 문구를 본다). 동의 배너와 이벤트(`components/consent-banner.tsx`·`lib/analytics*.ts`; TASK-6). `apps/web/test/acceptance/harness.tsx` 는 `@/app/page` 의 default 를 컴포넌트로 쓰므로 default export 이름 계약(함수 하나)을 바꾸지 않는다. 바닥 법적 링크와 `privacy/`·`operator/` 경로는 만들지 않는다.

## 3. Commit 로드맵

각 batch 끝에 `cd apps/web && npx tsc --noEmit && npx eslint .` 를 돌린다. 메시지 끝줄은 `Refs: TASK-market-settlement-check-7` 과 세션 지시의 `Co-Authored-By` 줄이다(앞선 커밋의 꼴).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 사이트 주소·메타·JSON-LD 조립 함수. 메시지: `feat(web): 사이트 주소와 페이지별 메타·JSON-LD 를 만드는 함수를 둔다` | `apps/web/lib/seo.ts` `apps/web/lib/__tests__/seo.test.ts` | `cd apps/web && npx vitest run lib/__tests__/seo.test.ts`. 결함 종류 null 빈값·경계(환경 변수 빈 문자열, 끝 슬래시)를 새로 쓰므로 새 시험 파일이 있다 |
| 2 | sitemap·robots·llms.txt. 메시지: `feat(web): sitemap·robots·llms.txt 를 두 페이지 기준으로 채운다` | `apps/web/app/sitemap.ts` `apps/web/app/robots.ts` `apps/web/public/llms.txt` `apps/web/lib/__tests__/seo-files.test.ts` | `cd apps/web && npx vitest run lib/__tests__/seo-files.test.ts`. 이어서 `SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 `out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 를 Read 로 확인 |
| 3 | 첫 화면 메타와 JSON-LD(화면 변화 없음). 메시지: `feat(web): 첫 화면에 메타와 WebApplication JSON-LD 를 단다` | `apps/web/app/layout.tsx` `apps/web/app/page.tsx` `apps/web/app/_upload/upload-screen.tsx` | 빌드 뒤 `out/index.html` 을 Grep 으로 확인(제목·설명·canonical·og:title·og:description·og:url·`WebApplication`·`"price":0`·빈 화면 제목 글). `npx vitest run` 전체가 green 그대로 |
| 4 | 가격 안내 메타와 결과 noindex. 메시지: `feat(web): 가격 안내에 자기 메타를 달고 결과 화면은 색인에서 뺀다` | `apps/web/app/pricing/layout.tsx` `apps/web/app/result/layout.tsx` | 빌드 뒤 `out/pricing.html` 에 제목·설명·canonical, `out/result.html` 에 `noindex`. `npx vitest run` 전체가 green 그대로 |
| 5 | 공유 이미지. 메시지: `feat(web): 공유 미리보기용 Open Graph 이미지를 만든다` | `apps/web/app/opengraph-image.tsx` | 빌드가 되고 `out/index.html`·`out/pricing.html` 에 `og:image` 가 있다. 이어서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` |

batch 3 작업 순서: (a) `app/_upload/upload-screen.tsx` 를 `Write` 로 만든다. 기존 `app/page.tsx` 전체를 문자 그대로 옮기고 바꾸는 곳은 둘이다. `./_upload/` 로 시작하던 import 를 `./` 로 고치고 `export default function UploadPage` 를 `UploadScreen` 으로 바꾼다. `git mv` 는 허용 목록 밖이다. (b) `app/page.tsx` 를 `Write` 로 서버 컴포넌트로 덮어쓴다. (c) 옮긴 파일을 `git add` 한 뒤 `git diff --cached -M --stat` 로 `page.tsx` 본문이 거의 그대로 옮겨졌는지 본다.

batch 5 행의 `apps/web/app/opengraph-image.tsx` 는 처음 계획이다. 검토 지적 재작업에서 `apps/web/app/og.png/route.tsx` 로 바꿨고 지금 저장소에 `opengraph-image` 파일은 없다(2절 표가 지금 상태다).

batch 5 뒤에 워커가 「6. 자가검증 기록」을 채워 `docs(planning)` 커밋 하나를 더 만든다(앞선 task 와 같은 순서).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py out --base-url https://example.test --no-faq` 를 `SDLC_SITE_URL=https://example.test` 로 빌드한 `out/` 에 돌린다. 단언: 찾은 것이 `legal_link_missing` 1건뿐(판정 요약 (2)). 워커는 이 명령을 못 돌려 `out/` 직접 확인(batch 2~5)으로 `sitemap_*`·`robots_*`·`llms_missing`·`title_*`·`description_missing`·`og_missing`·`jsonld_missing`·`static_text_empty`·`page_*` 각 항목을 대신 본다. 명령 실행은 오케스트레이터 | `cd apps/web && SDLC_SITE_URL=https://example.test npm run build && python3 ~/.ai-config/scripts/sdlc/seo_static.py out` 가 찾는 것이 0건(ERROR 0, 종료 0)이다. 인자 꼴이 다르면 스크립트 도움말 꼴로 같은 `out/` 을 넘긴다. |
| V2 | 1, 3, 4 | unit | `lib/__tests__/seo.test.ts`: `pageMetadata` 가 title·description·canonical·og 네 필드를 내고 `webApplicationJsonLd()` 를 파싱하면 `@type` WebApplication·이름·설명·`offers.price` 0 이다. 첫 화면과 가격 안내의 제목·설명이 서로 다르다 | `out/index.html` 에 `<title>`·`meta name="description"`·`og:title`·`og:description`·`og:url`·canonical 이 있고 `application/ld+json` 의 `@type` 이 `WebApplication`(이름·설명·`offers.price` 0)이다. `out/pricing.html`(또는 `out/pricing/index.html`)에 자기 title·description·canonical 이 있다. `/result` HTML 에 `noindex` 메타가 있다. |
| V2 | 3, 4, 5 | static | `SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 Grep 으로 `out/index.html`(여섯 메타와 JSON-LD `@type`·`price`)·`out/pricing.html`(title·description·canonical)·`out/result.html`(`noindex`)를 확인 | `out/index.html` 에 `<title>`·`meta name="description"`·`og:title`·`og:description`·`og:url`·canonical 이 있고 `application/ld+json` 의 `@type` 이 `WebApplication`(이름·설명·`offers.price` 0)이다. `out/pricing.html`(또는 `out/pricing/index.html`)에 자기 title·description·canonical 이 있다. `/result` HTML 에 `noindex` 메타가 있다. |
| V3 | 2 | unit | `lib/__tests__/seo-files.test.ts`: `SDLC_SITE_URL=https://example.test` 를 `vi.stubEnv` 로 넣고 `sitemap()` 이 `https://example.test/` 와 `https://example.test/pricing` 둘뿐이다. `robots()` 가 allow `/`·disallow `/result`·sitemap `https://example.test/sitemap.xml` 이다. `public/llms.txt` 에 서비스 설명·브라우저 밖으로 나가지 않는다는 문장·`/` 와 `/pricing` 이 있다 | `out/sitemap.xml` 의 `<loc>` 가 `https://example.test/` 와 `https://example.test/pricing` 둘뿐이다. `out/robots.txt` 가 모두 허용하고 `Disallow: /result` 와 `Sitemap: https://example.test/sitemap.xml` 줄을 가진다. `out/llms.txt` 에 서비스가 하는 일, 파일이 브라우저 밖으로 나가지 않는다는 문장, `/` 와 `/pricing` 상대 경로가 있다. |
| V3 | 2, 5 | static | ci.invalid 빌드 뒤 `out/sitemap.xml` 의 `<loc>` 가 `https://ci.invalid/`·`https://ci.invalid/pricing` 둘, `out/robots.txt` 의 `Disallow: /result`·`Sitemap:` 줄, `out/llms.txt` 문장을 Read 로 확인 | `out/sitemap.xml` 의 `<loc>` 가 `https://example.test/` 와 `https://example.test/pricing` 둘뿐이다. `out/robots.txt` 가 모두 허용하고 `Disallow: /result` 와 `Sitemap: https://example.test/sitemap.xml` 줄을 가진다. `out/llms.txt` 에 서비스가 하는 일, 파일이 브라우저 밖으로 나가지 않는다는 문장, `/` 와 `/pricing` 상대 경로가 있다. |
| V4 | 5 | integration | `cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test -g 'TC-market-settlement-check-0(...)'"`(TASK-3 N절과 같은 형식. 괄호 안 정규식 선택지는 001·030·041 세 개이고 표 구분자와 겹쳐 풀어 적었다). 워커는 못 돌려 오케스트레이터나 PR CI(CIC-0003)가 돌린다 | [integration] TC-market-settlement-check-041 이 green 이다(명령은 TASK-3 N절. 메타·JSON-LD 를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3·4 가 받은 TC 001·030 도 green 그대로이고, 빈 화면 제목이 HTML 본문 글로 들어 있다(`grep -c "주문 파일과 정산 파일을 올려 주세요" apps/web/out/index.html` 1 이상). |
| V4 | 3, 5 | static | ci.invalid 빌드 뒤 Grep 도구(count)로 `out/index.html` 에서 「주문 파일과 정산 파일을 올려 주세요」 를 센다. 단언: 1 이상(워커 Bash 는 `grep` 을 막아 같은 일을 Grep 도구로 한다) | [integration] TC-market-settlement-check-041 이 green 이다(명령은 TASK-3 N절. 메타·JSON-LD 를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3·4 가 받은 TC 001·030 도 green 그대로이고, 빈 화면 제목이 HTML 본문 글로 들어 있다(`grep -c "주문 파일과 정산 파일을 올려 주세요" apps/web/out/index.html` 1 이상). |
| V5 | 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(npm ci·tsc·eslint·vitest(acceptance·e2e 제외)·build). 이어서 `out/index.html`·`out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 넷이 있는지 Glob 으로 확인 | [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 성공하고 `SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 CIC-0001 산출물 넷이 있다. |

## 5. 리스크·트레이드오프

- 리스크: 첫 화면 `page.tsx` 를 서버 컴포넌트로 바꾼다. 하네스(`test/acceptance/harness.tsx:152`)가 이 default 를 렌더하므로 JSON-LD `<script>` 가 앞에 하나 붙은 채로 화면 시험이 돈다. 시험이 `main` 의 첫 자식이나 `container.firstChild` 에 기대면 깨진다. 대응: batch 3 에서 `npx vitest run` 전체를 돌리고 `test/acceptance` 도 `cd apps/web && npx vitest run test/acceptance` 로 한 번 돌려 본다(CIC-0003 가 돌리는 명령이다). 깨지면 스크립트 위치를 옮겨 맞추지 않고 그 시험의 선택자가 첫 자식에 기댄 곳을 먼저 확인한다.
- 리스크: 공용 심볼 fan-in. 바뀌는 export 는 `app/page.tsx` 의 default 하나이고 호출처는 `test/acceptance/harness.tsx:152` 뿐이다(Grep, 호출처 1건). 대조군으로 같은 질의를 `@/app/pricing/page` 에 돌리면 pricing 시험 3개와 하네스가 잡혀 질의가 작동함을 확인했다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없다(`graphify explain` 이 파일 없음 오류). `layout.tsx` 의 `metadata` 내보내기는 Next 가 읽을 뿐 import 하는 코드가 없다.
- 리스크: 자식 세그먼트가 `openGraph` 를 내보내면 부모 값이 통째로 바뀌고 부모 폴더의 `opengraph-image` 가 이어지지 않을 수 있다. 가격 안내 `og:image` 가 빠질 수 있다. 대응: batch 5 빌드 뒤 `out/pricing.html` 의 `og:image` 를 확인하고 없으면 `apps/web/app/pricing/opengraph-image.tsx` 를 만들어 `export { default, alt, size, contentType } from '../opengraph-image'` 로 이어 준다(이 파일을 batch 5 포함 파일에 더한다).
- 리스크: `opengraph-image.tsx`(`ImageResponse`)가 `output: 'export'` 빌드에서 실패하거나 한글 글꼴이 없다. 대응: 글자를 쓰지 않는다. 빌드가 실패하면 파일을 되돌리고 `public/og.svg` 를 만들어 `pageMetadata` 의 `openGraph.images` 로 가리킨다. SVG 는 일부 공유 서비스가 그리지 못하므로 그 경우 판정 요약 미결 사안의 시안 항목에 "PNG 필요"를 덧붙이고 batch 5 를 이 대안으로 닫는다.
- 위 두 리스크의 결과: `opengraph-image` 파일 규약은 빌드는 됐지만 확장자 없는 파일을 내서 쓰지 않기로 했다. 지금은 `pageMetadata` 가 `openGraph.images` 로 `/og.png` 를 직접 가리켜서 가격 안내도 같은 이미지를 받는다. 부모 값이 이어지는지에 기대는 곳과 SVG 대안은 남아 있지 않다.
- 리스크: 설명 문구의 `월 9,900원` 과 출시 전 문장이 `pricing/page.tsx` 에 하드코딩된 값과 따로 산다. 가격이 바뀌면 두 곳을 같이 고쳐야 한다. 대응: 이 task 는 문구를 공유 상수로 묶지 않는다(화면 파일을 안 건드리는 원칙이 우선). Notes 에 남긴다.
- 리스크: 환경 변수 누락 시 localhost 주소가 sitemap·canonical 에 들어간다. 대응: S6 의 `seo_static --base-url` 이 `sitemap_base_mismatch` 로 잡는다.
- 리스크: `seo_static` 의 본문 200자 검사(`static_text_empty`)는 첫 화면 빈 상태 글자 수에 기댄다. 제목·설명·세 줄 안내·비전송 안내·드롭 영역 문구를 합치면 200자를 넘는다고 읽히지만 정확한 수는 빌드 산출물로만 안다. 대응: batch 3 빌드 뒤 `out/index.html` 의 본문 글을 직접 읽고 모자라면 미결 사안으로 올린다(문구를 임의로 늘리지 않는다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 부분 충족 · unit apps/web/lib/__tests__/seo.test.ts (batch 1 몫인 pageMetadata 네 필드·JSON-LD 모양·두 설명 구분만. 나머지는 batch 3·4 와 static 게이트 몫이라 not-yet) | skip: 신규 파일이고 기존 export 의 signature·이름을 바꾸지 않음. 그래프 파일 없음 | 판별자 둘을 동시에 틀리게 바꿔 red 확인: 빈값 폴백 제거(빈 문자열·슬래시뿐 케이스 2개 실패)와 `<` 이스케이프 제거(꺾쇠 케이스 1개 실패). 3개 실패 뒤 Edit 로 되돌려 green 복귀 | 테스트: apps/web/lib/__tests__/seo.test.ts ← V2 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 4개는 메타·JSON-LD 모양 단언이라 다섯 종류 밖이고 V2 가 직접 요구)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit apps/web/lib/__tests__/seo-files.test.ts (sitemap 두 주소·robots 규칙과 sitemap 줄·llms.txt 문장) 4개 green. V3 static 은 ci.invalid 빌드 뒤 out/sitemap.xml·robots.txt·llms.txt 를 Read 로 확인해 충족(`<loc>` 둘뿐, `Disallow: /result`, `Sitemap: https://ci.invalid/sitemap.xml`, 서비스 설명·브라우저 밖 문장·`/`·`/pricing` 링크). V1 은 batch 5 몫이라 not-yet | skip: sitemap·robots 기본 내보내기는 Next 가 읽을 뿐 import 하는 코드가 없고 signature 는 그대로(반환 내용만 채움). 그래프 파일 없음, graphify MCP 연결 실패 | 판별자 셋을 동시에 틀리게 바꿔 red 확인: sitemap 에서 `/pricing` 제거, robots 에서 `disallow` 제거, llms.txt 의 브라우저 밖 문장을 바꿈. 3개 실패 뒤 Edit 로 되돌려 green 복귀 | 테스트: apps/web/lib/__tests__/seo-files.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (사이트맵 주소 목록·robots 규칙·llms.txt 문장 단언이라 다섯 종류 밖이고 V3 가 직접 요구)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 부분 충족 · static Grep `out/index.html`(ci.invalid 빌드): `<title>`·`meta name="description"`·canonical `https://ci.invalid`·og:title·og:description·og:url `https://ci.invalid`·`application/ld+json` 의 `"@type":"WebApplication"`·이름·설명·`"price":0` 확인. unit `lib/__tests__/seo.test.ts` 는 전체 게이트 vitest 에서 green. 가격 안내·결과 몫은 batch 4 라 not-yet<br>V4 부분 충족 · static Grep 으로 `out/index.html` 의 「주문 파일과 정산 파일을 올려 주세요」 1건 이상, `<h1` 1건. integration(TC 001·030·041)은 워커가 못 돌려 not-yet(오케스트레이터·PR CI 몫)<br>전체 게이트 `gate_verify.sh` green(tsc·eslint·vitest·build) | skip: 바뀐 export 는 `app/page.tsx` 의 default 하나(이름만 그대로 `UploadPage`, signature 같음)이고 Grep 으로 호출처 `test/acceptance/harness.tsx:152` 1건. 대조군 `@/app/pricing/page` 는 하네스 1건이 잡혀 질의가 작동함. graphify MCP 연결 실패·그래프 파일 없음 | 안 돌림: 이 batch 에 새 테스트가 없다. 판정 분기를 새로 쓰지 않고 메타 객체와 스크립트를 화면에 붙이기만 했다. 확인은 빌드 산출물 Grep 으로 했다 | 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다. `upload-screen.tsx` 는 기존 본문을 그대로 옮겼고(`git diff --no-index` 로 import 경로 7줄과 함수 이름 1줄만 다름을 확인) `page.tsx`·`layout.tsx` 는 batch 1 함수를 부르는 선언뿐이다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 부분 충족 · static Grep(ci.invalid 빌드): `out/pricing.html` 에 자기 `<title>`(요금 안내…)·`meta name="description"`(월 9,900원…)·canonical `https://ci.invalid/pricing`·og:title·og:description·og:url `https://ci.invalid/pricing`, `<h1` 1건. `out/result.html` 에 `<title>대조 결과 \| 정산 맞춤표</title>`·`<meta name="robots" content="noindex, nofollow"`. 회귀: `out/index.html` 의 title·canonical `https://ci.invalid`·`"@type":"WebApplication"` 이 batch 3 그대로이고 가격 안내 제목·설명이 첫 화면 것과 다르다. unit `lib/__tests__/seo.test.ts` 는 전체 게이트 vitest 에서 green. og:image 몫은 batch 5 라 not-yet<br>전체 게이트 `gate_verify.sh` green(tsc·eslint·vitest·build) | skip: 신규 layout 두 개의 `metadata`·default 내보내기는 Next 가 읽을 뿐 import 하는 코드가 없고 기존 export 의 signature·이름을 바꾸지 않음. graphify MCP 연결 실패·그래프 파일 없음 | 판별자 둘을 동시에 틀리게 바꿔 전체 게이트 빌드 뒤 Grep 으로 red 확인: pricing `path` 를 `/` 로 바꾸자 canonical 이 `https://ci.invalid` 로, result `robots` 를 `index: true, follow: true` 로 바꾸자 `content="index, follow"` 로 나왔다. Edit 로 되돌리고 전체 게이트 green 과 원래 Grep 결과 복귀 | 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다. 두 레이아웃은 batch 1 상수와 `pageMetadata` 를 부르는 메타 선언과 children 을 그대로 돌려주는 함수뿐이고 분기가 없다. 확인은 빌드 산출물 Grep 으로 했다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (처음 쓴 "이 레이아웃이 대신 단다" 를 "메타는 이 레이아웃에서 내보낸다" 로 고침) |
| 5 | V1 부분 충족 · static Grep·Glob(ci.invalid 빌드): `og_missing` 몫인 `og:image` 가 `out/index.html`(`https://ci.invalid/opengraph-image?…`)과 `out/pricing.html`(`https://ci.invalid/pricing/opengraph-image?…`)에 있고 둘 다 `og:image:type` image/png·`width` 1200·`height` 630·`alt` 정산 맞춤표. 가리키는 파일 `out/opengraph-image`·`out/pricing/opengraph-image` 가 있고 Read 로 1200x630 PNG 임을 확인. `seo_static.py` 명령 실행은 워커 Bash 밖이라 not-yet(오케스트레이터 몫)<br>V2 충족 · static Grep: `out/index.html` 의 title·canonical·og:title·og:description·og:url `https://ci.invalid`·`"@type":"WebApplication"`·`"price":0`, `out/pricing.html` 의 title·description·canonical `https://ci.invalid/pricing`, `out/result.html` 의 `noindex, nofollow` 가 batch 3·4 그대로. unit 은 전체 게이트 vitest green<br>V3 static 충족 · `out/sitemap.xml` 의 `<loc>` 가 `https://ci.invalid/`·`https://ci.invalid/pricing` 둘뿐(공유 이미지가 섞이지 않음)<br>V4 부분 충족 · static Grep 으로 「주문 파일과 정산 파일을 올려 주세요」 1건 이상. integration(TC 001·030·041)은 워커가 못 돌려 not-yet<br>V5 충족 · static `gate_verify.sh` green(npm ci·tsc·eslint·vitest·build), Glob 으로 `out/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 넷 확인<br>`ui_lint.py apps/web` 출력 없이 종료 0 | skip: 신규 파일 두 개의 default·`alt`·`size`·`contentType`·`dynamic` 은 Next 가 읽을 뿐 import 하는 코드는 `pricing/opengraph-image.tsx` 의 재내보내기 하나다. 기존 export 의 signature·이름을 바꾸지 않음. graphify MCP 연결 실패·그래프 파일 없음 | 판별자 둘의 red 를 빌드 산출물로 확인: 루트 파일이 없던 batch 4 빌드에는 `og:image` 가 없었고, 루트 파일만 둔 첫 빌드에서 `out/pricing.html` 의 `og:image` Grep 이 0건이었다. 가격 안내 재내보내기를 더한 뒤 같은 Grep 이 1건으로 바뀌었다 | 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다. 두 파일은 분기 없는 이미지 그리기와 상수 재내보내기뿐이고 렌더 결과(색·모양)를 단언하는 시험은 「쓰지 않는 것」에 든다. 확인은 빌드 산출물 Grep·Glob 과 PNG Read 로 했다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (처음 쓴 "layout.tsx 가 openGraph 를 내보내면" 을 "이 폴더의 layout.tsx 에서 openGraph 를 내보내면" 으로 고침) |
| 리뷰 반영 | V2 충족 보강 · unit apps/web/lib/__tests__/seo-pages.test.ts 3개 green(첫 화면·가격 안내의 canonical 과 og:url 경로, 결과 화면 noindex). 사전 리뷰가 "레이아웃의 경로와 noindex 가 바뀌어도 시험이 통과한다"고 짚어 더했다. `page.tsx` 주석의 틀린 근거(첫 자식에 기대는 화면 시험은 없다)도 고쳤다<br>V1 미확인 · `seo_static.py` 는 무인 워커 Bash 에서 거부됐다. 리뷰어가 `out/` 을 스크립트 항목별로 대조했고 걸릴 것은 `legal_link_missing` 하나로 본다<br>화면 확인 미확인 · `web_shot.py` 가 `playwright 를 대상 저장소에서 찾지 못했다` 로 실패했다(`WEB_SHOT_RESULT=fail shots=0`)<br>전체 게이트 `gate_verify.sh` green | skip: 새 시험 파일만 더했고 export 를 바꾸지 않음 | 판별자 둘을 동시에 틀리게 바꿔 red 확인: 가격 안내 `path` 를 `/` 로, 결과 `robots.index` 를 true 로 바꾸자 2개 실패. Edit 로 되돌려 green 복귀 | 테스트: apps/web/lib/__tests__/seo-pages.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (화면별 메타 선언이 자기 경로와 색인 여부를 가리키는지 보는 단언이라 다섯 종류 밖이고 V2 가 직접 요구)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 검토 지적 재작업 | 차단 finding 원문은 task Notes 에 실려 있지 않아 지금 diff 와 빌드 산출물로 직접 판정했다. 찾은 것 둘을 고쳤다<br>(가) V1 `og_missing` 몫 보강 · `og:image` 가 가리키던 산출물이 확장자 없는 `out/opengraph-image`·`out/pricing/opengraph-image` 였다. 배포처가 정적 호스팅(`firebase.json`)이라 확장자 없는 파일은 PNG 로 내려가지 않는다. `app/og.png/route.tsx` 로 바꿔 `out/og.png` 가 생기고 `out/index.html`·`out/pricing.html` 의 `og:image` 가 `https://ci.invalid/og.png`(type image/png·1200x630·alt 정산 맞춤표)다. Glob 으로 `out/**/opengraph-image*` 0건, Read 로 `out/og.png` 가 1200x630 PNG 임을 확인. `out/result.html`·`404.html` 에는 이제 `og:image` 가 없다(색인하지 않는 화면)<br>(나) 기록 고침 · A10 이 "Twitter 카드 메타는 만들지 않는다"였는데 산출물에는 Next 가 만든 `twitter:*` 메타가 있다. 판정 요약의 파일 수(12개)도 실제 14개와 달랐다. 둘 다 사실대로 고쳤다<br>V2·V3 static 은 그대로 · title·description·canonical·og:title·og:description·og:url·JSON-LD(`WebApplication`·`"price":0`), `out/pricing.html` 자기 메타, `out/result.html` `noindex, nofollow`, sitemap `<loc>` 둘, robots 세 줄, llms.txt 문장을 다시 확인<br>남은 것(고치지 않음) · 첫 화면 canonical·og:url 은 `https://ci.invalid`(끝 슬래시 없음)이고 sitemap `<loc>` 는 `https://ci.invalid/` 다. Next 가 루트 경로의 끝 슬래시를 걷어서 생기는 차이이고 같은 주소로 풀린다. V1 의 `seo_static.py` 는 이번에도 워커 Bash 에서 거부됐다. 스크립트 원문(`check()`)을 읽어 항목별로 `out/` 과 대조했고 걸리는 것은 `legal_link_missing` 하나다(바닥 링크는 이 task 제외 범위)<br>전체 게이트 `gate_verify.sh` green | skip: `pageMetadata` 의 signature 는 그대로이고 반환 객체에 `images` 가 늘었다. 호출처는 `app/page.tsx`·`app/pricing/layout.tsx` 둘(Grep). 새 export `OG_IMAGE` 의 사용처는 `app/og.png/route.tsx` 하나. 그래프 파일 없음·graphify MCP 연결 실패 | `OG_IMAGE.url` 을 `/opengraph-image` 로 바꿔 red 확인(1개 실패, 7개 통과). Edit 로 되돌려 green 복귀 | 테스트: apps/web/lib/__tests__/seo.test.ts ← V1 — 케이스 1개 추가(공유 이미지 경로의 확장자와 크기) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (메타 모양 단언이라 다섯 종류 밖이고 이번에 고친 결함을 직접 본다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 검토 지적 재작업 2 | 차단 finding 원문은 이번에도 task Notes 에 없다(소절에 "아래 지적"이라고만 적혀 있고 본문이 없다). head ead6a66 의 diff 와 `SDLC_SITE_URL=https://ci.invalid` 빌드 산출물을 다시 대조했다. 코드에서 고칠 결함은 찾지 못했고 이 문서의 낡은 기록을 고쳤다<br>(가) 기록 고침 · 판정 요약의 파일 수 "14개(수정 5, 신규 9)" 는 이 문서까지 센 값이라 2절 표(13행)와 달랐다. 코드와 시험 13개(수정 5, 신규 8)로 고쳤다. 판정 요약 「남은 위험」과 5절이 지워진 `opengraph-image.tsx` 를 아직 앞으로 할 일처럼 적고 있어 결과로 바꿨다. A3 의 `openGraph` 필드 목록에 `images` 가 빠져 있어 더했다. 3절 batch 5 행과 N절의 `opengraph-image` 는 처음 계획이라는 것을 적었다<br>(나) V2·V3 static 충족 · Grep 과 Read 로 다시 확인: `out/index.html` 의 title·description·canonical `https://ci.invalid`·og:title·og:description·og:url·og:image `https://ci.invalid/og.png`·JSON-LD(`"@type":"WebApplication"`·이름·설명·`"price":0`)·`<h1` 1건, `out/pricing.html` 의 자기 title·description·canonical `https://ci.invalid/pricing`, `out/result.html` 의 `noindex, nofollow`, `out/sitemap.xml` 의 `<loc>` 둘, `out/robots.txt` 의 `Allow: /`·`Disallow: /result`·`Sitemap: https://ci.invalid/sitemap.xml`. Glob 으로 `out/og.png` 있음<br>(다) V4 부분 충족 · TC-041·001·030 은 `e2e/acceptance/*.spec.ts`(Playwright)라 워커 Bash 에서 못 돌린다. PR CI 는 세 job 모두 "The job was not started because recent account payments have failed" 로 2~3초 만에 끝나 시험이 돌지 않았다(`gh run view 43039821907`). 이 PR 의 변경 때문에 red 인 것이 아니고 green 인 것도 아니다. 대신 `cd apps/web && npx vitest run test/acceptance` 를 돌려 7개 파일 38개가 통과했다(하네스가 서버 컴포넌트로 바뀐 `@/app/page` 를 그대로 렌더한다)<br>(라) V1 미확인 그대로 · `seo_static.py` 는 이번에도 워커 Bash 에서 거부됐다. `check()` 원문과 대조하면 `index.html` 의 `href` 는 CSS·JS·canonical 셋뿐이라 `legal_link_missing` 1건이 남는다(바닥 링크는 이 task 제외 범위)<br>반박 · 첫 화면 canonical `https://ci.invalid` 와 sitemap `<loc>` `https://ci.invalid/` 의 끝 슬래시 차이는 고치지 않았다. 경로가 빈 http 주소는 `/` 와 같은 주소이고(RFC 3986 6.2.3) V3 이 `<loc>` 를 슬래시 붙은 꼴로 정했으며 canonical 의 슬래시는 Next 가 걷는다(`apps/web/out/index.html` 의 `<link rel="canonical" href="https://ci.invalid"/>`)<br>전체 게이트 `gate_verify.sh` green(checks=5, sha=ead6a66) | skip: 문서만 고쳤고 코드와 export 를 바꾸지 않음. graphify MCP 연결 실패 | 안 돌림: 코드와 시험을 바꾸지 않았다 | 테스트: 미작성 — 문서 기록만 고쳤고 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 루트 `firebase.json` 의 hosting 에 `cleanUrls` 가 없다. 정적 빌드는 가격 안내를 `out/pricing.html` 로 내는데 canonical 과 sitemap 은 `/pricing` 을 가리킨다. Firebase Hosting 이 `/pricing` 요청에 `pricing.html` 을 내주려면 `cleanUrls: true` 가 필요한 것으로 안다. 호스팅 에뮬레이터를 돌리지 못해 확인하지는 못했다. `firebase.json` 은 이 task 범위 밖이라 고치지 않았고 배포 단계(S6)에서 `/pricing` 이 200 인지 봐야 한다.
- 착수 지점: 54faf0f
- stack_references 중 `~/.ai-config/stacks/nextjs/*.md` 는 파일이 없다(Glob 0건). Next.js 메타데이터 API(`metadata`·`metadataBase`·`MetadataRoute`·`next/og` 의 `ImageResponse`)는 설치된 `next` 16 의 동작으로 판단했고 빌드 산출물로 검증한다. `ui-quality.md` 는 화면 변화가 없어 AI 티 규칙(색 hex·문구)만 적용했다.
- 설명 문구와 가격 안내 화면 문구가 따로 산다는 점은 5절 리스크에 있다. 가격이나 출시 상태가 바뀌는 task 는 `lib/seo.ts` 의 가격 안내 설명도 같이 본다.
- 이 task 는 FAQPage 를 두지 않는다. `seo_static` 은 `--no-faq` 로 부른다. 이후 S6 가 같은 스크립트를 `--no-faq` 없이 부르면 `faq_missing` 이 나므로 S6 호출 꼴에 `--no-faq` 를 확인해야 한다(상류 ADR-0001 2.6 과 `release.json` 쪽 결정이다).
