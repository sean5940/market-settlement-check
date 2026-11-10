<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: market-settlement-check
task-id: TASK-2
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-2.md
  - .planning/epics/market-settlement-check/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 대조·분류 엔진과 결과 CSV

## 판정 요약

- 만드는 것: TASK-0a 스텁 넷(`rules.ts` 의 `MARKET_RULES`·`classify.ts`·`reconcile.ts`·`csv.ts`)에 ADR-0002 2.5·2.6 과 ADR-0001 2.2 CSV 규칙을 채운다. 공개 시그니처는 바꾸지 않는다. 단위 시험 4개를 새로 두어 영향 파일 8개, batch 3개(정산 예정일·분류 / 대조·요약·거르기 / CSV).
- 지금 판정할 것(가정으로 정했다):
  - (1) 요약 칸의 「대조 기간 밖」 금액은 행의 `expected ?? settledSum` 합이다. 주문 없는 정산이 기간 밖으로 간 행은 기대 금액이 없어 정산 금액을 쓴다. 근거: context/TASK-0b.md 4절 F-MIX 요약 「대조 기간 밖 2건 12,000원」(주문 행 7,000 + 주문 없는 정산 줄 5,000).
  - (2) 주문 파일에 같은 묶음 키 행이 둘 이상이면 한 결과 행으로 합친다. 기대 금액은 합, 상태·구매확정일·근거 주문 줄은 첫 행을 쓴다. ADR 이 이 경우를 말하지 않아 「주문 건별 한 행」(REQ-007)에 맞춰 골랐다.
  - (3) CSV 파일 이름의 `<마켓>` 은 한국어 이름(`스마트스토어`·`쿠팡`)이다. 사용자가 보는 파일 이름이라서다.
  - (4) `resultId` 는 대조마다 새 값(`crypto.randomUUID`, 없으면 시각+일련번호)이다. TC-048 이 같은 입력의 새 대조를 다른 결과로 센다.
- 남은 위험: 실제 마켓 파일의 정산 예정일 규칙은 S5 TC-054 에서 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 순수 TypeScript 모듈이다. `classify.ts`·`reconcile.ts`·`csv.ts` 의 `resultToCsv`·`csvFileName` 은 DOM 전역을 쓰지 않는다. `downloadResultCsv` 만 `Blob`·`URL.createObjectURL`·`document.createElement('a')` 를 쓴다(V5).
- A2: 정산 예정일(ADR-0002 2.5, 달력 일수).
  - 스마트스토어: 1차 = 구매확정일 + 3일, 남은 금액 규칙 없음(`remainderDate` → null, `remainderMaxRatio` → null).
  - 쿠팡: 1차 = 구매확정일이 든 주(월~일)의 일요일 + 21일. 남은 금액 = 구매확정일이 든 달의 두 달 뒤 1일 + 3일. 상한 비율 0.3, 상한 금액은 `Math.ceil(E * 0.3)`.
- A3: 분류(ADR-0002 2.6)는 `classifyOrder` 가 context/TASK-2.md 2절 순서 그대로 한다. 상태가 null(열 「없음」)이면 상태 조건을 건너뛴다. 정산 대기의 남은 금액은 1.5 는 E − S, 1.1·1.2 도 E − S. 정산 대기가 아닌 분류의 `remaining` 은 null.
- A4: 대조 기간은 모든 정산 파일 데이터 행의 정산일(`parseDate`) 최솟값·최댓값이다. 읽힌 정산일이 없으면 `''` 다(화면이 `checkStartScope` 로 미리 막는다).
- A5: 묶음 키는 `normalizeKeyPart(주문번호)|normalizeKeyPart(상품주문번호)`. 두 칸이 모두 빈 행은 건너뛴다.
- A6: 정산 줄 모으기는 묶음 키 `Map<string, Line[]>` 한 번이다. 주문 행을 돈 뒤 주문 키에 쓰이지 않은 키의 줄은 줄마다 주문 없는 정산 행이 된다. `classifyOrphan` 의 `earliestOrderDate` 는 주문 매핑 `orderDate` 와 그 줄이 든 정산 파일 매핑 `orderDate` 가 둘 다 연결됐을 때만 주문 파일 주문일 최솟값(빈 값 뺌)이고 아니면 null.
- A7: 결과 행. 주문 행: `expected = E`, `settledSum = S`, `diff = S − E`, `settlementLineCount = n`, `orderRow` 는 주문 줄 근거, `settlementRows` 는 그 키 정산 줄 근거(입력 순서). 주문 없는 정산 행: `expected = null`, `settledSum = diff = 줄 금액`, `remaining = null`, 줄 수 1. `id` 는 주문 행이면 `order:<키>`, 주문 없는 정산이면 `line:<파일 이름>:<행 번호>`. 근거 줄 `values` 는 머리 행 열 이름과 원본 셀 문자열의 짝이다.
- A8: 진행 콜백. 정산 줄을 모으며 `step: 'match'`, `done/total` 정산 줄 수로 `percent = floor(done / total * 100)` 가 1 이상 바뀔 때마다 보낸다. 끝에 `step: 'build'`, `percent: 100` 을 한 번 보낸다. 정산 줄이 0이면 build 100 만 보낸다. percent 는 줄지 않는다.
- A9: 요약. `counts` 는 분류별 행 수, `amounts` 는 차이 넷이 차액 합, 일치가 정산 금액 합, 정산 대기가 남은 금액 합, 대조 기간 밖이 `expected ?? settledSum` 합. `diffCount` 는 `DIFF_CATEGORIES` 건수 합, `total` 은 행 수. `filterRows(rows, 'all')` 은 사본 전체, 아니면 그 분류만.
- A10: CSV. 앞에 BOM, 줄 끝 `\r\n`, 머리 줄 `CSV_HEADERS`. 칸: 분류 한국어 이름, 묶음 키, 기대 금액(null 이면 빈 칸), 정산 금액 합, 차액(숫자, 쉼표 없음), 주문 행 번호 `<파일>:<행>`(없으면 빈 칸), 정산 행 번호를 `; ` 로 이음. 쉼표·큰따옴표·줄바꿈이 든 칸은 큰따옴표로 감싸고 안의 큰따옴표를 둘로 쓴다. 파일 이름 `정산맞춤표_<마켓 한국어>_<시작일>_<기준일>.csv`.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/reconcile/rules.ts` | 수정 | `MARKET_RULES` 만 채운다. 형식·별칭 부분은 건드리지 않는다 | read |
| `apps/web/lib/reconcile/classify.ts` | 수정 | `classifyOrder`·`classifyOrphan` | read |
| `apps/web/lib/reconcile/reconcile.ts` | 수정 | `reconcile`·`summarize`·`filterRows`, 진행 콜백 | read |
| `apps/web/lib/reconcile/csv.ts` | 수정 | `resultToCsv`·`csvFileName`·`downloadResultCsv` | read |
| `apps/web/lib/reconcile/__tests__/market-rules.test.ts` | 신규 | 정산 예정일 경계 | - |
| `apps/web/lib/reconcile/__tests__/classify.test.ts` | 신규 | 분류 순서 갈래 | - |
| `apps/web/lib/reconcile/__tests__/reconcile-scale.test.ts` | 신규 | V3 3,000·10,000행 2초·진행률 | - |
| `apps/web/lib/reconcile/__tests__/csv.test.ts` | 신규 | 칸 감싸기·파일 이름 | - |

## 3. Commit 로드맵

| batch | 커밋 | 파일 | 검증 |
|---|---|---|---|
| 1 | 정산 예정일 규칙과 주문·주문 없는 정산 분류 | rules.ts, classify.ts, market-rules.test.ts, classify.test.ts | 단위 시험 |
| 2 | 묶음 키 대조·요약·거르기와 진행률 | reconcile.ts, reconcile-scale.test.ts | 단위 시험, TC-015~024 |
| 3 | 결과 CSV 문자열·파일 이름·내려받기 | csv.ts, csv.test.ts | 단위 시험, TC-046 |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `npx vitest run test/acceptance -t "TC-market-settlement-check-0(1[5-9]\|2[0-4])"` |
| V2 | 같은 방식으로 TC-046 |
| V3 | `__tests__/reconcile-scale.test.ts` + 게이트 래퍼 |
| V4 | 게이트 래퍼(tsc·eslint) + TC-042·043·044·055 |
| V5 | `classify.ts`·`reconcile.ts` 에 `document`·`window`·`Blob` 이 없음을 Grep 으로 확인 |

## 5. 리스크·트레이드오프

- 쿠팡 주 계산은 UTC 요일(`getUTCDay`)로 한다. 일요일이 0 이라 월~일 주의 일요일은 `date + (7 - day) % 7` 이다.

## 6. 자가검증 기록

| batch | 변경 파일 | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|---|
| 1 | `rules.ts`(MARKET_RULES), `classify.ts`, `__tests__/market-rules.test.ts`, `__tests__/classify.test.ts` | 단위 시험. 분류 TC-015~024 는 batch 2 의 reconcile 이 있어야 닿는다(batch 2 행) | skip: export 시그니처·이름을 바꾸지 않았고(MARKET_RULES 값과 classifyOrder 본문만 채움) graphify MCP 가 연결 실패(CONNECTION_CLOSED). 호출처는 Grep 으로 확인해 reconcile 모듈과 시험뿐 | 스텁 상태에서 16건 red(구현 전). 구현 뒤 `firstDate > period.end` 를 `>=` 로 바꾸면 기준일 당일 케이스가 red, 되돌려 green. 래퍼 `GATE_PARTIAL_RESULT=green` | - 테스트: `apps/web/lib/reconcile/__tests__/market-rules.test.ts`, `apps/web/lib/reconcile/__tests__/classify.test.ts` ← V1·V4 — 케이스 18개 / 경계값 10·단위 변환 0·판정 순서 5·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | `reconcile.ts`, `__tests__/reconcile-scale.test.ts` | V1 충족 · `test/acceptance/classify.test.ts` TC-015~024 전부 green. V3 충족 · unit `__tests__/reconcile-scale.test.ts`. V5 충족 · classify.ts·reconcile.ts 에 `document`·`window`·`Blob` 글자 0건(Grep, 주석 포함. classify.ts 의 매개변수 이름 `window` 를 `period` 로 바꿈) | skip: 같은 사유(시그니처 불변, graphify 연결 실패) | 스텁 상태에서 `rows` 길이 0 으로 red(구현 전) | - 테스트: `apps/web/lib/reconcile/__tests__/reconcile-scale.test.ts` ← V3 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V3 대응(2초 한도는 경계값, 진행률은 같은 입력의 관측 결과)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | `csv.ts`, `__tests__/csv.test.ts` | V2 충족 · `test/acceptance/signatures.test.ts` TC-046 green. V4 충족 · 게이트 래퍼 green + TC-042·043·044·055 green | skip: 같은 사유 | 스텁 상태에서 5건 전부 red(구현 전) | - 테스트: `apps/web/lib/reconcile/__tests__/csv.test.ts` ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 3개는 칸 감싸기·줄 끝·파일 이름 형식)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응. 결함 종류 5종에 안 드는 형식 확인 3개는 CSV 호환(ADR-0001 2.2)을 고정하는 케이스다<br>- 주석 문체: 직역·의인화·자리 0건 |

리뷰 반영: 사전 리뷰가 차단 0, 제안 둘을 냈다. (1) 중복 정산 판정이 `indexOf` 로 줄 수의 제곱에 비례했다. `new Set(lineAmounts).size < lineAmounts.length` 로 바꿨다. (2) 읽힌 정산일이 없으면 대조 기간이 빈 문자열이다. 화면이 `checkStartScope` 의 `no_settle_date` 로 대조 전에 막으므로(TASK-1) 이 task 에서는 고치지 않는다.

인수 시험: `npx vitest run test/acceptance/classify.test.ts test/acceptance/signatures.test.ts` 에서 TC-015~024·042·043·044·046·055 가 green 이다. 같은 파일의 TC-045 는 red 인데 `lib/preregister.ts` 스텁 때문이고 이 task 가 건드리지 않은 파일이다.

래퍼 결과: 리뷰 반영 뒤 마지막 `--only` 없는 실행 `GATE_VERIFY_RESULT=green checks=5 sha=ad61f84 tree=969ee40f0ad605d751bf79ec8f723e9833664136`(리뷰 반영 수정이 작업트리에 있는 상태).

## N. Notes
