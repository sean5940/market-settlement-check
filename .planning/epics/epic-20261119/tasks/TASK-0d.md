<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0d
kind: scaffold
owner_function: qa
risk: medium
deps: [TASK-0a]
authors: [TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-003, TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009, TC-epic-20261119-010, TC-epic-20261119-011]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 실행 환경과 인수 테스트(Playwright 8, 회귀 보존 vitest 3, jsdom ResizeObserver 대역)

## 1. 목적

테스트 계획이 integration 층(Playwright)과 widget 층(vitest jsdom)을 배정했다. 이 QA task 가 실행 환경 맞춤 한 가지(jsdom `ResizeObserver` 빈 대역)와 테스트 계획의 자동 TC 열하나를 쓴다. 시험 자리(`apps/web/e2e/**`·`apps/web/test/**`)와 시험 설정은 QA 소유라 엔지니어 스텁 task(TASK-0a)가 쓸 수 없어 이 task 가 맡는다. TC-001~008 은 TASK-0a 의 스텁(화면에 연결하지 않은 상태) 위에서 컴파일되고 assertion 으로 실패한다(red-first). TC-009~011 은 승인된 테스트 계획이 `baseline: green` 을 단 회귀 보존 TC 라 처음부터 green 이다.

- 연결되는 brief 능력 (Capability): spec 2절 AC-epic-20261119-001~008 의 자동 확인과 4절 지표 이벤트 보존 확인
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 구현 task 둘이 이 시험을 green 으로 만드는 것으로 검증받는다. vitest 시험 안에서 `new ResizeObserver(...)` 가 오류 없이 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/e2e/epic-20261119/**`(새 Playwright 시험 TC-001~008 과 이 디렉토리 전용 도우미)
  - `apps/web/test/regression/epic-20261119/**`(새 vitest 시험 TC-009~011)
  - `apps/web/vitest.setup.ts`(`ResizeObserver` 대역 추가), `apps/web/e2e/env/resize-observer.test.ts`(새 환경 확인 시험. vitest 가 돈다)
- 명시적 제외 (non-goals): 제품 코드(`apps/web/app/**`·`components/**`·`lib/**`)를 고치지 않는다. `vitest.config.ts`·`playwright.config.ts` 를 고치지 않는다(기본 include 가 `test/regression/**/*.test.tsx` 를 잡고 `testMatch` 가 `e2e/epic-20261119/**/*.spec.ts` 를 잡는다. V3 로 확인만 한다). 앞 에픽 시험(`apps/web/e2e/acceptance/**`·`apps/web/test/acceptance/**`)을 고치지 않는다. `ultra.config.json`·`.github/workflows/**` 를 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `vitest.setup.ts` 의 `MockIntersectionObserver` 와 `notifyIntersection`(앞 에픽 하네스가 가져다 쓴다). 기존 단위 시험 `components/__tests__/consent-banner.test.tsx`·`app/__tests__/start-bar.test.tsx` 는 `ResizeObserver` 가 있어도 없어도 통과해야 한다. 필수 체크 명령 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 는 `test/regression/**` 를 돌리므로 TC-009~011 이 red 면 게이트가 막힌다.

## 3. 의존성

- 선행 task: TASK-0a(스텁. 인수 테스트는 스텁이 있는 에픽 루트 위에서 red-first 를 판정한다)
- 외부 자원·결정: 없음. 고정 파일은 앞 에픽 생성기(`apps/web/test/acceptance/fixtures/build-fixtures.ts`)의 F-MIX 만 쓴다.

## 4. 검증 기준

- [ ] V1: [static] `apps/web/vitest.setup.ts` 가 `globalThis.ResizeObserver` 가 없을 때만 `observe`·`unobserve`·`disconnect` 가 아무 일도 하지 않는 대역을 전역에 둔다. 콜백을 부르지 않는다(대역이 있어도 구현 전 동작이 달라지지 않는다. context/TASK-0d.md 6절).
- [ ] V2: [unit] 환경 확인 시험 `apps/web/e2e/env/resize-observer.test.ts` 가 `typeof ResizeObserver` 가 `'function'` 이고 `new ResizeObserver(() => {}).observe(document.body)` 와 `disconnect()` 가 던지지 않는 것을 단언한다. `cd apps/web && npx vitest run e2e/env` 가 0 으로 끝난다.
- [ ] V3: [static] 설정을 고치지 않고 두 시험 자리가 잡힌다: `apps/web/vitest.config.ts` 의 `test.include` 가 없거나(기본값) `test/regression/**` 를 품고, `apps/web/playwright.config.ts` 의 `testDir` 이 `e2e`, `testMatch` 가 `**/*.spec.ts` 다. `git diff --name-only origin/epic/epic-20261119...HEAD` 에 두 설정 파일이 없다.
- [ ] V4: [integration] TC-epic-20261119-001~008 이 `apps/web/e2e/epic-20261119/` 의 `.spec.ts` 에 테스트 이름 앞머리 `TC-epic-20261119-NNN` 으로 있고(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119 | sort -u` 가 여덟 줄) 전제·동작·관측 결과가 context/TASK-0d.md 3절·4절의 TC 원문과 같다. 고정 요소 집합 F 는 원문 「integration 공통 절차」 대로 동작(계산된 `position` 과 100px 스크롤 뒤 사각형)으로 구하고 `data-bottom-fixed` 속성으로 구하지 않는다.
- [ ] V5: [widget] TC-epic-20261119-009·010·011 이 `apps/web/test/regression/epic-20261119/` 에 같은 앞머리로 있고(`grep -rhoE "TC-epic-20261119-0(09|10|11)" apps/web/test/regression/epic-20261119 | sort -u` 가 세 줄) 관측 결과가 context/TASK-0d.md 5절의 TC 원문과 같다.
- [ ] V6: [integration] red-first: `cd apps/web && npm run build` 뒤 `cd apps/web && npx playwright test e2e/epic-20261119 --reporter=list` 에서 TC-001~008 이 모두 실패하고 실패 원인이 기대 요소·값 없음(assertion)이다. 파일 로딩 오류와 컴파일 오류는 0 이다. 이 여덟에는 green 예외가 없다.
- [ ] V7: [widget] `baseline: green`: `cd apps/web && npx vitest run test/regression/epic-20261119` 에서 TC-009·010·011 이 모두 통과한다. 승인된 테스트 계획이 이 셋에 `baseline: green` 을 달았다(context/TASK-0d.md 5절 링크 줄). 다른 TC 에는 이 예외를 쓰지 않는다.
- [ ] V8: [static] 회귀 보존 시험이 이 에픽의 새 요소에 기대지 않는다: `grep -rnE "epic_20261119|data-bottom-fixed|subscribeConsent|SAMPLE_ROWS|use-consent|bottom-fixed" apps/web/test/regression/epic-20261119` 가 0줄이다.
- [ ] V9: [unit] 인수 테스트(Playwright)가 필수 체크와 로컬 게이트에서 빠지고 기존 시험이 그대로 통과한다: `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(ADR-0003 7절 CIC-0002, `ultra.config.json` `gates` 넷째 줄과 같다)가 0 으로 끝나고 그 출력에 `e2e/epic-20261119` 파일이 없으며 `test/regression/epic-20261119` 의 세 TC 가 들어 있다. `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다.
- [ ] V10: [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/app`·`apps/web/components`·`apps/web/lib`·`apps/web/e2e/acceptance`·`apps/web/test/acceptance` 는 나오지 않는다.

## N. Notes

- TC 원문·공통 절차·실행 환경·「시험이 관측하는 약속」·UX Key 는 context/TASK-0d.md 에 옮겼다. 정본은 Product `epics/epic-20261119/test-plan.md`(승인 blob `50ef4dac0c615649a5a7fa76ac217b99feecbdf3`)와 `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md`(승인 blob `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e`)다.
- Playwright 시험은 `apps/web/e2e/epic-20261119/` 안의 도우미만 쓴다. 앞 에픽 `e2e/acceptance/helpers.ts` 의 `test`(동의를 `denied` 로 미리 넣는다)를 쓰면 「동의 전」 전제가 깨진다. 고정 파일 바이트는 `test/acceptance/fixtures/build-fixtures.ts` 에서 가져온다. 이 에픽 Key 선택자는 `[data-ux-key="ux.epic_20261119.01.<element>"]`, 앞 에픽 Key 는 `[data-ux-key="ux.market_settlement_check.NN.<element>"]` 다.
- 시험 파일에 `beforeAll`·`afterEach` 류 공통 머리 단언을 두지 않는다. TC 하나가 자기 관측 결과만 단언해야 구현 task 하나로 그 TC 가 green 이 된다(TC 배정은 INDEX N절).
- 시험은 TASK-0a 의 스텁 심볼(`lib/use-consent.ts`·`lib/bottom-fixed.ts`·`lib/sample-result.ts` 등)을 가져오지 않는다. Playwright 시험은 DOM 만, 회귀 보존 시험은 앞 에픽 함수만 본다.
- TC-010 의 측정 ID 대역은 `apps/web/test/acceptance/consent.test.tsx`(앞 에픽 TC-052)의 방법을 그대로 쓴다. 그 파일을 가져오거나 고치지 않고 같은 방법을 새 파일에 쓴다.
- widget 하네스는 `apps/web/test/acceptance/harness.tsx` 를 가져다 쓴다(옮기지 않는다).
- 환경 확인 시험을 `e2e/env/` 에 두는 것은 앞 에픽의 `e2e/env/fixtures.test.ts` 와 같은 자리다. 필수 체크 명령은 `--exclude 'e2e/**'` 로 이것을 빼고 플래그 없는 `vitest run` 이 돌린다.
- V6 의 `npx playwright test` 는 지금 `ultra.config.json` `allowlist` 에 없다(INDEX N절 열린 점). 거부되면 명령을 바꿔 돌리지 말고 PR 본문에 그 사실을 적는다. red-first 판정은 task 검증의 Playwright 실행기(`tc_runners`)가 한다.
- 사전 등록을 저장하는 TC 가 없어 Firestore 에뮬레이터 설정은 바꾸지 않는다. `.tool-versions` 도 그대로다.
- 시험 글이 계획과 어긋나는 것이 드러나면 TC 문장을 고쳐 쓰지 않고 S3 테스트 계획을 고칠 상류 결함으로 남긴다.
- stack_references: ~/.ai-config/references/test-conventions.md, ~/.ai-config/references/infra/integrations.md, ~/.ai-config/references/ui-quality.md
