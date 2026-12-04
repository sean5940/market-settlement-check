<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-2
kind: impl
owner_function: engineer
risk: high
deps: [TASK-0m, TASK-1]
implements: [REQ-market-settlement-check-007, REQ-market-settlement-check-008, REQ-market-settlement-check-009, REQ-market-settlement-check-012, NFR-market-settlement-check-01]
tested-by: [TC-market-settlement-check-015, TC-market-settlement-check-016, TC-market-settlement-check-017, TC-market-settlement-check-018, TC-market-settlement-check-019, TC-market-settlement-check-020, TC-market-settlement-check-021, TC-market-settlement-check-022, TC-market-settlement-check-023, TC-market-settlement-check-024, TC-market-settlement-check-046]
decided-by: [ADR-0001, ADR-0002]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-2-985161309ec7
---

# TASK-2: 대조·분류 엔진과 결과 CSV

## 1. 목적

주문 줄과 정산 줄을 묶음 키로 맞춰 일곱 분류로 나누고 요약·거르기·CSV 문자열을 만드는 순수 함수를 만든다. 분류 순서는 ADR-0002 2.6, 정산 예정일은 2.5 다.

- 연결되는 brief 능력 (Capability): REQ-market-settlement-check-007(주문 건별 묶기), 008(시차 떼기), 009(차이 나누기), 012(CSV), NFR-market-settlement-check-01(O(주문+정산 줄) 계산)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 화면 task 가 `reconcile()` 결과로 결과 표·요약·CSV 를 그릴 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/reconcile/rules.ts` 의 `MARKET_RULES`, `classify.ts`(`classifyOrder`·`classifyOrphan`), `reconcile.ts`(`reconcile`·`summarize`·`filterRows`, 진행 콜백), `csv.ts`(`CSV_HEADERS`·`resultToCsv`·`csvFileName`·`downloadResultCsv`), 구현 task 단위 시험 `apps/web/lib/reconcile/__tests__/`
- 명시적 제외 (non-goals): 파일 읽기·형식 인식(TASK-1). Web Worker 연결과 화면(TASK-3·5).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 `rules.ts` 형식·별칭 부분과 `values.ts`. TC-042~044·055 가 green 으로 남아야 한다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`values.ts`·`rules.ts` 를 함께 쓴다)
- 외부 자원·결정: ADR-0002 2.5·2.6, ADR-0001 2.2 CSV 규칙(context/TASK-2.md)

## 4. 검증 기준

- [ ] V1: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-0(1[5-9]|2[0-4])"` 로 TC 015~024 열 개가 모두 green 이다(합치기 3줄 일치, 정산 대기 셋, 쿠팡 남은 금액 3000 과 상한 초과 공제액 차이, 미정산, 기간 밖, 중복 정산, 공제액 차이 -500, 주문 없는 정산의 두 주문일 열 조건, 취소 완료 0원 일치).
- [ ] V2: [widget] TC-market-settlement-check-046 이 green 이다(BOM 으로 시작, 머리 줄이 `CSV_HEADERS`, 데이터 10줄, 분류 칸이 한국어 이름, 정산 행 번호 칸 `fmix-settle.csv:2; fmix-settle.csv:3; fmix-settle.csv:4`, 파일 이름 `정산맞춤표_…csv`).
- [ ] V3: [unit] 이 task 가 쓴 단위 시험 `lib/reconcile/__tests__/reconcile-scale.test.ts` 가 주문 3,000행·정산 10,000행 합성 입력의 `reconcile()` 을 2초 안에 끝내고 진행 콜백 `percent` 가 0~100 사이에서 줄지 않으며 마지막이 100 임을 확인한다. CIC-0002 명령 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 0 으로 끝난다.
- [ ] V4: [static] `cd apps/web && npx tsc --noEmit && npx eslint .` 가 오류 0 이고 TC-042·043·044·055 가 green 그대로다.
- [ ] V5: `classify.ts`·`reconcile.ts`·`csv.ts` 의 `resultToCsv` 가 DOM 을 쓰지 않는다(`downloadResultCsv` 만 `Blob`·`a[download]` 를 쓴다). 정산 줄 모으기가 묶음 키 `Map` 한 번이다.

## N. Notes

- 정산 예정일 계산은 달력 일수이고 공휴일을 세지 않는다(ADR-0002 2.5, 대안 B 거절).
- NFR-market-settlement-check-01 의 기준 PC 10초 확인은 TC-038(device_manual, TASK-9)이 S5 에서 한다. V3 는 계산 복잡도의 자동 확인이다.
