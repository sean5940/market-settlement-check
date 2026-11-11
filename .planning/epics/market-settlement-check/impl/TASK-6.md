<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-11
last-reviewed: 2026-11-11
status: active
epic-key: market-settlement-check
task-id: TASK-6
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-6.md
  - .planning/epics/market-settlement-check/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 지표 이벤트 다섯과 동의 배너

## 판정 요약

- 만드는 것: `lib/analytics.ts` 본체(`track`·동의 저장·동의 뒤 `gtag.js` 주입·구간 함수), 루트 레이아웃의 동의 배너, 이벤트 다섯을 세 화면과 세션에 거는 일. 영향 파일 16개(수정 9, 신규 7: 시험 6 포함), batch 5개. 화면 파일을 바꾸는 batch 는 2·4·5 이고 눈에 보이는 변화는 batch 2(배너) 뿐이다.
- 지금 판정할 것(명세에 없거나 task·brief 와 다르게 가서 정한 것):
  - (1) 배너는 brief 「UX 요지」(5.1~5.4)에 화면 명세도 UXKEY 도 없다. ADR-0001 N절 문구(분석 쿠키 사용에 동의하시겠어요? / 동의 / 거절)와 5.5 DESIGN.md 토큰으로 정한다: 하단 고정 띠(canvas 바탕, 위 구분선, 그림자 없음), 질문 16px 600, 버튼 44px 둘(동의=primary, 거절=outline, 같은 크기), 설명 문장 없음, `data-ux-key` 없음(`data-sdlc-consent` 만).
  - (2) 배너가 아래 고정 바를 가리지 않게 TASK-3 소유 `_upload/start-bar.tsx` 의 클래스 한 줄을 고친다. 배너 높이를 `<html>` 의 CSS 변수 `--consent-banner-height` 로 두고 고정 바의 `bottom` 과 body 아래 여백에 쓴다. 배너를 위에 두는 안은 ADR 의 "화면 아래"와 달라 뺐다.
  - (3) ADR-0001 6절 목록에 없는 신규 파일 `lib/analytics-events.ts`(이벤트 조립·한 번만 보내기)를 둔다. `analytics.ts` 의 내보내기는 6절 그대로 두려는 선택이다.
  - (4) 행 수 구간(`order_rows_bucket`·`settle_rows_bucket`)은 세션 `files` 의 `rowCount`(읽기 성공 파일의 데이터 행 수)로 센다. 결과 행은 같은 묶음 키 주문을 합쳐 행 수가 줄어서 뺐다.
  - (5) 동의를 이미 한 재방문자는 배너가 마운트 때 `setConsent('granted')` 를 다시 불러 `gtag.js` 를 복원한다. ADR 은 "수락하면 그때 처음"만 말하고 재방문은 정하지 않았다.
  - (6) 측정 ID 가 비어도 배너는 보인다(TC-052 셋째 시험이 요구). ID 없이 배포하면 의미 없는 배너가 뜬다.
  - (7) QA 시험과 ADR-0001 의 어긋남은 찾지 못했다(TC 035·036·047~052 단언을 전부 대조).
- 남은 위험: V2 의 `G-TEST000000` 빌드 grep 은 환경변수 접두 명령이라 워커가 못 돌린다(unit 시험으로 대신 받치고 PR CI·S5 가 확인). 빈 ID 빌드에서 `googletagmanager` 가 번들에서 지워지는지는 빌드 뒤 확인해야 안다(batch 1 에서 먼저 본다). 배너와 고정 바의 겹침·375/1280 폭·다크는 jsdom 이 못 재어 사람이 본다. TC-034 는 `device` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 동의 배너 시안이 없다 | 디자이너(S3) | 위 (1)의 배치·버튼 위계를 확인하거나 화면 명세에 배너를 더한다 |
| 측정 ID 없이 배포되면 배너만 뜬다 | S6 배포 담당 | 배포 빌드에 `GA4_MEASUREMENT_ID` 가 들어가는지 확인한다 |

## 1. 가정·전제

- A1: 컨테이너는 루트 `layout.tsx` 에 두는 하단 고정 띠다. 대안은 모두 뺐다. 모달은 동의를 안 해도 쓰는 서비스인데 입력을 막고, 상단 띠는 ADR "화면 아래"와 다르며, 화면별 요소는 세 곳에 중복되고 `/pricing` 직접 진입을 놓친다.
- A2: `analytics.ts` 는 측정 ID 를 `process.env.GA4_MEASUREMENT_ID` 리터럴로만, 호출할 때마다 읽는다(Next 가 `env` 설정을 이 모양으로 치환하고, 시험이 런타임에 값을 바꾼다). `gtag.js` 주입은 모두 `if (process.env.GA4_MEASUREMENT_ID) { ... }` 블록 안에 둔다. 빈 ID 빌드에서 블록이 통째로 지워져 `googletagmanager` 문자열이 번들에 남지 않게 하려는 모양이다.
- A3: `track` 은 ID 가 비었거나 동의가 `granted` 가 아니면 버린다. 큐는 없다. 주입은 `<script data-msc-gtag>` 표지로 한 번만 한다. `window.dataLayer` 에는 `arguments` 객체를 push 한다(gtag.js 가 배열과 구분한다). `prefer-rest-params` 를 그 줄에만 끈다. localStorage 접근은 try/catch 로 감싸고 실패하면 메모리 변수로 대신한다.
- A4: `getConsent` 는 저장값이 `granted`·`denied` 일 때만 그 값을 내고 나머지는 `unset` 이다. `setConsent('granted')` 는 저장 후 주입한다. `denied` 는 저장만 한다.
- A5: `ConsentBanner` 는 `useSyncExternalStore(구독 없음, getConsent, () => null)` 로 저장값을 읽는다. 서버 렌더(정적 내보내기)는 아무것도 그리지 않아 하이드레이션이 어긋나지 않고, effect 안 setState 도 피한다(기존 `app/page.tsx` 도 effect 대신 render 중 상태 갱신을 쓴다). 답하면 지역 상태로 숨긴다. 높이는 ref 로 재서 CSS 변수에 쓰고(`ResizeObserver` 가 있을 때만 변화를 따른다) 숨길 때 지운다.
- A6: `lib/analytics-events.ts` 는 순수 함수 `fileUploadEvent`·`reconcileCompleteEvent` 와 모듈 수준 `Set` 을 쓰는 `reportOnce(key, send)` 를 낸다. 결과 id 마다 한 번은 이 `Set` 이 맡아 화면이 내려갔다 올라와도(`/pricing` 에서 돌아옴) 다시 보내지 않는다. 새로고침은 세션도 비우므로 같은 범위다.
- A7: `file_upload` 는 `addFiles` 의 읽기 결과 루프에서, 개수 한도 검사를 통과해 목록에 들어간 파일마다 한 번 보낸다. 종류·마켓을 모르면 `unknown`, 행 구간은 읽기 성공일 때만, 주문은 `order_rows_bucket`·정산은 `settle_rows_bucket` 하나만 싣는다. 파일 이름은 인자로 넘기지 않는다.
- A8: `reconcile_complete` 는 `ResultView` effect(`result.resultId` 기준), `upsell_impression` 은 `UpsellNotice` 가 `02.upsell` 요소에 `IntersectionObserver({ threshold: 0.5 })` 를 걸어 `intersectionRatio >= 0.5` 가 처음일 때 한 번 보내고 관찰을 끊는다. `pricing_view` 는 `PricingPage` 마운트 effect(ref 가드로 개발 모드 이중 실행 방지), `preregister_submit` 은 `save` 의 `outcome.ok` 분기 안이다.

## 2. 영향 파일

qmd 색인이 0건이고 graphify 가 끊겨 Read·Glob·Grep 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | 스텁 본문을 채운다: 구간 함수, 동의 저장, 주입, `track` (batch 1) | read |
| `apps/web/lib/__tests__/analytics.test.ts` | 신규 | 구간 경계, 동의·ID 조합별 `track`, 타입 `@ts-expect-error` | read |
| `apps/web/lib/__tests__/measurement-id.test.ts` | 신규 | `next.config.ts` 의 `env` 통과, 소스 안 ID 리터럴·`process.env` 사용 형태 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 스텁 `null` 을 배너로 바꾼다 (화면, batch 2) | read |
| `apps/web/app/layout.tsx` | 수정 | `<ConsentBanner />` 와 body 아래 여백 (화면, batch 2) | read |
| `apps/web/app/_upload/start-bar.tsx` | 수정 | 고정 바 `bottom` 을 배너 높이만큼 올린다 (화면, batch 2) | read |
| `apps/web/components/__tests__/consent-banner.test.tsx` | 신규 | 문구·속성·저장·재방문 복원·높이 변수 | read |
| `apps/web/lib/analytics-events.ts` | 신규 | 이벤트 조립과 한 번만 보내기 (batch 3·4) | read |
| `apps/web/lib/__tests__/analytics-events.test.ts` | 신규 | 구간 선택·null 빈값·중복 방지 | read |
| `apps/web/lib/session/reconcile-session.tsx` | 수정 | `addFiles` 에 `file_upload` 호출 (batch 3) | read |
| `apps/web/app/result/_result/result-view.tsx` | 수정 | `reconcile_complete` effect, `UpsellNotice` 에 props 전달 (화면, batch 4) | read |
| `apps/web/app/result/_result/upsell-notice.tsx` | 수정 | `IntersectionObserver` 로 `upsell_impression` (화면, batch 4) | read |
| `apps/web/app/result/__tests__/result-analytics.test.tsx` | 신규 | 결과 id 별 한 번, 50% 경계 | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 마운트 때 `pricing_view` (화면, batch 5) | read |
| `apps/web/app/pricing/_pricing/preregister-form.tsx` | 수정 | 저장 성공 때 `preregister_submit` (화면, batch 5) | read |
| `apps/web/app/pricing/__tests__/pricing-analytics.test.tsx` | 신규 | 열 때마다 한 번, 성공 때만 | read |

**손대지 말 것**: `next.config.ts`(`env` 가 이미 `GA4_MEASUREMENT_ID` 를 넣는다, 읽기만), `lib/preregister.ts`, `lib/reconcile/*`, `components/ui/*`, `app/page.tsx`·`app/_upload/*`(start-bar 한 줄 제외), `package.json`·lock(의존성 추가 금지), QA 소유 `test/acceptance/*`·`e2e/acceptance/*`(읽기만). TASK-3~5 의 화면 TC 가 green 그대로여야 한다.

## 3. Commit 로드맵

G = `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check --only <시험 파일>`. F = 같은 래퍼를 `--only` 없이. UL = `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`. A = QA 시험 일부는 `cd apps/web && npx vitest run test/acceptance/<파일> -t "<TC>"`.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지표 본체(구간·동의·주입·`track`) | `lib/analytics.ts`, `lib/__tests__/analytics.test.ts`, `lib/__tests__/measurement-id.test.ts` | G 두 시험 파일, A `analytics-flow.test.tsx` `-t "구간이 바뀐다"`, 이어 F 한 번 뒤 `Grep googletagmanager apps/web/out` (N절) |
| 2 | 동의 배너와 레이아웃 (화면) | `components/consent-banner.tsx`, `app/layout.tsx`, `app/_upload/start-bar.tsx`, `components/__tests__/consent-banner.test.tsx` | G `consent-banner.test.tsx` + `test/acceptance/consent.test.tsx`, UL, `web_shot.py` 시도 |
| 3 | `file_upload` 연결 | `lib/analytics-events.ts`, `lib/__tests__/analytics-events.test.ts`, `lib/session/reconcile-session.tsx` | G `analytics-events.test.ts` + `lib/session/__tests__/reconcile-session.test.tsx`, A `analytics-flow.test.tsx` `-t "TC-market-settlement-check-047"` |
| 4 | 결과 화면 이벤트 (화면) | `lib/analytics-events.ts`, `lib/__tests__/analytics-events.test.ts`, `app/result/_result/result-view.tsx`, `app/result/_result/upsell-notice.tsx`, `app/result/__tests__/result-analytics.test.tsx` | G `result-analytics.test.tsx` + `app/result/__tests__/` 기존 네 파일, A `analytics-flow.test.tsx` 전체, UL |
| 5 | 가격 안내 이벤트 (화면) | `app/pricing/page.tsx`, `app/pricing/_pricing/preregister-form.tsx`, `app/pricing/__tests__/pricing-analytics.test.tsx` | G `pricing-analytics.test.tsx` + `app/pricing/__tests__/` 기존 두 파일, UL, task V1 명령 원문, F, N절 빌드 grep |

- batch 1 은 경계값(구간)·null 빈값(ID 비어 있음)·판정 순서(ID→동의→주입)를, 3·4 는 null 빈값(구간 생략, 결과 id 중복)을, 2·4·5 는 화면 동작 판정(배너 노출, 호출 시점)을 새로 쓰고 시험 파일이 같은 batch 에 있다.
- 배너 신설과 배치(layout)는 batch 2 한 번에 한다. 줄 수(시험 제외): 1 약 90, 2 약 70, 3 약 50, 4 약 80, 5 약 20. batch 4 가 5개 파일이라 더 늘면 `upsell-notice` 를 따로 뗀다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 4, 5 | widget | QA 세 파일(`analytics-flow`·`analytics-pricing`·`consent`)을 고치지 않고 batch 마다 해당 `it` 부터 켠다: 1 에서 035 구간 경계, 2 에서 052 셋, 3 에서 047, 4 에서 035 두 개·048·049, 5 에서 036·050·051. 마지막은 task 명령 원문 | `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-0(3[56]\|4[7-9]\|5[0-2])"` 로 TC 035·036·047·048·049·050·051·052 여덟이 green 이다. |
| V2 | 5 | device | TC-034 는 S5 가 GA4 DebugView 로 본다: 시험 속성 ID 를 넣은 로컬 빌드, 동의 누르고 F-MIX 흐름. 기록 `.planning/epics/market-settlement-check/measurements/YYYY-MM-DD-ga4-debugview.md` | TC-market-settlement-check-034 는 device_manual 이라 이 task 검증의 실행 수에서 빠지고 S5 서명(GA4 DebugView 다섯 이벤트 횟수와 매개변수에 개인·거래 값 없음)으로 판정한다. 이 task 는 그 서명이 가능한 빌드를 확인한다: `GA4_MEASUREMENT_ID=G-TEST000000 SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 `grep -rl "G-TEST000000" apps/web/out/_next` 가 1건 이상이다(측정 ID 가 환경 변수로만 들어간다). |
| V2 | 5 | static | 위 환경변수 빌드와 grep 은 워커 권한이 거부해 PR CI·S5 prepare 가 돌린다(6절에 not-yet). 워커는 `next.config.ts` 가 `env` 로만 넣고 `analytics.ts` 가 그 리터럴만 읽는다는 것을 아래 unit 행으로 받친다 | 위 V2 와 같다 |
| V2 | 1 | unit | `measurement-id.test.ts`: `vi.stubEnv` 로 ID 를 바꿔 `next.config.ts` 를 다시 불러 `env.GA4_MEASUREMENT_ID` 가 그 값(비면 `''`), `output` 이 `'export'`. `analytics.ts` 소스의 `process.env` 사용이 모두 `process.env.GA4_MEASUREMENT_ID` 리터럴이다 | 위 V2 와 같다 |
| V3 | 1, 5 | static | F 가 만든 `out/` 에서 `Grep googletagmanager apps/web/out`(files_with_matches) 0건, 대조로 같은 경로에서 `__next` 는 잡힌다. `Grep "G-[A-Z0-9]{6,}"` 를 `apps/web/app`·`lib`·`components` 각각에 돌려 0건 | `GA4_MEASUREMENT_ID` 없이 빌드한 `out/` 의 HTML·JS 에 `googletagmanager` 문자열이 없고(`grep -rl googletagmanager apps/web/out` 0건), 측정 ID 가 코드에 적혀 있지 않다(`grep -rnE "G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components` 0건). |
| V3 | 1 | unit | `measurement-id.test.ts`: `app`·`lib`·`components` 아래 `__tests__` 밖 소스에 위 정규식이 0건, `googletagmanager` 는 `analytics.ts` 의 `if (process.env.GA4_MEASUREMENT_ID)` 블록 뒤에만 있다. 시험 파일도 같은 grep 에 걸리므로 ID 를 `['G', 'TEST000000'].join('-')` 로 만든다 | 위 V3 와 같다 |
| V4 | 1 | static | `analytics.test.ts` 의 `// @ts-expect-error` 줄들(`file_upload` 에 `file_name`·`email`·`amount` 키, `pricing_view` 에 아무 키)을 `tsc --noEmit`(F)이 검사한다 | `AnalyticsEvent` 의 `params` 타입이 ADR-0001 6절 그대로라 파일 이름·행 값·주문번호·금액·이메일을 실을 자리가 없다. 동의 배너 수락 버튼에 `data-sdlc-consent="accept"`, 거절 버튼에 `data-sdlc-consent="reject"` 가 있다. |
| V4 | 2 | widget | `consent-banner.test.tsx`: 저장값 없을 때 「동의」(`accept`)·「거절」(`reject`) 둘과 질문 문구, 「확인」 버튼 없음, 클릭 뒤 저장값과 사라짐 | 위 V4 와 같다 |
| V5 | 5 | static | F(`npm ci`·`tsc`·`eslint`·`vitest`(acceptance·e2e 제외)·`build`) green, UL 종료 0 | `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. TASK-1~5 가 받은 TC 가 green 그대로다. |

## 5. 리스크·트레이드오프

- 리스크: `analytics.ts` 를 import 하는 곳은 지금 QA 시험 4개뿐이라(Grep, 대조로 `reconcile-session` import 8건이 잡혀 검색이 동작함을 확인) 시그니처 변경 영향이 없다. `reconcile-session.tsx`(import 8곳, >5)는 `addFiles` 본문에 호출 하나만 더하고 시그니처·반환·상태는 그대로다. 소비자는 기본 상태에서 `track` 이 no-op 이라 기존 시험이 깨지지 않는다. graphify skip 사유: MCP 연결 끊김.
- 리스크: 빈 ID 빌드에서 `googletagmanager` 가 지워지는지는 번들러 동작에 달렸다. batch 1 끝에서 F 와 `out/` Grep 으로 먼저 본다. 남으면 `loadGtag` 본문을 같은 모양 블록으로 더 좁히고, 그래도 남으면 사람에게 올린다(주입을 별도 모듈 동적 import 로 빼는 안은 청크가 따로 생겨 같은 결과일 수 있어 기본으로 고르지 않는다).
- 리스크: 배너를 `fixed` 로 두면 고정 바와 겹친다. 변수 방식은 JS 로 높이를 재서 첫 페인트에 한 프레임 어긋날 수 있고, 시험이 겹침을 못 잰다. 대응: `web_shot.py` 로 `/` 를 375·1280 에서 찍어 본다(못 돌리면 6절에 사유를 적어 메인·사람에게 넘긴다). integration TC 는 `denied` 로 돌아 영향이 없다.
- 리스크: `IntersectionObserver` 는 안내 묶음이 화면 높이의 두 배보다 크면 50% 에 닿지 못한다. 지금 묶음은 작아 해당 없음.
- 대응: batch 마다 G 로 닫고, batch 1·5 끝에 F 를 돌린다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · widget `test/acceptance/analytics-flow.test.tsx` -t "구간이 바뀐다" 통과(035 구간 경계 1건만. 나머지 TC 는 batch 2~5 몫이라 미실행, satisfied: not-yet)<br>V2 충족(이 batch 몫) · unit `lib/__tests__/measurement-id.test.ts` (env 통과·`process.env` 형태). 환경변수 빌드 grep 은 워커 권한 밖이라 PR CI·S5 에 not-yet<br>V3 unit 충족 · `measurement-id.test.ts` (ID 모양 0건, `googletagmanager` 는 조건 블록 뒤). V3 static 은 not-yet: F 는 green 이고 `apps/web/out` Grep `googletagmanager` 0건, 대조 `__next` 는 잡힘. 다만 `msc-consent`·`data-msc-gtag` 도 `out/` 에서 0건이라 아직 어느 화면도 `analytics.ts` 를 import 하지 않아 번들에 안 들어간 상태다. 이 0건은 빈 ID 빌드에서 블록이 지워진다는 증거가 못 된다. batch 2(배너가 import)부터 다시 본다<br>V4 static · `analytics.test.ts` 의 `@ts-expect-error` 4줄을 F 의 `tsc --noEmit` 이 검사해 green. 배너 버튼은 batch 2 몫 | skip: export 시그니처·이름·타입을 바꾸지 않고 스텁 본문만 채웠다(graphify MCP 도 끊김). 소비자는 QA 시험 4개뿐 | 판별자 5개를 한 번에 넣어 `analytics.test.ts` 를 돌렸다: `rowsBucket` 의 `<` 를 `<=`, `diffBucket` 의 `<` 를 `<=`, `track` 의 ID 검사·동의 검사 삭제, `loadGtag` 의 중복 주입 가드 삭제. 11건 중 6건이 빨갛게 됐다(행 수 경계, 차이 건수 경계, ID 비어 있음, 동의 선택 전, 거절, 수락 두 번). 모두 Edit 로 원복 뒤 F green | - 테스트: `apps/web/lib/__tests__/analytics.test.ts` ← V1·V4 — 케이스 11개 / 경계값 2·판정 순서 5·null 빈값 3·화면 동작 0 (나머지 1은 매개변수 타입 `@ts-expect-error`, V4 static)<br>- 테스트: `apps/web/lib/__tests__/measurement-id.test.ts` ← V2·V3 — 케이스 5개 / null 빈값 1(환경 변수 없음 → `''`), 나머지 4는 impl-plan 4절이 지정한 소스 형태 고정(결함 종류 다섯 밖)<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V 대응. 동의·ID 게이트는 분석 이벤트를 보낼지 가르는 판정이지만 이 task 의 TC-052 가 요구하는 게이트 자체가 대상이고 impl-plan 이 unit 으로 배정했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 충족 · widget `components/__tests__/consent-banner.test.tsx`(문구, `data-sdlc-consent` 둘, 「확인」 없음, 저장값, 사라짐)<br>V1 부분 · `test/acceptance/consent.test.tsx` TC-052 셋 통과<br>V3 static 충족 · F green 뒤 `apps/web/out` Grep `googletagmanager` 0건, 대조 `msc-consent` 는 청크 1개에서 잡힘(배너가 `analytics.ts` 를 번들에 넣은 상태). `G-[A-Z0-9]{6,}` 는 `app`·`lib`·`components` 0건<br>화면 확인 미실행 · `web_shot.py` 가 `Cannot find module 'playwright'` 로 끝남(`WEB_SHOT_RESULT=fail shots=0`). 배너와 고정 바 겹침·375/1280 폭·다크는 사람이 본다. `ui_lint.py apps/web` 종료 0 | skip: MCP 끊김. `ConsentBanner` 를 쓰는 곳은 `layout.tsx` 와 QA 시험뿐 | 재방문 복원 조건을 `denied` 로 바꿔 넣고 돌려 `consent-banner.test.tsx` 2건(거절 재방문, 동의 재방문)이 빨갛게 됨. Edit 로 원복 | - 테스트: `apps/web/components/__tests__/consent-banner.test.tsx` ← V4 — 케이스 6개 / 화면 동작 4·null 빈값 2(저장값 없음, 앞선 방문 저장값) |
| 3 | V1 부분 · `analytics-flow.test.tsx` TC-047 통과 | skip: MCP 끊김. `addFiles` 시그니처는 그대로이고 본문에 호출 한 줄을 더했다 | `reportOnce` 의 `sent.add` 를 지워 `analytics-events.test.ts` 의 한 번만 보내기 1건이 빨갛게 됨. Edit 로 원복 | - 테스트: `apps/web/lib/__tests__/analytics-events.test.ts` ← V1 — 케이스 7개 / 경계값 2·null 빈값 4·판정 순서 1 |
| 4 | V1 부분 · `analytics-flow.test.tsx` TC-035 둘·048·049 통과 | skip: MCP 끊김. `UpsellNotice` 를 쓰는 곳은 `result-view.tsx` 하나(단일 파일 Grep) | `sent.add` 삭제와 `>= 0.5` 를 `> 0.5` 로 바꾼 상태에서 `result-analytics.test.tsx` 3건이 모두 빨갛게 됨. Edit 로 원복 | - 테스트: `apps/web/app/result/__tests__/result-analytics.test.tsx` ← V1 — 케이스 3개 / 화면 동작 2·경계값 1(0.49·0.5) |
| 5 | V1 충족 · task 명령 원문 `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-0(3[56]\|4[7-9]\|5[0-2])"` → 12 passed, 26 skipped(TC 035·036·047~052 여덟)<br>V2 static not-yet · 환경변수 접두 빌드는 권한 밖. unit(`measurement-id.test.ts`)이 받침. device(TC-034)는 S5 대기<br>V5 충족 · F `GATE_VERIFY_RESULT=green checks=5`, `ui_lint.py apps/web` 종료 0 | skip: MCP 끊김 | `viewed` ref 가드를 지워 `pricing-analytics.test.tsx` 의 개발 모드 두 번 실행 1건이 빨갛게 됨. Edit 로 원복 뒤 F green | - 테스트: `apps/web/app/pricing/__tests__/pricing-analytics.test.tsx` ← V1 — 케이스 4개 / 화면 동작 4 |

- batch 2~5 는 메인 세션이 직접 구현했다. batch 1 위임이 한 시간 걸려 task 시간 상한(2시간) 안에 남은 batch 넷을 위임으로 끝낼 수 없었다. revert-to-red 는 네 batch 의 변이 넷을 한 번에 넣고 새 시험 파일 넷을 돌려 20건 중 7건이 빨갛게 되는 것을 본 뒤 되돌렸다.

## N. Notes

- 착수 지점: 8ca64e9
- 빌드 grep 절차(V3): F 가 마지막 단계로 `npm run build` 를 돌려 `out/` 을 다시 만든다. 그 뒤 `Grep` 도구로 pattern `googletagmanager`, path `apps/web/out`, output_mode `files_with_matches` 를 쓴다(`out/` 은 gitignore 대상이라 경로를 직접 주고, 대조로 같은 경로의 `__next` 가 잡히는지 먼저 본다). 대조도 0건이면 측정하지 못한 것이므로 통과로 적지 않고 not-yet 로 적는다. 셸 `grep -r` 은 hook 이 막는다.
- 환경변수 접두 명령(V2 빌드)은 워커 권한이 거부한다. 같은 빌드는 `ultra.config.json` 의 `tc_runners` prepare 와 같은 방식으로 PR CI·S5 가 돌린다.
- 화면 확인: `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /` 로 배너를 켠 채(첫 방문) 375·1280 폭을 찍는다. 문구·색은 UL.
- 시험 윤곽(워커가 정한다): `analytics.test.ts` 는 localStorage 와 `process.env` 를 바꿔 `vi.resetModules` 뒤 불러 쓴다(`consent.test.tsx` 방식). `consent-banner.test.tsx` 는 `RTL render` 로 충분하다. 결과·가격 시험은 `track` 만 `vi.fn` 으로 바꾸고 `reconcile(fmixInput())` 결과를 `ResultView` 에 직접 넘긴다. 결과 id 를 새로 만들려면 `reconcile` 을 한 번 더 부른다(id 는 호출마다 새 UUID).
