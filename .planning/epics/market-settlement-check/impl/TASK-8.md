<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: market-settlement-check
task-id: TASK-8
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-8.md
  - .planning/epics/market-settlement-check/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 바닥 법적 링크(/privacy·/operator)

## 판정 요약

- 만드는 것: 세 화면 공통 바닥 부품 `components/site-footer.tsx`(「개인정보처리방침」·「운영자 정보」 일반 `<a>` 둘)를 `app/layout.tsx` 에 놓는다. 첫 화면 아래 고정 바(`start-bar.tsx`)가 바닥 링크를 가리지 않게, 고정 바가 자기 높이를 CSS 변수 `--start-bar-height` 로 `<html>` 에 적고 body 아래 여백이 그만큼 비켜 선다(동의 배너 높이 변수와 같은 방식). batch 2개.
- 지금 판정할 것:
  - (1) task 2절 추정 범위(`layout.tsx` 또는 `site-footer.tsx`)에 `start-bar.tsx`·`upload-screen.tsx` 를 더했다. 바닥 링크를 layout 에 두면 첫 화면에서는 페이지 맨 끝에 놓이는데, 지금 업로드 화면은 고정 바를 피하려고 `main` 에 `pb-48` 만 줘서 링크가 바 뒤(바 높이 모바일 약 125px, 링크 줄은 그 안)에 깔린다. 그래서 고정 바 높이를 변수로 받아 body 여백에 더하고, 중복이 되는 `pb-48` 을 `pb-8` 로 줄인다(task 2절 "회귀 나는 것" 1번을 지키려는 변경이다).
  - (2) UX 요지(brief 5절)에 바닥 링크 명세·UXKEY 가 없다. Key 를 지어내지 않고 `data-ux-key` 를 달지 않는다. 모양은 DESIGN.md 토큰(보조 14px, ink-muted, 여백 4 단위, 포인터 대상 24px 이상)으로 그린다. 링크 글자는 task Notes 대로 법정 문서 이름이다.
  - (3) 링크 높이를 24px 이상이 아니라 `min-h-11`(44px)로 잡았다. 모바일 터치 대상 44(ui-quality 8번)를 함께 만족하는 쪽이 가장 관습적이고, 비용은 바닥 줄이 약 45px 로 높아지는 것뿐이다.
- 남은 위험: V4 의 Playwright(TC-041 외 12건)는 워커 권한으로 못 돌려 PR CI 가 닫는다. 워커는 같은 관측을 jsdom 시험으로 재현한다. 처리 중 화면(`ProgressPanel`)에서는 고정 바가 없어 `min-h-dvh` 본문 아래에 바닥 줄이 붙어 세로 스크롤이 약 45px 생긴다. 이 워크트리에는 `node_modules` 가 없어 eslint `@next/next/no-html-link-for-pages` 가 `<a href="/privacy">` 를 막는지 직접 못 봤다(아래 A6). V2 의 `out/pricing`·`out/result` HTML 파일 이름은 정적 내보내기 결과를 보고 확정한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바닥 링크는 세 화면 공통이라 `app/layout.tsx` 의 body 안, `ReconcileSessionProvider` 뒤·`ConsentBanner` 앞에 둔다. 화면마다 따로 넣으면 `/result`·`/pricing` 에서 빠질 수 있고(V2) 세 곳을 따로 고쳐야 한다. 새 화면·뷰를 여는 task 가 아니라 컨테이너 대안(라우트·모달·시트)은 해당 없음.
- A2: 링크는 `next/link` 가 아니라 `<a href="/privacy">`·`<a href="/operator">` 다(task Notes). `app/privacy`·`app/operator` 는 만들지 않는다. 운영자 이름·사업자 번호·주소 값은 코드에도 시험에도 적지 않는다.
- A3: 고정 바 자리 확보는 동의 배너가 이미 쓰는 방식을 따른다. `consent-banner.tsx` 가 `--consent-banner-height` 를 `<html>` 에 적고 `layout.tsx` body `pb`·`start-bar.tsx` `bottom` 이 읽는다. `StartBar` 도 `ref` + `ResizeObserver` 로 `--start-bar-height` 를 적고 언마운트 때 지운다. body 아래 여백은 두 변수의 합이다. 대안 둘을 배제했다 — (a) `pb-48` 유지: 바 높이(안내 줄 수에 따라 달라짐)보다 작거나 커서 링크가 가려지거나 큰 빈칸이 생긴다. (b) 바닥 링크를 `fixed` 로 띄움: 고정 바·동의 배너와 세 겹이 되고 375px 에서 본문을 더 가린다.
- A4: 변수 합은 Tailwind 임의값 `pb-[calc(var(--consent-banner-height,0px)_+_var(--start-bar-height,0px))]` 로 쓴다(`_` 는 공백이다. calc 안 `+` 양옆 공백이 필수라서). 워커는 `npm run build` 뒤 출력 CSS 에서 `calc(var(--consent-banner-height,0px) + var(--start-bar-height,0px))` 꼴이 나왔는지 확인한다.
- A5: 바닥 링크 모양은 `<footer class="border-t border-border">` 안 `<nav aria-label="법적 안내">`, 링크마다 `inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground`, 줄바꿈 `flex-wrap gap-x-4 gap-y-2`(이웃 대상 8px 이상). 컨테이너는 다른 화면과 같은 `mx-auto w-full max-w-content px-4`. 색은 역할 토큰뿐이라 hex 가 없다(ui_lint `raw_color` 회피). 밑줄은 색만으로 링크임을 알리지 않으려는 것이다(ui-quality 4번).
- A6: eslint `@next/next/no-html-link-for-pages` 는 `pages/` 디렉토리 경로만 대조하고 이 앱은 App Router 뿐이라 걸리지 않는 것으로 본다(`apps/web/eslint.config.mjs` 는 `eslint-config-next` 기본 두 벌과 `no-unused-vars` 만 둔다). 근거가 코드를 읽은 것이 아니라 규칙 설명이라 V5 의 `npx eslint .` 가 최종 확인이다. 걸리면 그 줄에만 `eslint-disable-next-line @next/next/no-html-link-for-pages` 와 사유(정적 내보내기에 아직 없는 경로를 미리 받지 않으려고 `<a>` 를 씀, S6 가 페이지를 만듦)를 단다.
- A7: 바닥 부품은 서버 컴포넌트다(`'use client'` 없음). 정적 내보내기 HTML 에 링크가 그대로 들어가야 `seo_static.py` 가 `index.html` 에서 찾는다(`h.rstrip("/").endswith("/privacy")` 로 대조).
- A8: 시험은 `apps/web/components/__tests__/` 관례(vitest + testing-library, `getByRole`)를 따르고, `StartBar` 시험은 `apps/web/app/__tests__/` 에 둔다(그 디렉토리가 `app/_upload` 화면 시험의 자리). jsdom 에는 `ResizeObserver` 가 없어 `consent-banner.tsx` 처럼 없을 때 한 번만 적는 경로를 탄다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/site-footer.tsx` | 신규 | 바닥 링크 부품. 파일이 아직 없음을 확인함(`apps/web/components/` 에는 `consent-banner.tsx` 와 `ui/` 뿐) | read |
| `apps/web/components/__tests__/site-footer.test.tsx` | 신규 | 링크 둘의 `href`·글자와 값이 없음을 단언(V2·V3) | read |
| `apps/web/app/layout.tsx` | 수정 | body 에 `<SiteFooter />` 를 놓고 body `pb` 를 두 변수의 합으로 바꿈. TASK-7 이 만든 `ReconcileSessionProvider`·`ConsentBanner`·메타데이터는 그대로 | read |
| `apps/web/app/_upload/start-bar.tsx` | 수정 | 자기 높이를 `--start-bar-height` 로 `<html>` 에 적고 지움(`'use client'` 파일이라 `useEffect`·`useRef` 사용 가능). 마크업·문구·`data-ux-key` 는 그대로 | read |
| `apps/web/app/__tests__/start-bar.test.tsx` | 신규 | 변수가 마운트 동안만 있고 값이 바 높이임을 단언(V4 가림 방지) | read |
| `apps/web/app/_upload/upload-screen.tsx` | 수정 | 115행 `main` 의 `pb-48` 을 `pb-8` 로(여백이 변수로 옮겨 가서 중복) | read |

**손대지 말 것**:
- `apps/web/e2e/acceptance/layout.spec.ts` 와 `apps/web/test/acceptance/**`·`apps/web/e2e/acceptance/**`: QA 소유(고치면 scope_violation). TC-041 단언(`document.documentElement.scrollWidth <= window.innerWidth`, 1280·375)을 읽고 맞는지만 본다.
- `apps/web/components/consent-banner.tsx`: 동의 배너 자리·높이 변수 이름 `--consent-banner-height` 를 바꾸지 않는다(시험 `consent-banner.test.tsx` 가 이름을 단언한다).
- `StartBar` 의 `bottom-[var(--consent-banner-height,0px)]`, 안내 문구, `data-ux-key`(UX-01 아래 고정 바, TASK-3 V3 키 목록). `app/privacy/`·`app/operator/` 는 만들지 않는다. 다른 task 의 `result/`·`pricing/`·`lib/` 코드도 건드리지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 아래 고정 바 높이를 body 아래 여백으로 비워 둔다 | `apps/web/app/_upload/start-bar.tsx`, `apps/web/app/__tests__/start-bar.test.tsx`, `apps/web/app/_upload/upload-screen.tsx`, `apps/web/app/layout.tsx`(`pb` 클래스만) | `npx vitest run app/__tests__/start-bar.test.tsx app/__tests__/upload-page.test.tsx` green(기존 TASK-3 시험 회귀 없음). 래퍼 게이트. 약 60줄 |
| 2 | 세 화면 바닥에 개인정보처리방침·운영자 정보 링크를 둔다 | `apps/web/components/site-footer.tsx`, `apps/web/components/__tests__/site-footer.test.tsx`, `apps/web/app/layout.tsx`(`<SiteFooter />` 추가) | `npx vitest run components/__tests__/site-footer.test.tsx` green. `npm run build` 뒤 V1·V2·V3 명령. 래퍼 게이트. 약 70줄 |

- 두 batch 모두 5파일·200줄 아래, 1 책임이다. batch 1 은 화면에 링크가 아직 없고 고정 바 자리만 달라지는 선행이라 먼저 둔다. 바닥 부품 신설과 layout 배치는 같은 batch 2 에 둔다(UI 커밋 단위).
- batch 1 은 "화면 동작 판정"(변수가 바가 떠 있는 동안에만 있고 값이 바 높이인지)을 새로 쓰므로 시험 파일이 같은 batch 에 있다. batch 2 는 링크 글자·`href` 판정이라 시험 파일이 같은 batch 에 있다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | static | `cd apps/web && SDLC_SITE_URL=https://example.test npm run build && python3 ~/.ai-config/scripts/sdlc/seo_static.py out`. `legal_link_missing` 줄이 없고 ERROR 0(검사가 `index.html` 의 `href` 끝이 `/privacy`·`/operator` 인지 본다) | `cd apps/web && SDLC_SITE_URL=https://example.test npm run build && python3 ~/.ai-config/scripts/sdlc/seo_static.py out` 출력에 `legal_link_missing` 이 없고 ERROR 0 이다. |
| V2 | 2 | static | 빌드 뒤 `grep -c 'href="/privacy"'`·`grep -c 'href="/operator"'` 를 `apps/web/out/index.html`, pricing HTML, result HTML 에 각각 돌려 1 이상. pricing·result 파일 이름은 `out/` 를 보고 정한다(`pricing.html` 또는 `pricing/index.html`) | `out/index.html`·pricing HTML·result HTML 에 `href="/privacy"` 와 `href="/operator"` 가 각각 1 이상 있다(`grep -c 'href="/privacy"' apps/web/out/index.html` 1 이상). 링크 글자는 「개인정보처리방침」·「운영자 정보」 다. |
| V2 | 2 | widget | `site-footer.test.tsx`: `SiteFooter` 를 렌더하고 `getByRole('link', { name: '개인정보처리방침' })` 의 `href` 가 정확히 `/privacy`, `getByRole('link', { name: '운영자 정보' })` 의 `href` 가 `/operator`, `getByRole('contentinfo')` 가 있다 | `out/index.html`·pricing HTML·result HTML 에 `href="/privacy"` 와 `href="/operator"` 가 각각 1 이상 있다(`grep -c 'href="/privacy"' apps/web/out/index.html` 1 이상). 링크 글자는 「개인정보처리방침」·「운영자 정보」 다. |
| V3 | 2 | static | `test ! -e apps/web/app/privacy && test ! -e apps/web/app/operator` 가 종료 0. 코드·시험에 값이 없음은 `site-footer.tsx` 에 문자열 리터럴이 링크 글자 둘뿐인지 diff 로 확인 | `test ! -e apps/web/app/privacy && test ! -e apps/web/app/operator` 가 참이고 코드에 운영자 이름·사업자 번호·주소 값이 없다. |
| V3 | 2 | widget | `site-footer.test.tsx`: 링크가 정확히 둘(`getAllByRole('link')` 길이 2)이고 `footer` 의 `textContent` 가 두 링크 글자 말고 없다 | `test ! -e apps/web/app/privacy && test ! -e apps/web/app/operator` 가 참이고 코드에 운영자 이름·사업자 번호·주소 값이 없다. |
| V4 | 1 | widget | `start-bar.test.tsx`: `HTMLElement.prototype.offsetHeight` 를 120 으로 정의하고 `StartBar` 렌더 뒤 `document.documentElement.style.getPropertyValue('--start-bar-height')` 가 `120px`, 언마운트 뒤 `''`. 동의 배너 변수 `--consent-banner-height` 는 건드리지 않음 | [integration] TC-market-settlement-check-041 이 green 이다(바닥 링크를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3~7 이 받은 integration TC(특히 아래 고정 바를 쓰는 001~007·009·011~013)가 green 그대로다(명령은 TASK-3 N절). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. |
| V4 | 1, 2 | integration | `apps/web/e2e/acceptance/layout.spec.ts`(QA 소유, 고치지 않음) TC-041 과 TASK-3 N절 명령의 TC 001~007·009·011~013 이 green 그대로. 워커 권한으로 못 돌려 PR CI 가 돌린다 | [integration] TC-market-settlement-check-041 이 green 이다(바닥 링크를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3~7 이 받은 integration TC(특히 아래 고정 바를 쓰는 001~007·009·011~013)가 green 그대로다(명령은 TASK-3 N절). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. |
| V4 | 2 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(색 리터럴·화살표·말줄임 없음) | [integration] TC-market-settlement-check-041 이 green 이다(바닥 링크를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3~7 이 받은 integration TC(특히 아래 고정 바를 쓰는 001~007·009·011~013)가 green 그대로다(명령은 TASK-3 N절). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. |
| V5 | 1, 2 | static | `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 성공. 새 시험 둘과 기존 `upload-page.test.tsx`·`consent-banner.test.tsx` 포함 | [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 성공한다. |

## 5. 리스크·트레이드오프

- 리스크: 고정 바 높이 변수 추가로 첫 화면 본문 아래 여백이 안내 줄 수·화면 폭에 따라 달라진다. 하이드레이션 전 첫 그림에는 변수가 없어(0px) 바가 마지막 내용을 잠깐 덮을 수 있다. 이는 동의 배너가 이미 가진 동작과 같다.
- 대응: 측정은 `useEffect` 안에서 하고 `ResizeObserver`(없으면 한 번만)로 바뀔 때마다 갱신한다. 변수 이름은 `--start-bar-height`, 기본값 `0px` 로 바가 없는 화면(`/result`·`/pricing`·처리 중 화면)에서는 여백이 0 이다.
- 리스크: `pb-48` → `pb-8` 이 UX-01 아래 고정 바 근처 간격을 바꾼다. 변수 합이 바 높이를 정확히 비우므로 마지막 콘텐츠와 바 사이 간격은 `pb-8`(32px)이 된다. TASK-3 시험·TC 는 이 여백 값을 단언하지 않는다(`upload-page.test.tsx` 에 `pb-48` 단언 없음, Grep 으로 확인).
- 리스크: 처리 중 화면에서 본문이 `min-h-dvh` 라 바닥 줄 때문에 세로 스크롤이 생긴다. 일시 화면이고 가로 넘침(TC-041)과 무관해 이번엔 고치지 않는다. 걸리면 후속에서 그 `main` 높이를 줄인다.
- 리스크: 이 워크트리에 `node_modules` 가 없어 A6 의 eslint 규칙 동작과 A4 의 calc 출력을 계획 단계에서 못 봤다. 워커가 batch 2 에서 V5·`npm run build` 로 확인하고 어긋나면 A4·A6 대응을 따른다.
- fan-in: graphify MCP 연결이 끊겨 graphify skip(사유: graphify MCP CONNECTION_CLOSED). 대신 Grep 으로 확인했다 — `StartBar` 의 import·사용은 `app/_upload/upload-screen.tsx` 1곳(16·157행), `--consent-banner-height` 는 `layout.tsx`·`start-bar.tsx`·`consent-banner.tsx`·시험 1건(대조군: 이 문자열이 실제로 4곳에서 잡혀 Grep 이 변수를 찾는다는 것을 확인). `StartBar` 는 props 가 바뀌지 않아 호출부 영향이 없고 `layout.tsx` 는 export 가 `RootLayout` 기본 하나뿐이다. caller 5 이하라 batch 분할·호환 전략은 필요 없다.
- 트레이드오프: 바닥 줄을 항상 페이지 맨 끝에 두어(sticky 아님) 짧은 화면에서는 줄이 내용 바로 아래에 붙는다. "바닥"을 화면 아래가 아니라 페이지 아래로 읽었다.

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
| 1 | V4(widget) 충족 · widget `apps/web/app/__tests__/start-bar.test.tsx` 3건 green(래퍼 `--only` 부분 실행과 전체 게이트 둘 다)<br>V4(integration) 대기 · `layout.spec.ts` TC-041 과 TASK-3 N절 TC 001~007·009·011~013 은 워커 권한 밖이라 안 돌렸다. PR CI 가 닫는다(N절)<br>V5(static) 충족 · `gate_verify.sh --base origin/epic/market-settlement-check` → `GATE_VERIFY_RESULT=green checks=5`(npm ci·tsc·eslint·vitest 전체·build). 기존 `upload-page.test.tsx`·`consent-banner.test.tsx` 회귀 없음<br>A4 확인 · build 출력 `out/_next/static/chunks/*.css` 에 `calc(var(--consent-banner-height,0px) + var(--start-bar-height,0px))` 1건 | skip(MCP 연결 끊김, Grep 대체) · `StartBar` 사용처는 `upload-screen.tsx` 1곳. props·export 이름은 그대로라 호출부 영향 없음 | 판별자: `start-bar.tsx` 의 높이 값을 `offsetHeight + 1` 로, 언마운트 정리를 `removeProperty('--consent-banner-height')` 로 바꿈 → 3건 모두 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/app/__tests__/start-bar.test.tsx` ← V4 — 케이스 3개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4·결함 종류 대응(높이 값과 px 단위·언마운트 뒤 변수 제거·동의 배너 변수 보존. 높이 값 변이는 첫 케이스만, 정리 줄 변이는 둘째·셋째 케이스를 깨뜨렸다. 둘째와 셋째는 정리 줄에서 지우는 변수가 다르면 하나씩만 깨진다)<br>주석 문체: `start-bar.tsx` 변수 주석의 "여백이 비켜 서서"(의인화)를 "layout 이 여백을 늘려"로 고침. 그 밖 직역·의인화·자리 0건 |
| 2 | V1(static) 일부만 충족 · `seo_static.py apps/web/out --base-url https://ci.invalid --no-faq` 1회 시도가 권한 거부로 안 돌았다(재시도 안 함). `legal_link_missing` 판정식(`seo_static.py:263`, index.html href 끝이 `/privacy`·`/operator`)은 Grep 으로 재현해 index.html 에서 두 경로 각 1건 확인(재조정: seo_static → Grep, 실행 거부). ERROR 0 전체(다른 코드)는 미확인<br>V2(static) 충족 · 래퍼 빌드 산출 Grep count: `href="/privacy"` index.html 1·pricing.html 1·result.html 1, `href="/operator"` index.html 1·pricing.html 1·result.html 1. 링크 글자는 「개인정보처리방침」·「운영자 정보」<br>V2(widget) 충족 · widget `apps/web/components/__tests__/site-footer.test.tsx` 첫 케이스 green<br>V3(static) 충족 · Glob `apps/web/app/{privacy,operator}*` 0건. `site-footer.tsx` 의 보이는 글자는 링크 글자 둘뿐(그 밖 리터럴은 클래스·href·`aria-label="법적 안내"`)<br>V3(widget) 충족 · 같은 시험 둘째 케이스 green<br>V4(static) 충족 · `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 없이 종료 0<br>V4(integration) 대기 · TC-041 과 TASK-3 N절 TC 는 워커 권한 밖이라 안 돌렸다. PR CI 가 닫는다<br>V5(static) 충족 · `gate_verify.sh --base origin/epic/market-settlement-check` → `GATE_VERIFY_RESULT=green checks=5`(npm ci·tsc·eslint·vitest 전체·build). eslint 가 `<a href>` 를 막지 않아 A6 의 disable 주석은 달지 않았다<br>화면 띄워 보기(375·1280 캡처·다크·Tab) 미확인 · `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-8 / /pricing /result` 가 `WEB_SHOT_RESULT=fail shots=0` 으로 끝났다. 래퍼가 playwright 를 worktree 루트에서 찾는데 이 저장소는 `apps/web/node_modules` 에만 있다 | skip(MCP 연결 끊김, Grep 대체) · `SiteFooter` 는 새 export 이고 사용처는 `app/layout.tsx` 1곳. 기존 공용 심볼은 바꾸지 않았다 | 판별자 둘. (1) `href="/privacy"` 를 `/privacy-policy` 로 → 첫 케이스만 red, (2) `nav` 안에 `<span>상호 예시</span>` 추가 → 둘째 케이스만 red(둘 다 `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 전체 게이트 green | 테스트: `apps/web/components/__tests__/site-footer.test.tsx` ← V2·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(첫째는 V2 링크 이동 경로, 둘째는 V3 링크 말고 다른 글자가 없음. 위 판별자 둘이 서로 한 케이스씩만 깨뜨려 겹치지 않는다)<br>주석 문체: `site-footer.tsx` 주석의 "이 앱이 아직 만들지 않아서"(판단하지 않는 것을 주어로 세움)를 "이 앱에 아직 없어서"로 고침. 그 밖 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 9b9080d

- 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` 래퍼로만 돌린다(절대 경로로 풀지 않는다). V1·V2 의 `npm run build` 와 `seo_static.py` 는 래퍼가 돌리지 않으면 워커 권한 안에서 가능한 범위만 돌리고 못 돈 것은 자가검증 기록 `V 대조` 에 미확인으로 적는다. V4 의 integration 은 PR CI 가 닫는다(명령은 TASK-3 N절).
- 작성 중 TASK-3 구현 문서를 Grep 으로 한 번 훑어 V4 가 가리키는 "명령은 TASK-3 N절" 의 위치만 확인했다. 그 문서 내용은 이 계획에 옮기지 않았다. 형식 참고는 TASK-0d 다.
