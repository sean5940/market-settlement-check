<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: market-settlement-check
task-id: TASK-0c
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-0c.md
  - .planning/epics/market-settlement-check/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 골격과 로컬 게이트

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml`(job 셋 static·unit·acceptance)과 저장소 루트 `ultra.config.json`·`firebase.json`. 제품 코드·시험·`package.json` 은 건드리지 않는다. batch 2개.
- 지금 판정할 것:
  - (1) `firebase.json` 은 처음 판에서 소유 경로 밖이라 뺐다. 사람이 인프라 담당으로 정해 Product `pipeline.yaml` 의 `owns.infra.source` 에 `firebase.json`·`.firebaserc` 를 더했고(Product a85b9c7) 두 번째 batch 에서 넣었다. 내용은 context/TASK-0c.md 6절대로 Hosting `public: apps/web/out`, rules `firestore.rules`, 에뮬레이터 firestore `127.0.0.1:8080` 이다. `.firebaserc` 는 만들지 않았다. 실제 Firebase 프로젝트 ID 를 정한 문서가 없고 에뮬레이터는 `--project demo-market-settlement-check` 로 돈다. 기본 프로젝트를 demo ID 로 박으면 S6 배포 대상이 틀어질 수 있어 S6 에 맡긴다.
  - (2) `gates` 맨 앞에 `cd apps/web && npm ci --prefer-offline` 을 두어 다섯 줄이 됐다. V5 는 네 줄을 적었다. 새 worktree 에는 `node_modules` 가 없어서 이 줄이 없으면 다음 워커의 `tsc` 게이트가 바로 red 다. CI 의 static·unit job 도 `npm ci` 로 시작하므로 "로컬 게이트와 CI 명령이 같다" 는 규칙과는 맞는다. 나머지 네 줄은 V5 글자 그대로다.
  - (3) 시험 게이트에서 `--passWithNoTests` 를 뺐다. V3·V5 글자와 맞추려는 것이고, 시험 0개일 때 0 으로 끝나는 것은 `apps/web/vitest.config.ts` 의 `passWithNoTests: true`(TASK-0d)가 맡는다. 게이트에서 green 으로 확인했다.
- 남은 위험: V6 스크립트(`ci_required.py`)와 V7 의 에뮬레이터 명령은 무인 권한 밖이라 돌리지 못했다. V6 은 스크립트의 판정 규칙(job id·name 에 `acceptance` 가 들면 뺀다)으로 정적 확인했다. V7 의 에뮬레이터 부분은 PR 의 CIC-0003 job 이 `apps/web` 에서 같은 `emulators:exec` 를 부르므로 거기서 `firebase.json` 을 찾는지 처음 확인된다. CI green 은 PR 에서 처음 확인된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: `actions/setup-node` 의 `node-version-file` 은 `.tool-versions` 의 `nodejs 24.22.2` 꼴을 읽는다(asdf 형식 지원).
- A2: 액션 판은 각 액션의 현행 주 판(`checkout@v4`·`setup-node@v4`·`setup-java@v4`·`upload-artifact@v4`)을 쓴다. ADR 은 판을 정하지 않았다.
- A3: 업로드 단계에 `if-no-files-found: warn` 을 두었다. 앞 단계가 리포트를 못 쓰고 죽어도 업로드 단계가 job 실패 원인을 덮지 않게 한다.
- A4: workflow 권한은 `contents: read` 로 좁혔다. 시크릿은 쓰지 않는다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `.github/workflows/ci.yml` | 새로 만듦. 트리거 셋, job 셋(CIC-0001 static·CIC-0002 unit·CIC-0003 acceptance) |
| `ultra.config.json` | 새로 만듦(메인 체크아웃의 추적 안 된 설정을 바탕으로). gates 를 CI 명령과 맞춤, `--passWithNoTests` 뺌 |
| `firebase.json` | 새로 만듦. Hosting `public: apps/web/out`, rules `firestore.rules`, 에뮬레이터 firestore `127.0.0.1:8080`, 에뮬레이터 UI 끔 |

## 3. batch

- batch 1: `ci.yml`·`ultra.config.json`. 커밋 하나.
- batch 2: `firebase.json`. 커밋 하나(소유 결정 뒤 재개).

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `ci.yml` 정적 확인: 트리거 `pull_request`·`push`(main)·`workflow_dispatch`, job name 셋, `ubuntu-latest`, setup-node 인자, `defaults.run.working-directory: apps/web` |
| V2 | `static` job 명령 다섯이 context 2절과 글자가 같음(정적) |
| V3 | `unit` job 시험 명령 글자 비교(정적), 같은 명령이 로컬 게이트에서 green |
| V4 | `acceptance` job 명령 다섯 순서, playwright 설치부터 `if: success() \|\| failure()`, 업로드 둘 `if: always()`, setup-java temurin 21 은 이 job 에만(정적) |
| V5 | 게이트 래퍼 green. gates 네 줄 글자 일치, flutter·dart 줄 없음. 앞의 `npm ci` 줄은 판정 요약 (2) |
| V6 | `ci_required.py` 판정 규칙(ACCEPTANCE_RE 가 job id·name 에 걸리면 뺌)으로 정적 확인. 실행은 권한 밖 |
| V7 | CIC-0001·0002 green 은 PR CI 로 확인. 에뮬레이터 부분은 로컬 실행이 무인 권한 밖이라 PR 의 CIC-0003 job(같은 `emulators:exec` 를 `apps/web` 에서 부름)으로 확인 |

## 6. 자가검증 기록

| batch | 명령 | 결과 | 테스트 |
|---|---|---|---|
| 1 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` | `GATE_VERIFY_RESULT=green checks=5` | 새 시험 없음(설정 파일만 바꿈) |
| 1 | `python3 ~/.ai-config/scripts/sdlc/ci_required.py . --epic market-settlement-check` | 무인 권한 밖이라 거부. 스크립트 판정 규칙으로 정적 확인 | - |
| 2 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` | `GATE_VERIFY_RESULT=green checks=5` | 새 시험 없음(설정 파일만 바꿈) |
| 2 | `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "true"` | 무인 권한 밖이라 거부. PR 의 CIC-0003 job 에서 확인 | - |
