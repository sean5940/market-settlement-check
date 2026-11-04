<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: market-settlement-check
task-id: TASK-7
kind: impl
owner_function: engineer
risk: low
deps: [TASK-0m, TASK-6]
derived: true
derived-reason: 웹 venture 검색 노출 기본 task(ADR-0001 2.6, ADR-0026). 상류 REQ 가 없다
tested-by: [TC-market-settlement-check-041]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# TASK-7: SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)

## 1. 목적

정적 HTML 로 렌더되는 `/`·`/pricing` 이 검색 엔진과 AI 크롤러에 읽히도록 메타·Open Graph·schema.org JSON-LD·sitemap.xml·robots.txt·llms.txt 를 ADR-0001 2.6 대로 만든다. `/result` 는 색인에서 뺀다.

- 연결되는 brief 능력 (Capability): venture-brief 의 검색 유입 경로(ADR-0001 1절), S6 SEO 정적 검사
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 「스마트스토어 정산 누락」「쿠팡 정산 금액 차이」 검색으로 첫 화면과 가격 안내가 색인될 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/app/layout.tsx`(`metadata`, `metadataBase` 를 `SDLC_SITE_URL` 로), `app/page.tsx`(WebApplication JSON-LD·메타), `app/pricing/page.tsx`(메타), `app/result/page.tsx`(`robots: { index: false }`), `app/sitemap.ts`, `app/robots.ts`, `public/llms.txt`
- 명시적 제외 (non-goals): FAQPage JSON-LD(ADR-0001 2.6 이 두지 않기로 정했다). 개인정보처리방침·운영자 페이지(S6). 바닥 법적 링크(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 화면 문구와 Key(TC-001·030 이 같은 문구를 본다). 동의 배너와 이벤트(TASK-6).

## 3. 의존성

- 선행 task: TASK-0m, TASK-6(`layout.tsx`·세 `page.tsx` 를 함께 고친다)
- 외부 자원·결정: 운영 주소는 S6 가 `SDLC_SITE_URL` 로 넣는다.

## 4. 검증 기준

- [ ] V1: `cd apps/web && SDLC_SITE_URL=https://example.test npm run build && python3 ~/.ai-config/scripts/sdlc/seo_static.py out` 가 찾는 것이 0건(ERROR 0, 종료 0)이다. 인자 꼴이 다르면 스크립트 도움말 꼴로 같은 `out/` 을 넘긴다.
- [ ] V2: `out/index.html` 에 `<title>`·`meta name="description"`·`og:title`·`og:description`·`og:url`·canonical 이 있고 `application/ld+json` 의 `@type` 이 `WebApplication`(이름·설명·`offers.price` 0)이다. `out/pricing.html`(또는 `out/pricing/index.html`)에 자기 title·description·canonical 이 있다. `/result` HTML 에 `noindex` 메타가 있다.
- [ ] V3: `out/sitemap.xml` 의 `<loc>` 가 `https://example.test/` 와 `https://example.test/pricing` 둘뿐이다. `out/robots.txt` 가 모두 허용하고 `Disallow: /result` 와 `Sitemap: https://example.test/sitemap.xml` 줄을 가진다. `out/llms.txt` 에 서비스가 하는 일, 파일이 브라우저 밖으로 나가지 않는다는 문장, `/` 와 `/pricing` 상대 경로가 있다.
- [ ] V4: [integration] TC-market-settlement-check-041 이 green 이다(명령은 TASK-3 N절. 메타·JSON-LD 를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3·4 가 받은 TC 001·030 도 green 그대로이고, 빈 화면 제목이 HTML 본문 글로 들어 있다(`grep -c "주문 파일과 정산 파일을 올려 주세요" apps/web/out/index.html` 1 이상).
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 성공하고 `SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 CIC-0001 산출물 넷이 있다.

## N. Notes

- sdlc-plan 은 SEO task 에 FAQPage 를 포함하라고 적지만 승인된 ADR-0001 2.6 은 FAQ 화면이 없어 FAQPage 를 두지 않기로 정했다. 승인된 설계를 따른다. seo_static 이 FAQPage 없음을 ERROR 로 내면 이 task 를 blocked 로 두고 상류 결함(S3 ADR)으로 남긴다.
- SEO 를 직접 보는 TC 가 테스트 계획에 없다. 이 task 의 `tested-by` 는 세 화면을 모두 렌더하는 TC-041 이고 SEO 판정은 V1 의 seo_static 이 한다. TC-041 은 TASK-8 과 함께 배정했다. 다른 화면 TC(001·030)를 나눠 받으면 앞 task(TASK-3·4)의 그 TC 판정이 이 task 가 끝날 때까지 미뤄져서 피했다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
