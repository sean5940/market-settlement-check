<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-0d
kind: scaffold
owner_function: qa
risk: low
deps: [TASK-0a]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-0d-c10a09cda1a2
---

# TASK-0d: 테스트 실행 환경(vitest·Playwright 설정)

## 1. 목적

테스트 계획이 integration 층(Playwright, `apps/web/e2e/`)과 widget 층(vitest jsdom, `apps/web/test/acceptance/`)을 배정했다. 두 실행기의 설정을 QA 가 먼저 둬서 인수 테스트(TASK-0b)와 CI(TASK-0c)가 같은 환경으로 돈다.

- 연결되는 brief 능력 (Capability): 테스트 계획 4절 실행 환경
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 시험이 하나도 없어도 CIC-0002 명령이 0 으로 끝나고 Playwright 가 정적 빌드 `out/` 을 띄운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/vitest.config.ts`, `apps/web/vitest.setup.ts`, `apps/web/playwright.config.ts`
- 명시적 제외 (non-goals): 시험 본문·하네스·고정 파일(TASK-0b). 제품 코드. CI workflow(TASK-0c).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 `tsconfig.json` 경로 별칭 `@/`.

## 3. 의존성

- 선행 task: TASK-0a(`package.json` 의 vitest·jsdom·@testing-library·@playwright/test·정적 서버 devDependencies)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: [static] `vitest.config.ts` 가 environment `jsdom`, `setupFiles: ['./vitest.setup.ts']`, 별칭 `@` → `apps/web/`, `passWithNoTests: true` 를 둔다. `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 시험 0개인 지금 0 으로 끝난다(CIC-0002 가 진입 웨이브부터 green).
- [ ] V2: [static] `vitest.setup.ts` 가 `IntersectionObserver` 대역을 전역에 두고(관찰 대상과 콜백을 기록해 시험이 `intersectionRatio` 를 알릴 수 있다) `@testing-library/jest-dom` 단언을 등록한다. 대역이 없는 jsdom 에서 `new IntersectionObserver(() => {})` 가 오류 없이 만들어진다.
- [ ] V3: [integration] `playwright.config.ts` 가 `testDir: 'e2e'`, 프로젝트 chromium 하나, `webServer` 가 `out/` 을 `http://127.0.0.1:3000` 으로 정적으로 띄우는 명령(`reuseExistingServer: !process.env.CI`), `use.baseURL` 이 같은 주소다. `cd apps/web && npx playwright test --list` 가 0 으로 끝난다.
- [ ] V4: [static] `cd apps/web && npx tsc --noEmit && npx eslint .` 가 세 설정 파일을 포함해 오류 0 이다.

## N. Notes

- 테스트 계획 4절의 실행 환경 원문은 context/TASK-0d.md 에 옮겼다.
- `passWithNoTests` 는 테스트 계획에 없는 설정이다. ADR-0001 7절 CIC-0002 명령은 시험이 없으면 vitest 가 1 로 끝나 진입 웨이브 동안 필수 체크가 red 가 된다. 명령은 그대로 두고 설정으로 막는다.
- 정적 서버 패키지가 TASK-0a 의 devDependencies 에 없으면 이 task 를 blocked 로 두고 TASK-0a 소유자에게 줄을 요청한다(QA 가 `package.json` 을 고치지 않는다는 가정).
