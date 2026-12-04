<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-1
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m]
implements: [REQ-market-settlement-check-001, REQ-market-settlement-check-002, REQ-market-settlement-check-003, REQ-market-settlement-check-004, REQ-market-settlement-check-005]
tested-by: [TC-market-settlement-check-042, TC-market-settlement-check-043, TC-market-settlement-check-044, TC-market-settlement-check-055]
decided-by: [ADR-0001, ADR-0002]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-1-e65374167762
---

# TASK-1: 파일 읽기·형식 인식·받기 규칙

## 1. 목적

올린 XLSX·CSV 를 문자열 표로 읽고, 머리 행으로 마켓·종류를 알아보고, 기본 열 연결과 받기 한도·대조 시작 범위를 판정하는 순수 함수를 만든다(화면 없음).

- 연결되는 brief 능력 (Capability): REQ-market-settlement-check-001(받기 한도), 002(형식 인식), 003(마켓 하나·31일), 004(기본 열 연결과 필수 항목), 005(읽기 실패 사유 넷)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 화면 task(TASK-3)가 이 함수로 파일을 받고 거절하고 인식 결과와 열 연결을 보일 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/reconcile/read.ts`(`readTable`·`decodeCsvBytes`), `detect.ts`(`findHeaderRow`·`detectFormat`·`defaultOrderMapping`·`defaultSettlementMapping`), `rules.ts` 의 형식·별칭·상태 부분(`FORMAT_SIGNATURES`·`COLUMN_ALIASES`·`COMPLETED_STATUSES`·`REQUESTED_STATUSES`·`normalizeHeader`·`classifyStatus`), `values.ts`(전부), `intake.ts`(전부)
- 명시적 제외 (non-goals): `rules.ts` 의 `MARKET_RULES`(정산 예정일, TASK-2). 대조·분류(TASK-2). Web Worker·화면(TASK-3).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 공개 시그니처. 바꾸지 않는다.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: ADR-0002 2.1~2.4 표(context/TASK-1.md)

## 4. 검증 기준

- [ ] V1: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-042"` 가 green 이다(네 표본 머리 행 형식 인식, 기본 연결, `normalizeHeader`, 제목 행 2줄 시트의 `findHeaderRow` 가 2).
- [ ] V2: [widget] TC-market-settlement-check-043 이 green 이다(UTF-8 BOM·EUC-KR CSV 를 같은 머리로 풀고 16자리 상품주문번호를 `9100000000000001` 그대로, XLSX 날짜 칸을 `YYYY-MM-DD` 로 읽는다).
- [ ] V3: [widget] TC-market-settlement-check-044 가 green 이다(31일 null·32일과 36일 `window_too_long`, 마켓 섞임 `mixed_market`, 정산일 없음 `no_settle_date`, `startHint` 의 `missing_kind`·`missing_fields`).
- [ ] V4: [widget] TC-market-settlement-check-055 가 green 이다(`encrypted`·`corrupt`·`no_data_rows`·`too_large`, `MAX_FILE_BYTES` 20971520, 확장자 판정, 개수 한도).
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 0 으로 끝난다.
- [ ] V6: `read.ts`·`detect.ts`·`values.ts`·`intake.ts`·`rules.ts` 가 `react`·`next`·DOM 전역(`document`·`window`)을 쓰지 않는다(`grep -nE "from '(react|next)|document\.|window\." apps/web/lib/reconcile/{read,detect,values,intake,rules}.ts` 0건). Web Worker 안에서 돌아야 해서다(ADR-0001 2.2).

## N. Notes

- 16자리 번호는 숫자로 바꾸지 않는다(ADR-0001 2.2, ADR-0002 2.2). 칸은 SheetJS `cell.w` 텍스트로 받는다.
- 열 이름·별칭은 추론값이다(ADR-0002 3절). 실제 파일로의 확인은 TC-054(device_manual, TASK-9)가 S5 에서 한다.
