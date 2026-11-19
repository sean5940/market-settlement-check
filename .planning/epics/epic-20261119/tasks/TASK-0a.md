<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0a
kind: scaffold
owner_function: engineer
risk: low
deps: []
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 공개 시그니처 스텁(ADR-0003 6절)

## 1. 목적

ADR-0003 6절 시그니처 스텁을 쓴다. 스텁은 타입 기본값만 돌려주고 기존 화면에 연결하지 않는다. 인수 테스트는 이 task 가 쓰지 않는다. 시험 자리(`apps/web/e2e/**`·`apps/web/test/**`)가 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 QA task TASK-0d 가 이 스텁 뒤에 쓴다.

- 연결되는 brief 능력 (Capability): spec 2절 REQ-epic-20261119-001~007 을 구현할 공개 심볼 자리
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 구현 task 둘이 이 스텁을 본체로 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 스텁 파일: `apps/web/lib/use-consent.ts`, `apps/web/lib/bottom-fixed.ts`, `apps/web/lib/sample-result.ts`, `apps/web/components/action-bar.tsx`, `apps/web/components/site-header.tsx`, `apps/web/components/sample-result.tsx`
  - `apps/web/lib/analytics.ts`: `subscribeConsent` 내보내기 한 개만 더한다(스텁). 기존 내보내기와 동작은 그대로다.
  - `apps/web/app/globals.css`: `@theme inline` 묶음에 `--container-frame: 60rem`(960px) 한 줄만 더한다(TASK-2 가 쓸 자리).
- 명시적 제외 (non-goals): 기존 화면·컴포넌트(`app/_upload/**`·`app/layout.tsx`·`app/result/**`·`app/pricing/**`·`components/consent-banner.tsx`)를 고치지 않는다. 스텁을 화면에 연결하지 않는다. 시험 자리(`apps/web/e2e/**`·`apps/web/test/**`)와 시험 설정(`vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`)에 쓰지 않는다(QA 소유, TASK-0d 몫). `ultra.config.json`·`.github/workflows/**` 를 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `lib/analytics.ts` 의 `getConsent`·`setConsent`·`track`(앞 에픽 TC-052 와 단위 시험이 본다). 운영 빌드의 `/`·`/result`·`/pricing` 화면(스텁을 연결하지 않으므로 그대로여야 한다).

스텁 값(타입 기본값):

- `subscribeConsent(listener)`: listener 를 부르지 않고 아무 일도 하지 않는 해제 함수를 돌려준다.
- `useConsentState()`: 늘 `'pending'`. `isActionBarFixed()`: 늘 `false`. `useBottomFixedHeight()`: 아무것도 하지 않는다.
- `BOTTOM_FIXED_ATTR`·`BOTTOM_FIXED_HEIGHT_VAR`: ADR 6절 값 그대로(상수는 스텁이 아니다).
- `ActionBar`: `<footer>{children}</footer>` 만 그린다. `SiteHeader`·`SampleResult`: 빈 조각(`<></>`)을 돌려준다. `SAMPLE_ROWS`: 빈 배열.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: [static] 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 의 `subscribeConsent` 가 context/TASK-0a.md 2절 시그니처(이름·인자·반환 타입)와 같다. `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다.
- [ ] V2: [static] 스텁이 화면에 연결되지 않았다: `grep -rlE "use-consent|bottom-fixed|sample-result|action-bar|site-header|subscribeConsent" apps/web/app apps/web/components apps/web/lib` 가 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 밖의 파일을 내지 않는다(에픽 루트에서는 0줄이다). `grep -n "container-frame" apps/web/app/globals.css` 가 한 줄을 낸다.
- [ ] V3: [unit] 인수 테스트를 뺀 필수 단위 체크 명령 `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(이 저장소의 인수 테스트 제외 꼴. ADR-0003 7절 CIC-0002, `ultra.config.json` `gates` 넷째 줄과 같다)가 0 으로 끝나고 그 출력에 `e2e/` 와 `test/acceptance/` 파일이 없다. 인수 테스트(Playwright, CIC-0003·CIC-0004)는 필수 체크와 로컬 게이트에 들지 않는다.
- [ ] V4: [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/e2e`·`apps/web/test`·`apps/web/app/_upload`·`apps/web/components/consent-banner.tsx` 는 나오지 않는다.

## N. Notes

- ADR 6절 시그니처는 context/TASK-0a.md 2절에 옮겼다. 정본은 Product `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md`(승인 blob `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e`)다. 같은 파일 3~7절의 테스트 계획 사본은 참고용이고 시험은 TASK-0d 가 쓴다(그 task 의 정본 사본은 context/TASK-0d.md).
- lite 규칙(단계 스킬 「lite 경로」)은 TASK-0a 가 인수 테스트도 쓰게 하지만 이 프로젝트는 시험 자리가 QA 소유라 직전 반복 게이트 `task_owns_check` 가 `task_path_foreign` 으로 막았다. 그래서 시험 작성을 QA task TASK-0d 로 옮겼다(INDEX N절).
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
