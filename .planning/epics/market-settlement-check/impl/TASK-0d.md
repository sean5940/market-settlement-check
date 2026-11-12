<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: market-settlement-check
task-id: TASK-0d
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-0d.md
  - .planning/epics/market-settlement-check/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 실행 환경(vitest·Playwright 설정)

## 판정 요약

- 만드는 것: `apps/web/vitest.config.ts`·`apps/web/vitest.setup.ts`·`apps/web/playwright.config.ts` 세 설정과 환경 확인 시험 `apps/web/e2e/env.spec.ts` 하나. 제품 코드와 `package.json` 은 건드리지 않는다. batch 1개.
- 지금 판정할 것:
  - (1) task 2절 파일 목록에 없는 `apps/web/e2e/env.spec.ts` 를 더했다. Playwright 1.64 는 시험이 0개면 `--list` 에서도 `No tests found` 로 1 을 낸다(`node_modules/playwright/lib/runner/index.js` 6666행, `--list` 경로도 `failOnLoadErrors: true`). 설정에는 `passWithNoTests` 가 없고 CLI 플래그뿐이라 V3 명령을 그대로 0 으로 끝내려면 시험 파일이 하나 있어야 한다. 이름 앞머리를 `env:` 로 두어 TC 가 아님을 밝혔다(QA 규칙상 스텁 위에서 통과해도 되는 시험).
  - (2) `vitest.config.ts` 를 확장자 `.ts` 그대로 두었다. `package.json` 에 `"type": "module"` 이 없어 vite 가 "ESM syntax in a file loaded as CommonJS" 경고를 내지만 설정은 정상으로 읽힌다(탐침에서 별칭·setup 모두 동작). `package.json` 은 QA 소유가 아니고 V1 이 파일 이름을 못 박아서 경고를 남겼다.
- 남은 위험: V3 의 `npx playwright test --list` 를 이 워커가 직접 돌리지 못했다(무인 권한 목록 밖). 설정·시험 파일의 타입 검사와 eslint 는 게이트에서 통과했다. 실제 실행은 CIC-0003 이 처음 돌린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 정적 서버는 TASK-0a devDependencies 의 `serve@14` 를 쓴다. 명령은 `npx serve out --listen tcp://127.0.0.1:3000`(serve 도움말 343행 형식).
- A2: `out/` 빌드는 Playwright 설정 밖(CI 단계 또는 `npm run build`)에서 먼저 한다. `webServer.command` 에 빌드를 넣지 않는다(CIC-0003 이 `SDLC_SITE_URL` 을 넣어 빌드하기 때문).
- A3: `@` 별칭은 vite 문자열 별칭이라 `@/…` 와 정확히 `@` 만 바뀌고 `@testing-library/…` 같은 범위 패키지는 그대로다.
- A4: `@testing-library/react` 의 자동 cleanup 은 vitest `globals` 가 꺼져 있으면 돌지 않아서 setup 의 `afterEach` 에서 직접 부른다. 같은 자리에서 대역 관찰자 목록도 비운다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/vitest.config.ts` | 새로 만듦. jsdom·setupFiles·`@` 별칭·passWithNoTests |
| `apps/web/vitest.setup.ts` | 새로 만듦. jest-dom 단언 등록, `IntersectionObserver` 대역, `notifyIntersection` |
| `apps/web/playwright.config.ts` | 새로 만듦. testDir e2e, chromium, webServer out/ → 127.0.0.1:3000 |
| `apps/web/e2e/env.spec.ts` | 새로 만듦. 환경 확인 시험 한 건 |

## 3. batch

- batch 1: 위 네 파일. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 게이트 `npx vitest run --passWithNoTests --exclude …` green. 설정에 `passWithNoTests: true` 가 있어 플래그 없는 CIC-0002 명령도 같은 결과 |
| V2 | 임시 탐침(커밋 안 함)에서 `new IntersectionObserver(cb)` 생성·`observe`·`notifyIntersection(el, 0.6)` 뒤 콜백 항목의 `intersectionRatio` 가 0.6, `toBeInTheDocument` 단언 동작 |
| V3 | 설정 값은 정적 확인. `--list` 실행은 미확인(권한 밖) |
| V4 | 게이트 `tsc --noEmit`·`eslint .` green |

## 6. 자가검증 기록

| batch | 명령 | 결과 | 테스트 |
|---|---|---|---|
| 1 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` | `GATE_VERIFY_RESULT=green checks=5` | `apps/web/e2e/env.spec.ts` (env: 정적 빌드 out/ 의 첫 화면이 200 으로 열린다) |
| 1 | 같은 래퍼 `--only apps/web/probe-io.test.ts`(임시 탐침) | green. 기대값을 0.7 로 바꾸면 `AssertionError: expected 0.6 to be 0.7` 로 red. 탐침은 `git rm -f` 로 지움 | 탐침이라 커밋 안 함 |
