<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-0b
kind: scaffold
owner_function: qa
risk: medium
deps: [TASK-0a, TASK-0d]
authors: [TC-market-settlement-check-001, TC-market-settlement-check-002, TC-market-settlement-check-003, TC-market-settlement-check-004, TC-market-settlement-check-005, TC-market-settlement-check-006, TC-market-settlement-check-007, TC-market-settlement-check-008, TC-market-settlement-check-009, TC-market-settlement-check-010, TC-market-settlement-check-011, TC-market-settlement-check-012, TC-market-settlement-check-013, TC-market-settlement-check-014, TC-market-settlement-check-015, TC-market-settlement-check-016, TC-market-settlement-check-017, TC-market-settlement-check-018, TC-market-settlement-check-019, TC-market-settlement-check-020, TC-market-settlement-check-021, TC-market-settlement-check-022, TC-market-settlement-check-023, TC-market-settlement-check-024, TC-market-settlement-check-025, TC-market-settlement-check-026, TC-market-settlement-check-027, TC-market-settlement-check-028, TC-market-settlement-check-029, TC-market-settlement-check-030, TC-market-settlement-check-031, TC-market-settlement-check-032, TC-market-settlement-check-033, TC-market-settlement-check-035, TC-market-settlement-check-036, TC-market-settlement-check-037, TC-market-settlement-check-039, TC-market-settlement-check-041, TC-market-settlement-check-042, TC-market-settlement-check-043, TC-market-settlement-check-044, TC-market-settlement-check-045, TC-market-settlement-check-046, TC-market-settlement-check-047, TC-market-settlement-check-048, TC-market-settlement-check-049, TC-market-settlement-check-050, TC-market-settlement-check-051, TC-market-settlement-check-052, TC-market-settlement-check-053, TC-market-settlement-check-055]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-0b-362a21ab4030
---

# TASK-0b: 인수 테스트(widget·integration)와 고정 파일

## 1. 목적

승인된 테스트 계획의 자동 TC 51개를 TASK-0a 스텁 대상으로 쓴다. 모두 컴파일되고 assertion 으로 실패해야 한다(red-first). 구현 task 는 이 시험을 green 으로 만드는 것으로 검증받는다.

- 연결되는 brief 능력 (Capability): PRD 4절 수용 기준 전부와 3절 비기능 요구의 자동 확인
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. `npx vitest run test/acceptance` 와 Playwright 가 TC-ID 이름의 시험을 모두 돌리고 모두 실패한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test/acceptance/**`: widget TC(vitest, jsdom), widget 하네스 `harness.tsx`, 고정 파일 생성기 `fixtures/build-fixtures.ts`, `fixtures/encrypted.xlsx` 와 만든 명령을 적은 `fixtures/README.md`
  - `apps/web/e2e/**`: integration TC(Playwright chromium). 고정 파일은 같은 생성기를 가져다 쓴다
- 명시적 제외 (non-goals): 제품 코드(`app/`·`lib/`·`components/`)를 고치지 않는다. device_manual TC(034·038·040·054)는 자동 시험을 쓰지 않는다(S5 서명). 테스트 실행 설정은 TASK-0d 가 만든 것을 쓴다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001(타입 검사·eslint 가 시험 파일도 본다), CIC-0002(인수 시험은 `--exclude '**/acceptance/**' --exclude 'e2e/**'` 로 빠져야 한다).

## 3. 의존성

- 선행 task: TASK-0a(스텁·`package.json`), TASK-0d(vitest·Playwright 설정)
- 외부 자원·결정: `encrypted.xlsx` 를 만들 msoffcrypto-tool(`msoffcrypto-tool -e -p test`). Firestore 에뮬레이터(Java 21).

## 4. 검증 기준

- [ ] V1: [widget] TC 014·015·016·017·018·019·020·021·022·023·024·035·036·042·043·044·045·046·047·048·049·050·051·052·055 가 `apps/web/test/acceptance/` 에 테스트 이름 앞머리 `TC-market-settlement-check-NNN` 으로 있고(`grep -rho "TC-market-settlement-check-[0-9]\{3\}" apps/web/test/acceptance | sort -u` 가 이 25개를 낸다) 관측 결과가 context/TASK-0b.md 의 TC 원문과 같다.
- [ ] V2: [integration] TC 001~013·025~033·037·039·041·053 이 `apps/web/e2e/` 에 같은 앞머리로 있다(26개). 사전 등록 TC(031·032·033·039)는 에뮬레이터 REST(`Bearer owner`)로 `preregistrations` 를 비우고 읽는다. TC-039 밖의 integration TC 는 `addInitScript` 로 `msc-consent` 를 `denied` 로 둔다.
- [ ] V3: [widget] red-first: `cd apps/web && npx vitest run test/acceptance --reporter=json --outputFile=/tmp/acc.json` 결과에서 위 25개 TC 의 시험이 모두 실패이고 실패 원인이 assertion 이다. 수집 오류(import·컴파일 오류)와 통과한 시험이 0 이다. 테스트 계획에 `baseline: green` TC 가 없으므로 green 예외는 없다.
- [ ] V4: [integration] red-first: `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test --reporter=list"` 에서 위 26개 TC 가 모두 실패하고 원인이 기대 요소·문구 없음(assertion)이다. 파일 로딩 오류는 0 이다.
- [ ] V5: 지표 이벤트를 보는 TC(`observes` 로 EVT 에 잇는 TC) 가운데 자동 TC 035·047·048·049·050·051 이 V1 에 들어 있다. TC-034 는 device_manual 이라 시험을 쓰지 않고 S5 서명으로 판정한다.
- [ ] V6: 고정 파일 생성기가 F-MIX·F-36·F-NODIFF·F-CP·F-UNK·`empty.csv`·`report.pdf`·F-BIG 를 결정적으로 만들고(두 번 만들어 바이트가 같다) `fixtures/encrypted.xlsx` 와 `fixtures/README.md` 가 커밋돼 있다.
- [ ] V7: [static] `cd apps/web && npx tsc --noEmit && npx eslint .` 가 오류 0 이고 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(CIC-0002)가 0 으로 끝난다.

## N. Notes

- TC 원문·하네스·고정 파일 표는 context/TASK-0b.md 에 테스트 계획에서 옮겼다. 정본은 Product `epics/market-settlement-check/test-plan.md`(승인 blob `2534529ae359bb2eb4eb77c6ae831e26a7c5a835`)다.
- 화면 요소는 `data-ux-key` 속성 선택자로만 찾는다(ADR-0001 2.1). 결과 표 정렬 순서에 기대지 않는다.
- 구현 중 시험 글이 계획과 어긋나는 것이 드러나면 이 task 를 고치지 않고 S3 테스트 계획을 고칠 상류 결함으로 남긴다.

### blocked 사유 (2026-11-10)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #4 · head 145676a · tests: {"counts": {"TC-market-settlement-check-014": 1, "TC-market-settlement-check-015": 1, "TC-market-settlement-check-016": 1, "TC-market-settlement-check-017": 1, "TC-market-settlement-check-018": 1, "TC-market-settlement-check-019": 1, "TC-market-settlement-check-020": 1, "TC-market-settlement-check-021": 1, "TC-market-settlement-check-022": 1, "TC-market-settlement-check-023": 1, "TC-market-settlem… · 검증: sdlc_task_verify (2026-11-10)
