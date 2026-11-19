# TASK-0c 작업 맥락

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 ADR 에서 글자 그대로 옮긴 사본이다.

| 사본 | 원본(Product 경로) | git_blob |
|---|---|---|
| 1절 CI 체크 | `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md` 7절 | `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e` |
| 2절 로컬 게이트 맞춤 | 같은 문서 N절 | `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e` |

## 1. CI 체크(ADR-0003 7절 원문)

lite 라 엔지니어가 이 절을 쓴다. workflow 는 앞 에픽의 `.github/workflows/ci.yml` 하나이고 필수 체크는 ADR-0001 7절의 CIC-0001(타입 검사·린트·정적 빌드)·CIC-0002(단위 테스트, 인수 테스트 제외) 그대로다. 두 체크의 명령은 입력 `settings/local-gates.json`(출처 Source `ultra.config.json`)의 `gates` 와 같다.

| 로컬 게이트(`gates`) | CI 체크 |
|---|---|
| `cd apps/web && npm ci --prefer-offline` | 모든 job 의 첫 단계(job 은 `working-directory: apps/web` 이라 `cd` 가 없다) |
| `cd apps/web && npx tsc --noEmit` | CIC-0001 |
| `cd apps/web && npx eslint .` | CIC-0001 |
| `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` | CIC-0002 |
| `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` | CIC-0001 |

이 에픽은 체크 하나를 더한다. 이 에픽의 자동 TC 는 모두 `apps/web/e2e/epic-20261119/` 아래 Playwright 시험으로 두고 아래 체크가 그 전부를 돌린다. 인수 테스트라 비필수이고 job id 에 acceptance 가 든다. 필수 체크 둘은 인수 테스트를 뺀 꼴 그대로다.

### CIC-0004 마감 인수 테스트(acceptance, 비필수)
checks: AC-epic-20261119-001, AC-epic-20261119-002, AC-epic-20261119-003, AC-epic-20261119-004, AC-epic-20261119-005, AC-epic-20261119-006, AC-epic-20261119-007, AC-epic-20261119-008

- job: .github/workflows/ci.yml#acceptance-layout
- job name: `CIC-0004 acceptance layout`
- 필수: 아니오
- 명령(`working-directory: apps/web`):
  - `npm ci --prefer-offline`
  - `npx playwright install --with-deps chromium`
  - `SDLC_SITE_URL=http://127.0.0.1:3000 npm run build`
  - `PLAYWRIGHT_JSON_OUTPUT_NAME=ultra-acceptance-layout-report.json npx playwright test e2e/epic-20261119 --reporter=list,json`
- 리포트: 업로드 단계는 `if: always()` 이고 `apps/web/ultra-acceptance-layout-report.json` 을 artifact `ultra-acceptance-layout-report` 로 올린다. 골든 TC 는 없다.
- 확인하는 것: 뷰포트 375×667 과 1280×800 에서 고정 요소 높이·겹침·보임·왼쪽 기준선·다크 구분선 색(6절 「시험이 관측하는 약속」).
- 실행 환경: `ubuntu-latest`, Node 22. 이 시험은 사전 등록을 저장하지 않아 Firestore 에뮬레이터와 Java 가 필요 없다. 시크릿을 쓰지 않고 `GA4_MEASUREMENT_ID` 를 넣지 않는다.
- 실패 관측과 롤백: PR 체크 결과와 artifact 리포트로 본다. CI 는 배포하지 않아 되돌릴 것이 없다. 운영 롤백은 ADR-0001 7절 운영 항목 그대로 Firebase Hosting 의 이전 릴리스다.

## 2. 로컬 게이트 맞춤(ADR-0003 N절 원문 발췌)

- 로컬 게이트 맞춤: 바꿀 것이 없다. `ultra.config.json` 의 `gates` 다섯 줄(`cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`, `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build`)을 그대로 둔다. 이미 인수 테스트를 뺀 꼴이다.
- CI 의 `npm ci` 와 로컬 게이트의 `npm ci --prefer-offline` 은 캐시를 먼저 쓰는지만 다르고 설치 결과는 같다. CIC-0004 는 로컬 게이트와 같은 꼴로 적었다.
- 앞 에픽의 CIC-0003(`ci.yml#acceptance`)은 `npx playwright test` 로 `e2e/` 전체를 돌려 이 에픽 시험도 함께 돈다. CIC-0004 는 이 에픽 AC 의 체크 앵커로 따로 두었다. 같은 시험이 두 job 에서 도는 비용은 받아들였다.

## 3. Source 현황(2026-11-19 에픽 루트에서 확인)

- `.github/workflows/ci.yml` 의 job 은 `static`(name `CIC-0001 static`)·`unit`(`CIC-0002 unit`)·`acceptance`(`CIC-0003 acceptance`) 셋이다. 모두 `defaults.run.working-directory: apps/web` 이고 `actions/setup-node@v4` 가 `node-version-file: .tool-versions` 를 읽는다.
- 지금 `on:` 은 `pull_request`·`push`(main)·`workflow_dispatch` 다. `permissions: contents: read`.
- `.tool-versions`: `nodejs 24.22.2`, `java zulu-21.54.109`.
- `ultra.config.json` `gates` 는 2절의 다섯 줄 그대로다(읽기만 한다).
- job 이름 앞머리 `CIC-0004` 가 추적의 코드 앵커다(job name 앞머리의 CIC-ID). 이름을 바꾸지 않는다.
