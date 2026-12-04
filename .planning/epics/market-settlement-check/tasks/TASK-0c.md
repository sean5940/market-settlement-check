<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-0c
kind: scaffold
owner_function: infra
risk: medium
deps: [TASK-0a, TASK-0d]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-0c-ca9f4889df37
---

# TASK-0c: CI 골격과 로컬 게이트

## 1. 목적

Source 저장소에 CI 가 없다. ADR-0001 7절의 CI 체크 셋(CIC-0001·0002 필수, CIC-0003 비필수 인수 테스트)을 `.github/workflows/ci.yml` 하나로 걸고, 로컬 게이트 `ultra.config.json` 을 같은 명령으로 맞춘다. 인수 테스트는 진입 웨이브 동안 red 라서 필수 체크와 게이트에서 뺀다.

- 연결되는 brief 능력 (Capability): ADR-0001 7절 CI 체크, NFR-market-settlement-check-02 의 구조 조건(정적 내보내기 성공)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 모든 task PR 에 CIC-0001·0002 가 돌고 S4b·S5 가 CIC-0003 artifact 로 인수 리포트를 받는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`, 저장소 루트 `ultra.config.json`, 저장소 루트 `firebase.json`(Hosting `public: apps/web/out`, `firestore.rules` 경로, 에뮬레이터 firestore 포트 8080)
- 명시적 제외 (non-goals): 운영 배포 job(S6 몫). 시크릿. 브랜치 보호의 원격 적용(사람 몫). `firestore.rules` 내용(TASK-0a 스텁, TASK-4 구현). 테스트 실행 설정(TASK-0d).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web` 의 `npm run build` 출력 디렉토리 `out/`(ADR-0001 2.6).

## 3. 의존성

- 선행 task: TASK-0a(`apps/web/package.json`·`package-lock.json`), TASK-0d(인수 테스트가 하나도 없어도 CIC-0002 가 0 으로 끝나게 하는 vitest 설정)
- 외부 자원·결정: GitHub Actions 무료 한도. 한도를 넘기면 하네스 로컬 대체(`ci.runner: auto`)가 돈다.

## 4. 검증 기준

- [ ] V1: [static] `.github/workflows/ci.yml` 의 트리거가 `pull_request`(모든 base)·`push`(main)·`workflow_dispatch` 이고 job 셋 `static`·`unit`·`acceptance` 의 name 이 각각 `CIC-0001 static`·`CIC-0002 unit`·`CIC-0003 acceptance` 다. 셋 모두 `runs-on: ubuntu-latest`, `actions/setup-node`(Node 24 를 저장소 루트 `.tool-versions` 에서 `node-version-file` 로 읽는다, `cache: npm`, `cache-dependency-path: apps/web/package-lock.json`), `defaults.run.working-directory: apps/web` 다. Node 판은 2026-11-06 22 에서 24 로 올렸다(PR #3). ADR-0001 7절의 Node 22 문구는 S4b 뒤 설계 갱신 때 맞춘다.
- [ ] V2: [static] `static` job 명령이 차례로 `npm ci`, `npx tsc --noEmit`, `npx eslint .`, `SDLC_SITE_URL=https://ci.invalid npm run build`, `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` 다(ADR-0001 7절 CIC-0001 과 글자가 같다).
- [ ] V3: [unit] `unit` job 의 테스트 명령이 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 다. ADR-0001 7절이 정한 인수 테스트 제외 꼴(vitest 판 `--exclude-tags acceptance`)이다.
- [ ] V4: `acceptance` job 은 ADR-0001 7절 CIC-0003 명령 다섯을 그 순서로 두고 Playwright 설치부터 `if: success() || failure()`, artifact 업로드 두 단계(`ultra-acceptance-report`·`ultra-acceptance-e2e-report`)는 `if: always()` 다. 이 job 에만 `actions/setup-java`(temurin 21)가 있다. job id·name 에 acceptance 가 들어 있어 필수 체크가 아니다.
- [ ] V5: 저장소 루트 `ultra.config.json` 의 `gates` 가 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`, `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 넷이고 `flutter`·`dart` 줄(템플릿 게이트와 `format` 의 `dart format`)이 없다. 시험 명령이 V3 의 CI 명령과 같다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ci_required.py . --epic market-settlement-check` 가 필수 체크로 `CIC-0001 static`·`CIC-0002 unit` 둘만 내고 `CIC-0003 acceptance` 를 뺀다.
- [ ] V7: 이 task 의 PR 에서 `CIC-0001 static`·`CIC-0002 unit` 이 green 이다(스텁 앱 기준). `firebase.json` 으로 `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "true"` 가 0 으로 끝난다.

## N. Notes

- CI 명령 원문은 context/TASK-0c.md 에 옮겼다. 정본은 Product ADR-0001 7절이다.
- `ultra.config.json` 은 인프라 소유다(sdlc-plan 처리 절차 3). ADR-0001 N절은 사람이 만든다고 적었지만 S4a 규칙(plan-infra-05)대로 이 task 가 만든다. L1 이 승인 시점 `ultra.config.json` 으로 게이트를 다시 돌기 때문이다.
- `firebase.json` 을 인프라 task 에 둔 것은 배포·에뮬레이터 설정이라 인프라 소유로 본 가정이다. ADR-0001 N절의 S6 규칙 배포 확인 요청은 이 task 범위 밖이다.

### blocked 사유 (2026-11-06)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: firebase.json 은 Product pipeline.yaml 의 infra 소유 경로에 없습니다. 그래서 누가 만들지 사람이 정해야 하고, 그 전까지 V7 의 에뮬레이터 확인을 끝낼 수 없습니다(draft PR #5). · 세션 4e6f2298-f237-45e3-93d8-b1202249f02b · 기록: ultra_run_one (2026-11-06)
