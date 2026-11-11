<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: market-settlement-check
task-id: TASK-9
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간)

## 판정 요약

- 만드는 것: 지금 코드를 V1~V5 에 대조해 어긋난 곳 둘을 고친다. (1) 올리기 화면의 파일이 있는 상태와 처리 중 상태에 h1 이 없다(axe `page-has-heading-one`). (2) 아래 고정 바와 동의 배너가 Tab 으로 포커스를 받은 열 선택 칸을 가린다(ui-quality 2번 규칙). 오프라인·비전송·가로 넘침·처리 시간은 어긋남이 없어 고칠 코드가 없고 측정 결과만 기록한다.
- 지금 판정할 것: 올리기 화면의 h1 자리 1건. 명세에 파일이 있는 상태와 처리 중 상태의 제목이 없어 「올린 파일」 절 제목을 h1 로 올리고 처리 중 단계 이름도 h1 로 둔다. 새 문구는 없고 Tailwind 가 제목 태그 크기를 초기화해 시각 변화도 없다. UX 요지와 다른 곳은 이 태그 수준뿐이다.
- 남은 위험: TC-031·033·039 는 prepare 빌드 없이는 판정을 못 했다(미결 표). V3 는 device 라 기준 PC 값·Lighthouse 점수·TC-054 가 S5 서명으로 남는다. 포커스 가림·다크 대비·동작 줄이기는 반복 게이트가 없다(QA 소유 경로라 시험 추가 요청 후보로 올린다). DESIGN.md 의 IBM Plex Sans KR 는 적재되지 않아 대체 서체로 그려진다(범위 밖).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-031·033·039 통과 여부 | prepare 빌드(`PREREGISTER_EMULATOR_HOST` 접두 명령)를 돌릴 수 있는 세션 | 계획 세션에서는 그 빌드 명령이 권한에 막혔다. B3 에서 워커가 돌려 통과면 해소한다. 막히면 미실행으로 적고 CI(CIC-0003)와 S5 가 판정한다 |

## 1. 가정·전제

- A1: 서비스 워커는 두지 않는다(ADR-0001 2.3). 오프라인은 첫 진입 뒤 `router.prefetch` 와 워커 미리 띄우기로 받는다. 이미 `upload-screen.tsx:30-34` 에 있고 TC-037 이 통과해 코드를 바꾸지 않는다.
- A2: ADR-0002 2.1·2.2 표와 QA 소유 경로(`apps/web/test/acceptance/**`·`apps/web/e2e/**`)는 고치지 않는다. 낡은 시험은 없었다.
- A3: 새 화면·모달을 만들지 않아 컨테이너 대안 판단은 해당 없다. 바꾸는 것은 제목 태그와 스크롤 여백뿐이다.
- A4: 측정 도구는 이미 설치된 것만 쓴다. `@playwright/test`(devDependency)와 `axe-core`(전이 의존성 `node_modules/axe-core/axe.min.js`)로 잰다. Lighthouse CLI 는 없어 점수는 미확인이고 axe 위반 수로 갈음한다. `package.json` 은 건드리지 않는다.
- A5: 이 PC 는 기준 PC 가 아니다(4코어·8GB·최신 Chrome 서명은 S5). 값은 참고다.

계획 시점 대조(코드 읽기와 임시 Playwright 프로브, 프로브는 `/tmp/task9-probe/` 에 있고 커밋 대상이 아니다).

| 항목 | 결과 |
|---|---|
| vitest 인수(`test/acceptance`) | 7파일 38건 통과 |
| Playwright 전체(`firebase-tools emulators:exec` 로 감쌈) | 29건 중 26 통과. 실패 3: TC-031·033·039 의 「사전 등록 완료」 문구가 안 뜬다 |
| 실패 원인(추정) | `out/` 이 기본 게이트 빌드라 에뮬레이터 호스트가 안 들어갔다. `out/_next/static/chunks` 에 `demo-market-settlement-check` 가 없고 `__/firebase/init.json`(`preregister.ts:41`)만 있다. prepare 빌드 뒤 재실행하면 닫힌다 |
| TC-037 오프라인 | 통과 |
| TC-039 요청 내용(사전 등록 직전까지) | 요청 24건에 금지 값 0 POST·PUT 0 호스트 `127.0.0.1:3000` 하나. 정적 확인: `fetch(` 는 `preregister.ts:41` 한 곳 `track` 의 params 는 구간값뿐 |
| F-BIG 처리 시간(V3) | 「대조 시작」 클릭부터 `02.result_table` 보임까지 2.87초·2.90초. 읽기(`01.col_map` 까지) 약 0.35초. 페이지 JS 힙 47MB. 브라우저 전 프로세스 RSS 합 피크 약 1.05GB(100ms 표본) |
| axe(라이트·다크 동일) | `/` 빈 화면·`/result`(시트 포함)·`/pricing`(오류·저장 실패 포함)·읽기 실패·받지 않은 파일은 위반 0. 위반 1종: 파일이 있는 `/`(열 확인·읽기 실패·막음 안내)의 `page-has-heading-one`. 처리 중 상태는 `<h1>` 이 없는 구조라 같은 위반이 날 것이나 1초 안에 끝나 못 띄웠다 |
| V4 넘침·scrollY·콘솔 | 375·1280 모두 `scrollWidth <= innerWidth`(동의 배너 보임·숨김 모두). 첫 로드 `scrollY` 0. 콘솔 오류 0 |
| V4 키보드 | Enter 로 파일 선택 창 열림 → 시작 → 근거 시트 → ESC 후 포커스 복귀까지 통과. 어긋남: 열 확인 select 가 아래 고정 바에 가린다(375×700 에서 `map_order_status` 하단 29px 가림 1280×800 에서 `map_order_date` 하단 29px 가림 동의 배너가 있으면 더 많다). 원인 `html` 에 `scroll-padding-bottom` 이 없다 |
| 수정 검증(주입) | 같은 프로브에 `html{scroll-padding-bottom:calc(var(--consent-banner-height,0px)+var(--start-bar-height,0px))}` 를 주입하면 12번 Tab 모두 하단이 바 위에 든다 |
| V4 동작 줄이기 | 모션은 `components/ui/progress.tsx:19` 한 곳이고 `motion-reduce:transition-none` 이 있다 |
| V4 ui_lint | 종료 0 |
| V5 게이트 | 입력 근거(base 에서 green)를 따른다. 이 세션에서 래퍼는 돌리지 않았다 |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/_upload/upload-screen.tsx` | 수정 | 파일이 있는 상태의 「올린 파일」 제목(143행 `<h2>`)을 `<h1>` 로 올린다 | read |
| `apps/web/app/_upload/progress-panel.tsx` | 수정 | 처리 중 단계 이름(36행 `<p ... aria-live>`)을 `<h1>` 로 바꾼다 | read |
| `apps/web/app/__tests__/upload-page.test.tsx` | 수정 | 두 상태에 h1 이 하나인 시험을 더한다(실패 시 h2·p 로 되돌리면 빨개진다) | read |
| `apps/web/app/globals.css` | 수정 | `@layer base` 에 `html { scroll-padding-bottom }` 을 더해 고정 바와 배너가 포커스 칸을 가리지 않게 한다 | read |
| `.planning/epics/market-settlement-check/measurements/2026-11-12-TASK-9.md` | 신규 | V3·V4 측정 기록(device 행의 기록 경로) | read |
| `apps/web/lib/reconcile/client.ts`·`apps/web/lib/session/reconcile-session.tsx` | 변경 없음(대조) | 워커 미리 띄우기·1초 처리 중 타이머. 처리 시간 어긋남 없음 | read |
| `apps/web/app/layout.tsx`·`apps/web/app/_upload/start-bar.tsx`·`apps/web/components/consent-banner.tsx` | 변경 없음(대조) | 두 고정 요소가 높이를 `--start-bar-height`·`--consent-banner-height` 로 `<html>` 에 적는다. B2 가 이 값을 쓴다 | read |
| `apps/web/lib/preregister.ts`·`apps/web/lib/analytics.ts` | 변경 없음(대조) | 비전송 정적 확인(요청 경로는 init.json 과 Firestore SDK 뿐) | read |
| `apps/web/e2e/acceptance/offline.spec.ts`·`privacy.spec.ts`·`layout.spec.ts`·`apps/web/playwright.config.ts`·`ultra.config.json` | 변경 없음(QA 소유·실행만) | TC-037·039·041 과 실행기 | read |

**손대지 말 것**: ADR-0002 2.1·2.2 표. `apps/web/test/acceptance/**`·`apps/web/e2e/**`(QA 소유). TASK-1~8 이 받은 모든 TC 의 기대값. `package.json`(의존성 추가 금지). 서비스 워커.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 올리기 화면의 파일이 있는 상태와 처리 중 상태에 제목 h1 을 둔다 | `apps/web/app/_upload/upload-screen.tsx` `apps/web/app/_upload/progress-panel.tsx` `apps/web/app/__tests__/upload-page.test.tsx` | 새 시험 2개(화면 동작 판정: 조건부 렌더 게이트). 파일 둘을 올려 열 확인이 보일 때 h1 하나·처리 중 묶음이 보일 때 h1 하나(앞 상태는 기존 시험 147행 근처의 파일 올리기 도우미 후자는 573·637행의 읽기 붙들기 도우미를 재사용). `cd apps/web && npx vitest run app/__tests__/upload-page.test.tsx`. revert-to-red: 태그를 되돌리면 두 시험이 빨개진다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 0. `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-9 / /pricing /result` 로 화면이 전과 같은지 본다(`.shots/` 커밋 금지). 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` |
| 2 | 아래 고정 바와 동의 배너가 포커스 칸을 가리지 않게 스크롤 여백을 둔다 | `apps/web/app/globals.css` | `@layer base` 안에 `html { scroll-padding-bottom: calc(var(--consent-banner-height, 0px) + var(--start-bar-height, 0px)); }`. 렌더 간격 값이라 새 시험은 쓰지 않는다(test-conventions 「쓰지 않는 것」). 빌드를 새로 한 뒤 프로브 `cover`·`kbd` 를 돌려 열 확인 Tab 순회에서 포커스 칸 하단이 바 상단 이하임을 기록한다(375×700·1280×800 동의 거절·미선택 네 조합). ui_lint 0. web_shot 로 시각 변화가 없음을 본다. 래퍼 |
| 3 | 통합 확인 기록(측정·V4 아홉 줄·인수 재실행)을 남긴다 | `.planning/epics/market-settlement-check/measurements/2026-11-12-TASK-9.md` (구현 문서 6절의 기록이 함께 커밋된다) | 아래 M1~M5 를 돌려 기록한다 |

B3 측정 절차(워커가 돌린다. 막히면 우회하지 않고 미실행과 사유를 기록한다):

- M1 인수 재실행: `cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build` 뒤 `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test"` 와 `cd apps/web && npx vitest run test/acceptance`. 목표는 실패 0. 일부만 남으면 이름을 모두 적는다. 기대값이 계획 원문(test-plan)과 달라 red 인 시험은 고치지 않고 「시험 수정 요청 대상」 으로 경로·TC·이유를 적는다.
- M2 F-BIG: `/tmp/task9-probe/big.spec.ts` 를 `cd apps/web && npx playwright test --config /tmp/task9-probe/playwright.config.ts big` 로 돌린다. 고정 파일 생성기의 `fbigOrderXlsx()`·`fbigSettleCsv()` 를 올리고 「대조 시작」 클릭부터 `02.result_table` 보임까지(ms)와 CDP `Performance.getMetrics` 의 `JSHeapUsedSize` 를 적는다. 탭 전체 메모리는 `mem` 프로브(브라우저 프로세스 RSS 합 피크)로 갈음하고 작업 관리자 값은 미확인으로 둔다.
- M3 접근성: `axe`·`banner`·`states` 프로브(라이트·다크 각각)를 돌려 위반 수를 적는다. 목표는 전 상태 위반 0. Lighthouse 점수는 미확인으로 남긴다.
- M4 V4 아홉 줄: 375·1280 넘침(`banner`·`states` 의 `fits`) / 첫 로드 `scrollY` 0·콘솔 오류 0(`axe`·`banner`) / 다크 대비(`axe` 다크) / 키보드(`kbd`·`cover`) / 동작 줄이기(`progress.tsx` 의 `motion-reduce` 와 다른 모션 없음을 소스로) / ui_lint 0 / 빈·로딩·오류 상태(`states` 와 기존 시험 `progress.test.tsx`·`upload-page.test.tsx`) / Title Case 없음(소스 문구) / 2절 「사람」 행(web_shot 그림 대조: 색만으로 뜻 전하기·큰 숫자 히어로·일괄 등장 효과). 줄마다 결과를 한 줄씩 적는다.
- M5 비전송: `privacy` 프로브(동의 수락·사전 등록 직전까지)를 돌리고 M1 의 TC-039 결과와 함께 적는다.
- 프로브가 `/tmp/task9-probe/` 에 없으면 같은 흐름으로 다시 쓴다. 저장소 안에 탐침 파일을 남기지 않는다. 프로브는 `apps/web/out/` 을 `serve` 로 읽으므로 B1·B2 뒤 빌드를 새로 한 다음 돌린다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `e2e/acceptance/offline.spec.ts`(TC-037)·`privacy.spec.ts`(TC-039) 를 M1 명령으로 돈다. TC-037 은 계획 시점에 통과. TC-039 는 prepare 빌드 뒤에 판정 | V1: [integration] TC 037·039 가 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-0(37\|39)`). TC-041(화면 폭)은 TASK-7·8 이 받았고 여기서는 V2 전체 실행에 든다. TC-039 는 동의 수락 상태로 돌고 POST·PUT 요청이 Firestore 에뮬레이터 주소뿐이다. |
| V2 | 3 | integration | M1 의 `npx playwright test` 패턴 없이 29건 실패 0 | V2: [integration] 인수 스위트 전체가 green 이다: `cd apps/web && npx vitest run test/acceptance` 실패 0, 그리고 TASK-3 N절 명령으로 `npx playwright test`(패턴 없이) 실패 0. |
| V2 | 3 | widget | `cd apps/web && npx vitest run test/acceptance` 7파일 38건 실패 0(계획 시점 통과) | V2: [integration] 인수 스위트 전체가 green 이다: `cd apps/web && npx vitest run test/acceptance` 실패 0, 그리고 TASK-3 N절 명령으로 `npx playwright test`(패턴 없이) 실패 0. |
| V3 | 3 | device | M2·M3·M5 절차를 돌려 `.planning/epics/market-settlement-check/measurements/2026-11-12-TASK-9.md` 에 F-BIG 1회 값·탭 메모리·세 화면 axe 결과를 적고 6절에 요약한다. 기준 PC 값·Lighthouse 점수는 S5 서명 | V3: [device] TC 038(기준 PC 10초)·040(Lighthouse 접근성 90)·054(실제 마켓 파일)는 device_manual 이라 이 task 검증의 실행 수에서 빠지고 S5 서명으로 판정한다. 이 task 는 서명이 가능한 상태를 확인한다: 고정 파일 생성기의 F-BIG(주문 3,000행·정산 10,000행)로 로컬 운영 빌드에서 「대조 시작」 부터 결과 표까지 1회 잰 값과 세 화면의 axe 또는 Lighthouse CLI 접근성 결과를 구현 문서 6절에 적는다. |
| V3 | 1 | widget | `app/__tests__/upload-page.test.tsx` 에 파일을 올린 뒤와 처리 중에 h1 하나 단언(axe 가 낸 위반을 막는 회귀 방어) | V3: [device] TC 038(기준 PC 10초)·040(Lighthouse 접근성 90)·054(실제 마켓 파일)는 device_manual 이라 이 task 검증의 실행 수에서 빠지고 S5 서명으로 판정한다. 이 task 는 서명이 가능한 상태를 확인한다: 고정 파일 생성기의 F-BIG(주문 3,000행·정산 10,000행)로 로컬 운영 빌드에서 「대조 시작」 부터 결과 표까지 1회 잰 값과 세 화면의 axe 또는 Lighthouse CLI 접근성 결과를 구현 문서 6절에 적는다. |
| V4 | 1, 2, 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(batch 마다) | V4: `references/ui-quality.md` 5절 출시 전 확인 아홉 줄을 세 화면에 대해 한 줄씩 확인하고 결과를 구현 문서 6절에 적는다(375·1280 넘침, 첫 로드 `scrollY` 0·콘솔 오류 0, 다크 대비, 키보드만으로 주 흐름, 동작 줄이기, ui_lint 0, 빈·로딩·오류 상태, Title Case 없음). |
| V4 | 2, 3 | integration | TC-041(`layout.spec.ts`) 이 375·1280 넘침을 반복 게이트로 받는다. 나머지 줄(`scrollY`·콘솔·다크 대비·키보드 포커스 가림)은 M4 프로브 1회 기록이고 반복 게이트는 없다 | V4: `references/ui-quality.md` 5절 출시 전 확인 아홉 줄을 세 화면에 대해 한 줄씩 확인하고 결과를 구현 문서 6절에 적는다(375·1280 넘침, 첫 로드 `scrollY` 0·콘솔 오류 0, 다크 대비, 키보드만으로 주 흐름, 동작 줄이기, ui_lint 0, 빈·로딩·오류 상태, Title Case 없음). |
| V5 | 1, 2, 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(tsc·eslint·단위 vitest·build)와 ui_lint 종료 0 | V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. |

## 5. 리스크·트레이드오프

- 리스크: h1 승격이 기존 시험의 제목 기대를 깬다. 대응: `e2e` 와 `test/acceptance` 에서 `h1`·`h2`·heading 을 찾는 단언은 없고(Grep 확인) `upload-page.test.tsx` 의 h1 단언(147행)은 빈 화면 기준이라 그대로다. 처리 중 `<p>` 를 `<h1>` 로 바꿔도 시험은 `data-ux-key` 로 찾는다(`progress.test.tsx:50`).
- 리스크: 처리 중 단계 이름이 h1 이 되면 단계가 바뀔 때마다 제목이 바뀐다. 대응: `aria-live="polite"` 를 그대로 두어 읽힘 방식은 같다. 문제가 보이면 `<main>` 에 `sr-only` h1 을 두는 쪽으로 바꾼다(판정 요약 1건).
- 리스크: `scroll-padding-bottom` 은 변수가 없는 `/pricing`·`/result` 에서 0 이 되어 영향이 없다. 동의 배너가 있으면 그 높이만큼만 더해진다. 값이 `<html>` 에 적히므로 `html` 규칙에서 읽힌다.
- 리스크: 결과 표가 10,750 행을 모두 그려 브라우저 RSS 가 약 1GB 까지 오른다. 8GB PC 에서는 안 넘지만 입력이 커지면 위험하다. 이 task 범위(F-BIG 까지)에서는 고치지 않고 S5 서명 때 탭 메모리와 함께 본다.
- 리스크: TC-031·033·039 가 prepare 빌드 뒤에도 빨개질 수 있다(원인 확신도 추정). 대응: 구현이 틀리면 이 task 에서 고치고 시험이 어긋나면 시험 수정 요청으로 올린다.
- 시험 추가 요청 후보(필수 아님 QA 소유): e2e 에 (a) 열 확인 Tab 순회에서 포커스 칸 하단이 고정 바 상단 이하 (b) 세 화면 axe 위반 0. 지금은 반복 게이트가 없다.
- graphify skip 사유: MCP 연결 실패와 worktree 차단. 대신 Grep 으로 호출처를 확인했다(`ProgressPanel` 은 `upload-screen.tsx:109` 한 곳 `UploadScreen` 은 `app/page.tsx:4` 한 곳). 두 심볼 모두 호출처 5 이하라 분할 불필요. 변경은 태그 수준이라 시그니처가 같다.
- 범위 밖으로 남긴 관찰: `globals.css` 의 `--font-sans` 첫 값 IBM Plex Sans KR 은 `@font-face`·`next/font` 도 폰트 파일도 없어 쓰이지 않는다. 적재하려면 자산이나 의존성이 필요하다.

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
| 1 | V3(B1 몫: h1 회귀 방어) 충족 · widget `apps/web/app/__tests__/upload-page.test.tsx` 32건 통과. V3 의 device 몫(F-BIG·axe·Lighthouse)은 B3·S5 대기<br>V4(B1 몫: ui_lint) 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 나머지 아홉 줄은 B3<br>V5 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=ef9a9a5`(tsc·eslint·단위 vitest·build)<br>빈 화면 h1 과 겹침 없음: 빈 화면 h1 과 「올린 파일」 h1 은 `empty ? : ` 두 갈래라 함께 그려지지 않고 처리 중은 앞에서 따로 return 한다. `layout.tsx`·`components/` 에 h1 없음(Grep) | skip: export 이름·props·시그니처가 그대로다(`ProgressPanel` 은 안쪽 태그만 바꿈). graphify MCP 는 연결 실패 | 판별자: `upload-screen.tsx` 의 h1 을 h2 로 `progress-panel.tsx` 의 h1 을 p 로 Edit 로 되돌리고 `--only` 래퍼 실행. 결과 새 시험 2개만 실패(0 개 h1) 나머지 30 통과 `GATE_PARTIAL_RESULT=red`. 고친 태그로 되돌린 뒤 `git diff` 로 의도한 세 파일 변경만 남은 것을 확인 | 테스트: `apps/web/app/__tests__/upload-page.test.tsx` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(「주문·정산 파일을 고르면 열 확인이 보이는 화면에 제목 h1 이 하나만 있다」 「파일을 고르고 읽기가 오래 걸리면 처리 중 묶음이 보이는 화면에 제목 h1 이 하나만 있다」)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 두 시험은 서로 다른 파일의 태그(열 확인 상태·처리 중 상태)를 본다. 한 태그씩 따로 되돌려 보지는 않았다<br>주석 문체: 직역·의인화·자리 0건(새 주석 없음) |
| 2 | V4 충족(포커스 가림) · 프로브 `cover` 를 주입 없이 돌려 375x700·1280x800 과 동의 거절·미선택 네 조합에서 열 선택 칸 여섯이 모두 바 위에 든다. ui_lint 종료 0. `WEB_SHOT_RESULT=ok shots=9`<br>V5 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=65c1f95` | 호출하지 않음. CSS 한 규칙이고 심볼이 바뀌지 않는다 | 해당 없음. 고치기 전 값은 계획 시점 프로브(29px 가림)다 | 테스트: 없음(렌더 간격 값이라 시험을 쓰지 않았다)<br>주석 문체: `globals.css` 에 왜 여백을 두는지 두 줄 |
| 3 | V1 충족 · TC-037·039 통과(에뮬레이터 호스트 빌드, 작업자 1)<br>V2 충족(작업자 1) · vitest 인수 38건 실패 0, Playwright 29건 실패 0. 작업자 4 로는 TC-031 이 TC-039 와 에뮬레이터를 같이 써서 1건 실패한다(시험 간섭, 이 task 가 바꾼 코드와 무관, QA 소유라 고치지 않음)<br>V3 대기 — device · F-BIG 2,921ms·2,983ms, JS 힙 47.3MB, RSS 피크 951MB. axe 는 잰 상태에서 위반 0 이고 처리 중 상태는 1초 안에 끝나 재지 못했다(h1 하나인 것은 단위 시험만 받는다). Lighthouse 점수와 기준 PC 값은 미확인(S5)<br>V4 일부 충족 · 넘침, `scrollY`·콘솔, 키보드, ui_lint, 빈·로딩·오류 상태, Title Case 여섯 줄은 실행으로 확인했다. 검증 제한 셋: 다크 대비는 axe 위반 0 이지만 차이 없음 상태의 15칸은 axe 가 판정하지 못했다. 동작 줄이기는 소스 확인뿐이고 브라우저 설정을 켜고 보지 않았다. 사람이 보는 줄은 `/` 375 한 장만 봤다<br>V5 충족 · 문서 커밋 뒤 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=3e79dd0 tree=b25cd55bab572943d4630a09fd725cd97ff16e0f`(그 뒤로는 이 6절 기록만 고쳤다), ui_lint 종료 0<br>시험 수정 요청 후보: TC-031·039 가 에뮬레이터를 같이 쓴다(`apps/web/e2e/acceptance/pricing.spec.ts:53`, `privacy.spec.ts:65`). `playwright.config.ts` 와 `.github/workflows/ci.yml:78` 이 작업자 수를 주지 않아 CI 실행기 코어 수에 따라 빨개질 수 있다. N절의 「시험 수정 요청 대상: 없음」 은 계획 시점 기록이고 이 줄이 뒤의 사실이다<br>리뷰 반박 없음. 사전 리뷰의 확인필요 넷(처리 중 axe 미측정, V4 표기, TC-031 후보, 마지막 게이트 sha)을 이 행에 적었다<br>기록: `measurements/2026-11-12-TASK-9.md` | 호출하지 않음. 코드 변경 없음 | 해당 없음 | 테스트: 없음(기록만)<br>결정 기록: 판정 요약의 미결 사안(TC-031·033·039)은 에뮬레이터 호스트 빌드 뒤 작업자 1 실행에서 통과해 닫혔다. 빌드는 환경변수 접두 대신 `apps/web/.env.production.local` 로 만들고 지웠다. 새로 남은 것은 병렬 실행 때 TC-031 간섭이다 |

## N. Notes

- 착수 지점: ef9a9a5
- 임시 프로브(`/tmp/task9-probe/` 의 `playwright.config.ts` 와 `big`·`mem`·`axe`·`banner`·`states`·`cover`·`kbd`·`privacy`·`nodiff`·`progress` 스펙)는 계획 세션이 만든 임시 파일이고 커밋 대상이 아니다. 설정 파일은 `apps/web` 의 `@playwright/test` 를 절대 경로로 불러 `out/` 을 `serve` 로 띄운다.
- 계획 세션에서 `PREREGISTER_EMULATOR_HOST` 접두 빌드는 권한에 막혔고 `npx firebase-tools emulators:exec ... "npx playwright test"` 와 `npx playwright test --config /tmp/...` 는 돌았다. 우회하지 않았다.
- TC-054 가 형식 모름이나 틀린 기본 연결을 내면 ADR-0002 2.1·2.2 표를 고칠 결함이다. 이 task 에서 표를 바꾸지 않고 S5 결함으로 남긴다.
- 브리프 5.5 에 「프로젝트 DESIGN.md」 하위 절이 있다. 저장소에는 DESIGN.md 파일이 없다.
- 시험 수정 요청 대상: 없음.
