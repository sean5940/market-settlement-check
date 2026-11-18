<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-0c
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0c.md
  - .planning/epics/epic-20261119/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 정의에 마감 인수 테스트 job(CIC-0004)을 더한다

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 에 job `acceptance-layout`(name `CIC-0004 acceptance layout`)을 더하고 `on:` 을 `workflow_dispatch` 하나로 줄인다. 파일 맨 위 설명 주석을 바뀐 내용에 맞춘다. batch 1개.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 실행 환경은 ADR-0003 7절의 「Node 22」 대신 task Notes 가 정한 대로 `node-version-file: .tool-versions`(Node 24)를 쓴다.
- V6 대조에서 볼 것: `git diff --name-only origin/epic/epic-20261119...HEAD` 는 `ci.yml` 과 이 구현 문서 두 줄을 낸다. 구현 문서는 워커 절차가 요구하는 이 task 소유 경로이고 그 밖의 파일은 없다.
- 남은 위험: 새 job 이 실제로 도는지는 이 task 에서 확인하지 못한다. 시험 파일(`apps/web/e2e/epic-20261119/`)은 다른 task 가 쓰고 `npx playwright` 는 무인 권한 밖이다. YAML 문법은 파서로 돌리지 못하고 들여쓰기와 job 키를 눈으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 job 의 뼈대(`runs-on`·`defaults`·`checkout`·`setup-node` 인자)는 같은 파일의 다른 job 과 같게 둔다. `setup-java` 단계는 넣지 않는다.
- A2: 업로드 단계에 다른 job 처럼 `if-no-files-found: warn` 을 둔다. 앞 단계가 리포트를 못 쓰고 죽어도 업로드 단계가 실패 원인을 덮지 않는다.
- A3: `on:` 에서 `pull_request`·`push` 를 빼는 것은 task V5 가 정한 것이다. 이 뒤로 GitHub 가 PR 에 이 workflow 를 돌리지 않는다.
- A4: 파일 맨 위 주석의 「CI 체크 셋」 같은 옛 설명은 job 이 넷이 되고 트리거가 바뀌면 틀린 말이 되므로 함께 고친다. `run:` 줄은 건드리지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | job `acceptance-layout` 추가, `on:` 을 `workflow_dispatch` 하나로, 머리 주석 갱신 | read |

**손대지 말 것**: `static`·`unit`·`acceptance` job 의 `run:` 줄. `ultra.config.json`(추적 안 되는 파일). `.tool-versions`. `firebase.json`. `apps/web/**`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI 정의에 CIC-0004 job 을 더하고 트리거를 workflow_dispatch 로 줄인다 | `.github/workflows/ci.yml` | 게이트 래퍼 green, V1~V6 정적 대조(Grep·`git diff`) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `ci.yml` 에서 `CIC-0004 acceptance layout` 이 한 줄 나오고 그 job 의 `run:` 넷이 context 1절 순서·글자와 같은지 Grep 으로 대조 | `ci.yml` 에 job id `acceptance-layout`, name `CIC-0004 acceptance layout` 인 job 이 있고 `working-directory: apps/web` 에서 context/TASK-0c.md 1절의 네 명령을 그 순서로 돈다 |
| V2 | 1 | static | 새 job 묶음에 `if: always()` 업로드 단계와 artifact 이름·경로가 있고 `firebase-tools`·`setup-java`·`secrets.` 가 없는지 Grep 으로 대조 | 리포트 올리기 단계가 `if: always()` 이고 `apps/web/ultra-acceptance-layout-report.json` 을 artifact `ultra-acceptance-layout-report` 로 올린다. 이 job 은 Firestore 에뮬레이터·Java·시크릿·`GA4_MEASUREMENT_ID` 를 쓰지 않는다 |
| V3 | 1 | static | `static`·`unit` 의 `run:` 줄을 `ultra.config.json` `gates` 와 글자 대조하고 `git diff` 에 그 줄이 안 나오는지 확인 | 필수 job 의 테스트 명령이 ADR-0003 7절 명령과 같고 인수 테스트를 뺀 꼴이다. 두 필수 job 의 `run:` 줄은 이 PR 에서 바뀌지 않는다 |
| V4 | 1 | static | job id 넷을 Grep 으로 뽑아 `acceptance` 가 든 것이 둘인지, `static`·`unit` 에 `playwright`·`e2e/` 실행이 없는지 대조 | 인수 테스트 job 은 비필수이고 이름에 acceptance 가 든다: job id 가 `acceptance`·`acceptance-layout` 인 둘뿐이고 `static`·`unit` 어느 단계도 `playwright` 나 `e2e/` 를 돌리지 않는다 |
| V5 | 1 | static | `on:` 묶음에 `workflow_dispatch` 만 있고 파일에 `pull_request`·`push:` 키가 없는지 Grep 으로 대조 | workflow 의 `on:` 이 `workflow_dispatch` 하나다(`pull_request`·`push` 가 없다) |
| V6 | 1 | static | `git diff --name-only origin/epic/epic-20261119...HEAD` 출력 확인, 들여쓰기와 job 키 중복을 눈으로 대조 | `git diff --name-only origin/epic/epic-20261119...HEAD` 가 `.github/workflows/ci.yml` 한 줄만 낸다. YAML 이 깨지지 않았다 |

## 5. 리스크·트레이드오프

- 리스크: `on:` 에서 `pull_request` 를 빼면 GitHub 의 PR 체크가 사라진다. 대응: task V5 와 하네스 결정(job 정의를 로컬에서 읽어 돈다)이 정한 방향이다. 필수 job 명령은 로컬 게이트와 같은 글자로 남는다.
- 리스크: 앞 에픽의 `acceptance` job 이 `e2e/` 전체를 돌려 이 에픽 시험이 두 job 에서 돈다. 대응: ADR-0003 N절이 이 비용을 받아들였다.
- graphify skip 사유: 바꾸는 것이 CI 설정 파일 하나뿐이고 공용 심볼이 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: `CIC-0004 acceptance layout` 은 92행 한 줄, `run:` 넷(104~107행)이 context 1절 순서·글자와 같다<br>V2 충족 · static: 108행 `if: always()` 업로드, artifact `ultra-acceptance-layout-report`, 경로 `apps/web/ultra-acceptance-layout-report.json`. 91행 아래에 `firebase-tools`·`setup-java`·`secrets.`·`GA4` 가 없다<br>V3 충족 · static: `static` 29·30·31행과 `unit` 48행이 `gates` 둘째·셋째·다섯째·넷째 줄과 `cd apps/web &&` 접두만 다르다. `git diff` 에 두 job 의 `run:` 줄이 나오지 않는다<br>V4 충족 · static: job id 는 `static`·`unit`·`acceptance`·`acceptance-layout` 넷이고 `playwright`·`e2e/` 실행은 뒤 둘에만 있다(`unit` 48행의 `e2e/**` 는 제외 인자다)<br>V5 충족 · static: `on:` 아래는 `workflow_dispatch` 하나이고 파일에 `pull_request`·`push` 글자가 없다<br>V6 일부 충족 · static: 바뀐 파일은 `ci.yml` 과 이 구현 문서 둘이다(판정 요약). 들여쓰기는 다른 job 과 같은 2·4·6칸이고 job 키 넷에 중복이 없다. YAML 파서는 돌리지 못했다<br>게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` → `GATE_VERIFY_RESULT=green checks=5` | skip: CI 설정 파일 하나만 바꿨고 공용 심볼이 없다 | 해당 없음: 시험으로 받는 동작 변경이 없다 | 테스트: 새 시험 없음(CI 정의만 바꿨다. 새 job 이 돌릴 시험은 다른 task 가 쓴다) |

## N. Notes

- 작은 변경 예외(파일 하나, batch 하나)라 구현 문서 작성과 구현을 subagent 없이 주 세션이 직접 했다.
