<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0c
kind: scaffold
owner_function: infra
risk: low
deps: []
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 정의에 마감 인수 테스트 job(CIC-0004)을 더한다

## 1. 목적

앞 에픽의 `.github/workflows/ci.yml` 에 ADR-0003 7절 CIC-0004(비필수 인수 테스트 job `acceptance-layout`)를 더한다. 필수 체크 둘(CIC-0001·CIC-0002)의 명령은 바꾸지 않는다. CI 정의는 인프라 소유라 이 task 가 맡는다.

- 연결되는 brief 능력 (Capability): AC-epic-20261119-001~008 의 CI 체크 앵커(CIC-0004)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 하네스가 job `CIC-0004 acceptance layout` 정의를 읽어 이 에픽 Playwright 시험을 돌릴 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 하나
- 명시적 제외 (non-goals): `ultra.config.json` 을 만들거나 고치지 않는다(git 이 추적하지 않는 파일이고 이미 있다). 필수 job `static`·`unit` 과 앞 에픽 job `acceptance`(CIC-0003)의 `run:` 명령을 바꾸지 않는다. 앱 코드와 시험을 고치지 않는다. `firebase.json`·배포 설정을 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `static`·`unit` job 의 명령은 `ultra.config.json` `gates` 와 같아야 한다. `.tool-versions` 의 `nodejs`·`java` 판.

## 3. 의존성

- 선행 task: 없음(job 정의만 더한다. 시험 파일은 TASK-0a 가 쓴다)
- 외부 자원·결정: 없음. 시크릿을 쓰지 않는다.

## 4. 검증 기준

- [ ] V1: [static] `ci.yml` 에 job id `acceptance-layout`, name `CIC-0004 acceptance layout` 인 job 이 있고 `working-directory: apps/web` 에서 context/TASK-0c.md 1절의 네 명령을 그 순서로 돈다(`npm ci --prefer-offline`, `npx playwright install --with-deps chromium`, `SDLC_SITE_URL=http://127.0.0.1:3000 npm run build`, `PLAYWRIGHT_JSON_OUTPUT_NAME=ultra-acceptance-layout-report.json npx playwright test e2e/epic-20261119 --reporter=list,json`). `grep -n "CIC-0004 acceptance layout" .github/workflows/ci.yml` 이 한 줄을 낸다.
- [ ] V2: [static] 리포트 올리기 단계가 `if: always()` 이고 `apps/web/ultra-acceptance-layout-report.json` 을 artifact `ultra-acceptance-layout-report` 로 올린다. 이 job 은 Firestore 에뮬레이터·Java·시크릿·`GA4_MEASUREMENT_ID` 를 쓰지 않는다(`acceptance-layout` job 묶음 안에 `firebase-tools`·`setup-java`·`secrets.` 글자가 없다).
- [ ] V3: [static] 필수 job 의 테스트 명령이 ADR-0003 7절 명령과 같고 인수 테스트를 뺀 꼴이다: `unit` job 의 `run:` 이 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 그대로이고 Source 루트 `ultra.config.json` 의 `gates` 넷째 줄(`cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`)과 `cd apps/web &&` 접두만 다르다. `static` job 의 `npx tsc --noEmit`·`npx eslint .`·`SDLC_SITE_URL=https://ci.invalid npm run build` 도 `gates` 의 둘째·셋째·다섯째 줄과 같다. 두 필수 job 의 `run:` 줄은 이 PR 에서 바뀌지 않는다.
- [ ] V4: [static] 인수 테스트 job 은 비필수이고 이름에 acceptance 가 든다: job id 가 `acceptance`·`acceptance-layout` 인 둘뿐이고 `static`·`unit` 어느 단계도 `playwright` 나 `e2e/` 를 돌리지 않는다.
- [ ] V5: [static] workflow 의 `on:` 이 `workflow_dispatch` 하나다(`pull_request`·`push` 가 없다). 하네스가 필수 job 을 로컬에서 돌릴 때 읽는 job 정의로만 쓴다.
- [ ] V6: [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 `.github/workflows/ci.yml` 한 줄만 낸다. YAML 이 깨지지 않았다(`node --check` 대상이 아니므로 워커는 들여쓰기와 job 키 중복을 눈으로 대조하고 PR 본문에 job id 넷을 적는다).

## N. Notes

- CIC-0004 절 원문과 로컬 게이트 대응표는 context/TASK-0c.md 에 옮겼다. 정본은 Product `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md` 7절(승인 blob `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e`)이다.
- V5 의 근거는 단계 스킬 sdlc-plan 처리 절차 3번(TASK-0c, 하네스 ADR-0049: GitHub Actions 를 쓰지 않고 job 정의를 로컬에서 읽는다)이다. 앞 에픽이 만든 `on: pull_request`·`push` 는 그 결정(2026-11-11) 앞의 것이다. `uses:` 단계는 로컬 실행이 건너뛰므로 런타임 판은 `.tool-versions`(`nodejs 24.22.2`·`java zulu-21.54.109`)가 맡는다. 이 파일은 고치지 않는다.
- ADR-0003 7절은 실행 환경을 「Node 22」 로 적었지만 저장소는 `.tool-versions` 의 Node 24 와 `package.json` `engines`(>=24.12)를 쓴다. 새 job 은 다른 job 과 같이 `node-version-file: .tool-versions` 를 쓴다(INDEX N절 열린 점).
- job 의 `run:` 명령은 ADR 7절 글자 그대로 둔다. 환경값 접두가 든 것은 CI job 정의이고 워커가 직접 돌리는 V 명령이 아니다.
