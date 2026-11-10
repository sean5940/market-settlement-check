<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: market-settlement-check
task-id: TASK-1
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-1.md
  - .planning/epics/market-settlement-check/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 파일 읽기·형식 인식·받기 규칙

## 판정 요약

- 만드는 것: TASK-0a 스텁 다섯(`values.ts`·`rules.ts` 의 형식·별칭·상태 부분·`detect.ts`·`read.ts`·`intake.ts`)에 ADR-0002 2.1~2.4 규칙을 채운다. 공개 시그니처와 `MARKET_RULES` 는 건드리지 않는다. 시험 파일 4개를 새로 두어 영향 파일 10개, batch 4개(값·규칙표 / 형식 인식 / 파일 읽기 / 받기 규칙).
- 지금 판정할 것(가정으로 정했다. 반대 의견이 있으면 구현 전에 말해 준다):
  - (1) `startHint` 의 `missing_fields.fields` 는 필드 키(`settleDate`)가 아니라 화면 「항목 이름」 한국어(`주문번호`·`상품주문번호`·`비교 금액`·`구매확정일`·`정산일`)로 낸다. 시그니처가 `string[]` 이고 화면 안내가 「필수 항목을 연결해 주세요: {항목 이름}」 이라서다. TASK-3 이 이 값을 그대로 쓴다. 근거: context/TASK-1.md 4절, UX-01 문구표.
  - (2) 읽기에 성공하고 마켓·종류가 정해진 파일만 「쓸 수 있는 파일」로 센다. 읽기 실패·형식 모름 파일은 `startHint`·`checkStartScope` 가 무시한다. 쓸 수 있는 파일이 0개면 `no_files` 다. 근거: UX-01 error 상태 「대조 대상에 넣지 않는다」, TC-012·013.
  - (3) `checkKindLimit` 은 `readError === null` 이고 `kind` 가 같은 기존 파일 수가 한도(주문 1, 정산 5) 이상이면 거절을 낸다. 새 파일은 세지 않는다(받기 전에 묻는 함수). 근거: TC-055.
- 남은 위험: (a) SheetJS 0.20.3 의 실제 동작(암호·무작위 바이트 파일, 날짜 서식)은 구현 중 TC-043·055 와 `read.test.ts` 로 확인했다. 실제 마켓 내려받기 파일로는 아직 돌려 보지 않았다(5절 리스크 1). (b) `rules.ts` 를 TASK-2 가 같이 고친다(MARKET_RULES). (c) 열 이름·별칭은 추론값이다. 실제 파일 확인은 TC-054(S5, TASK-9).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 순수 TypeScript 모듈이다. `react`·`next`·DOM 전역을 쓰지 않는다(Web Worker 안에서 돌아야 한다, V6). 주석에도 `document.`·`window.` 글자를 쓰지 않는다(V6 grep 이 주석도 센다). `xlsx` 는 이미 dependencies 에 있어 의존성을 더하지 않는다.
- A2: 새 export 를 만들지 않는다. CSV 분해기·칸 읽기·열 이름 집합 같은 보조 함수는 파일 안에서만 쓰고 내보내지 않는다.
- A3: `normalizeHeader` 는 모든 공백(`\s`, NBSP·BOM 포함)을 지운다. 대소문자는 접지 않는다(`옵션ID` 와 `옵션Id` 는 다르다. ADR 2.1 이 접으라고 하지 않았다).
- A4: 값 읽기(context 3절을 아래처럼 좁힌다).
  - `parseAmount`: 앞뒤 공백 제거, 쉼표·`원`·모든 공백 제거, 앞 `-` 한 개만 부호로 인정, `^\d+(\.\d+)?$` 에 맞으면 `Math.round` 로 정수, 아니면 0. `-0` 은 0.
  - `parseDate`: 앞뒤 공백 제거 뒤 `YYYY-MM-DD`·`YYYY.MM.DD`·`YYYY/MM/DD`(월·일 1~2자리 허용, 0 채움)·`YYYYMMDD` 다음에 선택으로 공백이나 `T` 로 시작하는 시각이 오는 꼴을 받는다. 달력에 없는 날(2월 30일 등)은 null. 시각은 버린다.
  - `daysInclusive`·`addDays`: `Date.UTC` 산술만 쓴다(시간대 무관). 두 날을 포함해 센다.
  - `normalizeKeyPart`: 앞뒤 공백 제거 뒤 `^(\d+)\.0$` 이면 `.0` 을 지운다. 그 밖(`.00`, 영문 섞임)은 그대로 둔다.
- A5: 「알려진 열 이름」(머리 행 판정용)은 `FORMAT_SIGNATURES` 의 `required`·`anyOf` 와 `COLUMN_ALIASES` 의 모든 별칭을 `normalizeHeader` 한 집합이다. 한 행에서 서로 다른 알려진 이름이 둘 이상이면 머리 행이다. 앞 10행(index 0~9)만 본다.
- A6: `detectFormat` 은 머리 이름을 정규화해 `FORMAT_SIGNATURES` 를 표 순서로 훑고 `required` 전부·`anyOf` 하나 이상(있을 때)·`forbidden` 0개를 만족하는 첫 형식을 낸다. 기본 연결은 별칭을 왼쪽부터 정규화 비교해 처음 맞는 열의 index 를 낸다(머리 이름이 겹치면 왼쪽 열). 못 찾으면 null.
- A7: `readTable` 판정 순서: (1) `bytes.byteLength > MAX_FILE_BYTES` 면 바이트를 읽기 전에 `too_large`. (2) 이름이 `.csv`(대소문자 무시)면 `decodeCsvBytes` → RFC 4180 분해. (3) 아니면 XLSX 경로: 앞 바이트가 ZIP(`50 4B 03 04`)이면 SheetJS 로 읽고, CFB(`D0 CF 11 E0 A1 B1 1A E1`)이면 디렉터리에 UTF-16LE `EncryptedPackage` 가 있을 때만 `encrypted`(없으면 `corrupt`), 둘 다 아니면 `corrupt`. SheetJS 가 던진 오류는 메시지에 `password`·`encrypt` 가 있으면 `encrypted`, 아니면 `corrupt`. 시트가 하나도 없으면 `corrupt`. (4) 칸 격자에서 `findHeaderRow` 로 머리 행을 정하고 데이터 행이 0이면 `no_data_rows`.
  - 이유: SheetJS 는 형식을 못 알아보는 바이트를 오류 없이 텍스트 표로 읽는 경우가 있어(무작위 1KB 가 `ok` 가 되면 TC-055 `corrupt` 가 깨진다) 컨테이너 서명을 직접 먼저 본다. 결과 값은 context 5절과 같다.
- A8: XLSX 칸 읽기: 첫 시트만. `!ref` 의 시작 위치와 무관하게 0행 0열부터 끝까지 직접 돌며 행 번호를 시트 행 번호(index+1)로 둔다(`sheet_to_json` 은 범위 시작 행부터 세어 번호가 어긋난다). 읽기 옵션 `cellNF: true`, `cellDates: false`. 숫자 칸의 서식이 날짜(`XLSX.SSF.is_date`)이고 값이 1 이상이면 `SSF.parse_date_code` 로 `YYYY-MM-DD`(시각 버림). 나머지는 `cell.w`, 없으면 `String(cell.v)`. 숫자로 바꾸지 않는다.
- A9: 데이터 행은 모든 칸이 공백뿐인 행을 건너뛴다. 행의 `cells` 는 길이를 `headers.length` 이상으로 `''` 채운다. CSV 의 행 번호는 물리 줄이 아니라 레코드 순서(+1)다(따옴표 안 줄바꿈은 엑셀에서도 한 행).
- A10: `checkStartScope` 판정 순서: `mixed_market` → `no_settle_date` → `window_too_long` → null. 기준 마켓은 주문 파일의 마켓이다(주문 파일이 없으면 쓸 수 있는 첫 파일). 날짜는 쓸 수 있는 정산 파일의 `settleDate` 연결 열을 `parseDate` 로 읽은 값만 쓴다. `startHint` 판정 순서: `no_files` → `missing_kind`(주문이 없으면 `order`, 정산이 없으면 `settlement`, 둘 다 없으면 `no_files`) → `missing_fields` → null. `fields` 는 중복 없이 주문 파일 필드 먼저, 정산 파일 필드 다음 순서다.
- A11: 화면·컨테이너 결정은 없다(화면 없는 task).

## 2. 영향 파일

경로는 모두 `apps/web/lib/reconcile/` 아래이며 qmd 인덱스가 비어 있고 graphify 가 끊겨 있어 Read 로 확인했다. 시험 4개는 신규다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/reconcile/values.ts` | 수정 | `parseAmount`·`parseDate`·`daysInclusive`·`addDays`·`normalizeKeyPart` 구현 | read |
| `apps/web/lib/reconcile/values.test.ts` | 신규 | 금액·날짜 변환과 경계값 단위 시험 | read |
| `apps/web/lib/reconcile/rules.ts` | 수정 | `FORMAT_SIGNATURES`·`COLUMN_ALIASES`·`COMPLETED_STATUSES`·`REQUESTED_STATUSES`·`normalizeHeader`·`classifyStatus`. `MARKET_RULES` 는 제외 | read |
| `apps/web/lib/reconcile/rules.test.ts` | 신규 | 정규화·상태 판정·표 내용 단위 시험 | read |
| `apps/web/lib/reconcile/detect.ts` | 수정 | `findHeaderRow`·`detectFormat`·`defaultOrderMapping`·`defaultSettlementMapping` | read |
| `apps/web/lib/reconcile/detect.test.ts` | 신규 | 10행 경계·서명 순서·별칭 우선순위 단위 시험 | read |
| `apps/web/lib/reconcile/read.ts` | 수정 | `readTable`·`decodeCsvBytes`(CSV 분해기·XLSX 칸 읽기는 파일 안 보조) | read |
| `apps/web/lib/reconcile/read.test.ts` | 신규 | 읽기 실패 넷·행 번호·날짜 칸·16자리 번호 단위 시험 | read |
| `apps/web/lib/reconcile/intake.ts` | 수정 | `hasAcceptedExtension`·`checkKindLimit`·`startHint`·`checkStartScope` | read |
| `apps/web/lib/reconcile/intake.test.ts` | 신규 | 받기 한도·시작 조건·31일 경계 단위 시험 | read |

시험 위치 근거: `vitest.config.ts` 의 include 는 기본값(`**/*.{test,spec}.?(c|m)[jt]s?(x)`)이고 exclude 는 `e2e/**/*.spec.ts` 뿐이라 `lib/reconcile/*.test.ts` 가 잡힌다. 게이트의 `--exclude '**/acceptance/**'` 에도 걸리지 않는다. 시험 이름에 `TC-market-settlement-check-` 를 쓰지 않는다(`-t` 로 고르는 인수 시험 실행에 섞이지 않게).

**손대지 말 것**: 공개 시그니처(이름·인자·반환 타입, TASK-0a). `rules.ts` 의 `MarketRule`·`MARKET_RULES`(TASK-2)와 그 줄 앞뒤의 서식·순서. `types.ts`·`classify.ts`·`reconcile.ts`·`csv.ts`·`client.ts`·워커 파일. QA 소유 `test/acceptance/**`·`vitest.config.ts`·`vitest.setup.ts`. `package.json`·lock.

## 3. Commit 로드맵

batch 4개. 오케스트레이터 권고는 2~3개였으나 `read.ts` 가 CSV 분해기와 SheetJS 칸 읽기를 함께 가져 단독으로 약 170줄이라, `detect` 와 묶으면 200줄을 넘는다. 순서는 import 의존(values → rules → detect → read, intake 는 values 만 쓴다)이다. 줄 수는 시험 파일을 뺀 구현 줄 수다. 공통 검증 `W` = `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(npm ci·tsc·eslint·vitest(acceptance 제외)·build).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 값 읽기와 규칙표 | `apps/web/lib/reconcile/values.ts`, `apps/web/lib/reconcile/values.test.ts`, `apps/web/lib/reconcile/rules.ts`, `apps/web/lib/reconcile/rules.test.ts` | `W`. `cd apps/web && npx vitest run lib/reconcile/values.test.ts lib/reconcile/rules.test.ts`. V6 grep(`values.ts`·`rules.ts`) 0건 |
| 2 | 형식 인식과 기본 열 연결 | `apps/web/lib/reconcile/detect.ts`, `apps/web/lib/reconcile/detect.test.ts` | `W`. `cd apps/web && npx vitest run lib/reconcile/detect.test.ts`. `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-042"` green. V6 grep(`detect.ts`) 0건 |
| 3 | 파일 읽기 | `apps/web/lib/reconcile/read.ts`, `apps/web/lib/reconcile/read.test.ts` | `W`. `cd apps/web && npx vitest run lib/reconcile/read.test.ts`. `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-043"` green. V6 grep(`read.ts`) 0건 |
| 4 | 받기 규칙과 시작 조건 | `apps/web/lib/reconcile/intake.ts`, `apps/web/lib/reconcile/intake.test.ts` | `W`. `cd apps/web && npx vitest run lib/reconcile/intake.test.ts`. 인수 `-t "TC-market-settlement-check-044"`, `-t "TC-market-settlement-check-055"` 각각 green. V6 grep 다섯 파일 0건 |

결함 종류 다섯을 새로 쓰는 batch 는 모두 시험을 받는다(위 포함 파일). 종류: 경계값(31·32일, 앞 10행, 20MB, 한도 1·5), 단위 변환(금액 문자열, 날짜 서식, 엑셀 날짜 칸), 판정 순서(서명 표 순서, 별칭 왼쪽 우선, 읽기 판정 순서, 시작 막음 순서), null·빈값(빈 칸 0원, 못 읽은 날짜 null, 빈 행 건너뜀, 연결 없음).

### 구현 메모

- batch 1 시험 사례: `parseAmount('1,234원')`=1234·`'-500'`=-500·`' 7 000 '`=7000·`''`·`'abc'`=0·`'12.5'`=13·`'-0'`=0. `parseDate` 네 서식과 `2026-10-05 09:00:00`·`20261005`·`2026.10.5`, 달력에 없는 `2026-02-30`·`2026-13-01`·`''` 은 null, 윤년 `2028-02-29` 통과. `daysInclusive('2026-10-01','2026-10-31')`=31, 같은 날=1. `addDays('2026-10-31',1)`=`2026-11-01`, 연말·윤년 넘김. `normalizeKeyPart(' 9100000000000001.0 ')`=`9100000000000001`, `'A1.0'` 그대로. `normalizeHeader('구매 확정일')` 과 NBSP. `classifyStatus('취소 완료')`=completed, `'반품요청'`=requested, `''`·`'구매확정'`=other. 표 내용: `FORMAT_SIGNATURES` 4개가 context 1절 표 순서, `COLUMN_ALIASES` 가 2절 표 그대로(스마트스토어·쿠팡 주문 6필드·정산 5필드).
- batch 1 `rules.ts` 편집은 선언 네 곳(`FORMAT_SIGNATURES`·`COLUMN_ALIASES`·두 상태 상수)과 함수 둘만 바꾼다. 파일 전체 재작성·import 순서 변경을 하지 않는다(TASK-2 와 병합 충돌을 막는다).
- batch 1 표 값은 context 1절(서명)·2절(별칭)·4절(상태)을 글자 그대로 옮긴다. 서명의 `anyOf` 는 스마트스토어 정산 `정산완료일·정산예정일`(`forbidden` 구매확정일), 쿠팡 정산 `정산일·지급일` 이다.
- batch 2 시험 사례: 네 표본 머리(시험 안에 리터럴로 적는다. `test/acceptance/fixtures` 를 import 하지 않는다)와 모르는 형식 null, 서명이 둘 맞을 때 위쪽 형식, 스마트스토어 정산에 `구매확정일` 이 있으면 정산이 아님, `findHeaderRow`: 앞 10행 안(index 9)이면 찾고 index 10 이면 못 찾아 0, 알려진 이름 1개짜리 행은 건너뜀, 빈 시트 0. 매핑: `최종상품별총주문금액` 이 있어도 스마트스토어 주문 금액은 `정산예정금액`, 별칭 둘이 다 있을 때 왼쪽 별칭, `구매 확정일` 공백 변형도 연결, 없는 항목은 null.
- batch 3 시험 사례(`// @vitest-environment node` 를 파일 머리에 둔다. SheetJS 로 시험용 xlsx 를 파일 안에서 만든다): 앞에 빈 행 두 줄과 제목 행이 있는 xlsx 의 `headerRowNumber`·`rows[0].rowNumber`, 엑셀 날짜 칸이 `m/d/yy` 서식이어도 `YYYY-MM-DD`, 문자열 16자리 번호 그대로, 빈 행 건너뜀(번호는 건너뛴 만큼 이어짐), 따옴표·쉼표·줄바꿈 든 CSV, BOM 제거, EUC-KR 바이트(`TextDecoder('euc-kr')` 와 같은 쓰임으로 만든다), `MAX_FILE_BYTES` 정확히는 `too_large` 가 아니고(0으로 채운 `.xlsx` → `corrupt`) +1 은 `too_large`, 0 바이트 CSV 는 `no_data_rows`, 무작위 바이트 `.xlsx` 는 `corrupt`.
- batch 3 확인 순서: 설치 뒤 `node_modules/xlsx` 에서 `SSF.is_date`·`SSF.parse_date_code`·`utils.decode_range`·`utils.encode_cell` 의 이름과 타입을 먼저 확인한다. 타입이 `any` 면 그대로 쓰고 린트 `no-explicit-any` 에 안 걸리게 `any` 를 직접 적지 않는다. 없으면 직렬 번호를 `Date.UTC(1899, 11, 30) + v * 86400000` 으로 바꾸고 서식 판정은 따옴표·`[...]` 를 뺀 서식에 `y`·`m`·`d` 가 있는지로 대신한다(6절에 적는다).
- batch 4 시험 사례: 앞 절 판정 순서대로. `window_too_long` 31일 null·32일·36일, 마켓 섞임이 날짜 오류보다 먼저, 정산일 칸이 전부 빈 값이면 `no_settle_date`, 읽기 실패·형식 모름 파일은 무시, `startHint`: 빈 목록·주문만·정산만·필수 연결 빠짐(여러 파일 중복 제거, 순서)·모두 연결이면 null, `hasAcceptedExtension` 네 사례와 `.CSV`, `checkKindLimit` 0·1·5개 경계와 `readError` 있는 파일은 세지 않음.

## 4. 검증 매핑

모든 V 가 기계로 받힌다. `device`·`out-of-scope` 는 없다. V1~V4 의 widget 은 QA 가 쓴 인수 시험을 task 문구 그대로 돌리는 것이고, `unit` 행은 이 task 가 새로 쓰는 시험 파일이다(batch 1 의 `values.test.ts`·`rules.test.ts` 는 V2·V3 의 날짜·금액 경계를 받쳐 V2 행 시나리오에 적는다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `test/acceptance/signatures.test.ts` TC-042 를 `-t` 로 실행 | [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-042"` 가 green 이다(네 표본 머리 행 형식 인식, 기본 연결, `normalizeHeader`, 제목 행 2줄 시트의 `findHeaderRow` 가 2). |
| V1 | 2 | unit | `detect.test.ts`·`rules.test.ts`: 서명 순서, 앞 10행 경계, 별칭 왼쪽 우선, 공백 정규화 | [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-042"` 가 green 이다(네 표본 머리 행 형식 인식, 기본 연결, `normalizeHeader`, 제목 행 2줄 시트의 `findHeaderRow` 가 2). |
| V2 | 3 | widget | TC-043 을 `-t` 로 실행(UTF-8 BOM·EUC-KR CSV, 16자리 번호, 엑셀 날짜 칸) | [widget] TC-market-settlement-check-043 이 green 이다(UTF-8 BOM·EUC-KR CSV 를 같은 머리로 풀고 16자리 상품주문번호를 `9100000000000001` 그대로, XLSX 날짜 칸을 `YYYY-MM-DD` 로 읽는다). |
| V2 | 3 | unit | `read.test.ts`(행 번호·날짜 서식·빈 행·CSV 따옴표)와 batch 1 `values.test.ts`(날짜·금액·키 변환 경계) | [widget] TC-market-settlement-check-043 이 green 이다(UTF-8 BOM·EUC-KR CSV 를 같은 머리로 풀고 16자리 상품주문번호를 `9100000000000001` 그대로, XLSX 날짜 칸을 `YYYY-MM-DD` 로 읽는다). |
| V3 | 4 | widget | TC-044 를 `-t` 로 실행 | [widget] TC-market-settlement-check-044 가 green 이다(31일 null·32일과 36일 `window_too_long`, 마켓 섞임 `mixed_market`, 정산일 없음 `no_settle_date`, `startHint` 의 `missing_kind`·`missing_fields`). |
| V3 | 4 | unit | `intake.test.ts`: 31·32일 경계, 막음 순서, 쓸 수 있는 파일 걸러내기, `startHint` 순서 | [widget] TC-market-settlement-check-044 가 green 이다(31일 null·32일과 36일 `window_too_long`, 마켓 섞임 `mixed_market`, 정산일 없음 `no_settle_date`, `startHint` 의 `missing_kind`·`missing_fields`). |
| V4 | 4 | widget | TC-055 를 `-t` 로 실행(batch 3 의 읽기 실패 넷과 batch 4 의 확장자·개수 한도가 모두 있어야 green) | [widget] TC-market-settlement-check-055 가 green 이다(`encrypted`·`corrupt`·`no_data_rows`·`too_large`, `MAX_FILE_BYTES` 20971520, 확장자 판정, 개수 한도). |
| V4 | 3 | unit | `read.test.ts`: 0으로 채운 20MB `.xlsx` 는 `corrupt`, +1 은 `too_large`, 무작위 바이트 `corrupt`, 헤더만 CSV `no_data_rows` | [widget] TC-market-settlement-check-055 가 green 이다(`encrypted`·`corrupt`·`no_data_rows`·`too_large`, `MAX_FILE_BYTES` 20971520, 확장자 판정, 개수 한도). |
| V4 | 4 | unit | `intake.test.ts`: 확장자 대소문자·`.xls` 거절, `checkKindLimit` 0·1·5개 경계 | [widget] TC-market-settlement-check-055 가 green 이다(`encrypted`·`corrupt`·`no_data_rows`·`too_large`, `MAX_FILE_BYTES` 20971520, 확장자 판정, 개수 한도). |
| V5 | 4 | static | `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 를 `W` 와 함께 batch 마다 돌리고 마지막 값을 batch 4 에 적는다 | [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 0 으로 끝난다. |
| V6 | 4 | static | batch 마다 해당 파일, batch 4 에서 다섯 파일 전체에 V6 의 grep 을 돌려 0건(grep 종료 코드 1) | `read.ts`·`detect.ts`·`values.ts`·`intake.ts`·`rules.ts` 가 `react`·`next`·DOM 전역(`document`·`window`)을 쓰지 않는다(`grep -nE "from '(react\|next)\|document\.\|window\." apps/web/lib/reconcile/{read,detect,values,intake,rules}.ts` 0건). Web Worker 안에서 돌아야 해서다(ADR-0001 2.2). |

## 5. 리스크·트레이드오프

- 리스크 1: SheetJS 동작 미확인(node_modules 없음, 오프라인). 암호 파일은 고정 파일에 `DataSpaces` 저장소가 없어(fixtures/README) SheetJS 가 던지는 메시지가 예상과 다를 수 있고, 무작위 바이트는 오류 없이 읽힐 수 있다. 대응: A7 의 서명 선검사(ZIP·CFB 머리 바이트, `EncryptedPackage` UTF-16LE 탐색)가 SheetJS 메시지에 기대지 않는다. TC-043·055 가 실제 확인이다. TC-055 가 어긋나면 6절에 적고 A7 의 판정을 고친다.
- 리스크 2: 열 이름·별칭은 추론값이다(task Notes). 이름이 다른 실제 파일은 「형식 모름」으로 떨어지고 셀러가 직접 고른다. TC-054(S5)가 확인한다.
- 리스크 3: 이 task 의 값 규칙이 TASK-2 의 계약이 된다(`parseAmount` 반올림, `normalizeKeyPart` 의 `.0` 처리, `addDays`). 대응: A4 에 적었고 시험이 고정한다. 바꿔야 하면 TASK-2 와 같이 본다.
- 리스크 4: `rules.ts` 를 TASK-2(`MARKET_RULES`)와 동시에 고친다. 대응: 손댈 곳을 선언 네 곳과 함수 둘로 한정하고 전체 재서식을 하지 않는다. 병합 충돌이 나면 `MARKET_RULES` 쪽을 그대로 두고 이쪽만 이어 붙인다.
- 리스크 5: 엑셀 날짜 칸의 시각은 버려 근거 줄에 날짜만 보인다. 판정은 날짜만 쓰므로 영향이 없다.
- 리스크 6: 형식 모름 파일(`kind` null)은 시작 조건에서 무시한다(가정 2). 올린 파일 중 모름 상태가 남아 있어도 「대조 시작」 이 눌릴 수 있다. 막을지는 TASK-3 이 정한다.
- 공용 심볼 fan-in: graphify MCP 가 이 세션에서 연결 실패(CONNECTION_CLOSED)라 `Grep` 으로 대신했다. 다섯 모듈을 가져오는 곳은 7건이고 전부 `import type` 이다(`reconcile-session.tsx`→intake, intake→read, worker-protocol→read, rules→values, types→values, classify→rules·values). 런타임 호출자는 인수 시험뿐이고 caller 5 이하다. 같은 Grep 이 알려진 import(types→values)를 찾아 대조군이 됐다. 시그니처를 바꾸지 않아 호환 전략이 필요 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build)<br>V6 충족 · static Grep 으로 values.ts·rules.ts 0건<br>V2·V1 의 unit 몫(날짜·금액·키 변환, 정규화·상태·서명 순서)은 `values.test.ts`·`rules.test.ts` 로 충족(각각 `--only` 래퍼 green) | skip: 공개 시그니처·`MARKET_RULES` 를 바꾸지 않았고 export 의 이름·인자·반환 타입이 스텁과 같다. graphify MCP 가 CONNECTION_CLOSED 로 연결되지 않아 호출하지 못했다(영향 파일 표의 Grep fan-in 확인으로 대신) | `parseAmount` 의 `Math.round` 를 `Math.floor` 로 임시 변경 → `values.test.ts` 의 반올림 시험 1개 red(`expected 12 to be 13`), 되돌린 뒤 green | - 테스트: `values.test.ts`·`rules.test.ts` ← V1·V2 — 케이스 26개 / 경계값 8·단위 변환 9·판정 순서 7·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 26개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 26개 = 케이스 26개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget `cd apps/web && npx vitest run test/acceptance/signatures.test.ts -t "TC-market-settlement-check-042"` green(1 passed)<br>V1 충족 · unit `detect.test.ts`(`--only` 래퍼 green)<br>V5 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green`<br>V6 충족 · static Grep 으로 detect.ts 0건 | skip: 공개 시그니처를 바꾸지 않았고 새 export 가 없다. graphify MCP 가 CONNECTION_CLOSED 로 연결되지 않아 호출하지 못했다 | `HEADER_SEARCH_ROWS` 10 을 11 로 임시 변경 → `detect.test.ts` 의 「11번째 행(index 10)에 있으면 찾지 못해 0 이다」 1개 red(`expected 10 to be 0`), 되돌린 뒤 green | - 테스트: `detect.test.ts` ← V1 — 케이스 17개 / 경계값 4·단위 변환 2·판정 순서 8·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · widget `cd apps/web && npx vitest run test/acceptance/signatures.test.ts -t "TC-market-settlement-check-043"` green(1 passed)<br>V2 충족 · unit `read.test.ts`(`--only` 래퍼 green)<br>V4 의 읽기 실패 넷(unit 몫) 충족 · `read.test.ts`(TC-055 widget 은 batch 4 의 확장자·개수 한도까지 있어야 green 이라 batch 4 에서 돌린다)<br>V5 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green`<br>V6 충족 · static Grep 으로 read.ts 0건 | skip: 공개 시그니처(`readTable`·`decodeCsvBytes`·`MAX_FILE_BYTES`·`ReadError`)를 바꾸지 않았고 새 export 가 없다. graphify MCP 가 CONNECTION_CLOSED 로 연결되지 않아 호출하지 못했다 | `readTable` 의 `> MAX_FILE_BYTES` 를 `>=` 로 임시 변경 → `read.test.ts` 의 「20MB 정확히는 …」 1개 red(`too_large` 가 `corrupt` 자리에 나옴), 되돌린 뒤 green | - 테스트: `read.test.ts` ← V2·V4 — 케이스 16개 / 경계값 1·단위 변환 7·판정 순서 5·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응. 날짜 서식 칸이어도 값이 0 이면 날짜로 바꾸지 않는 케이스는 `parseDate` 가 어차피 `1900-01-00` 을 null 로 돌려 이 케이스를 지워도 같은 결과라서 썼다가 삭제했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · widget `cd apps/web && npx vitest run test/acceptance/signatures.test.ts -t "TC-market-settlement-check-044"` green(1 passed)<br>V3 충족 · unit `intake.test.ts`(`--only` 래퍼 green)<br>V4 충족 · widget 같은 꼴의 `-t "TC-market-settlement-check-055"` green(1 passed)<br>V4 충족 · unit `read.test.ts`(batch 3)와 `intake.test.ts`<br>V5 충족 · static 최종 래퍼(`--only` 없음) `GATE_VERIFY_RESULT=green checks=5 sha=ae353aa tree=0231c10dfede49d75f112e15d72721b5e469c63e`<br>V6 충족 · static Grep 으로 `values.ts`·`rules.ts`·`detect.ts`·`read.ts`·`intake.ts` 다섯 파일 모두 `from '(react\|next)`·`document.`·`window.` 0건 | skip: 공개 시그니처를 바꾸지 않았다(스텁과 이름·인자·반환 타입이 같고 새 export 없음). graphify MCP 가 CONNECTION_CLOSED 로 연결되지 않아 호출하지 못했다. 영향 파일 표의 Grep fan-in(런타임 호출자는 인수 시험뿐) 그대로다 | `checkStartScope` 의 `days > MAX_WINDOW_DAYS` 를 `>=` 로 임시 변경 → `intake.test.ts` 의 「정산일이 31일 안이면 …」 1개 red(`window_too_long days 31` 이 null 자리에 나옴), 되돌린 뒤 green | - 테스트: `intake.test.ts` ← V3·V4 — 케이스 19개 / 경계값 5·단위 변환 0·판정 순서 9·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 19개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응. 시험 도구 확인용 케이스 하나와 정산일 없음·기간 초과 순서 케이스 하나는 각각 V 에 답하지 않거나 두 조건이 함께 일어날 수 없어(날짜가 없으면 기간이 없다) 쓰지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V2·V4 충족 · unit `read.test.ts`(`--only` 래퍼 green, 18개)<br>V5 충족 · static 최종 래퍼(`--only` 없음) 결과는 PR 확인 기록에 적는다<br>V6 충족 · read.ts 에 DOM·react·next 를 더하지 않았다 | skip: 공개 시그니처 변경 없음. graphify MCP CONNECTION_CLOSED | CSV 따옴표 조건 `&& cell === ''` 을 임시로 빼자 「칸 중간의 큰따옴표」 1개 red(뒤 행이 한 칸에 흡수), XLSX 순회 끝을 `!ref` 범위로 임시로 되돌리자 「dimension 이 실제 칸보다 넓게」 1개 red(머리 26칸), 둘 다 되돌린 뒤 green | - 테스트: `read.test.ts` 에 「칸 중간의 큰따옴표는 글자 그대로 두고 뒤 행을 삼키지 않는다」·「dimension 이 실제 칸보다 넓게 적혀 있어도 값이 있는 끝 행·열까지만 읽는다」 2개 추가 ← V2·V4<br>- 케이스 판단: 리뷰 지적 1(칸 중간 따옴표로 뒤 행 유실)·2(서식만 남은 넓은 dimension 으로 Worker 정지) 각각 1개<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md` 는 이 task 에 해당하는 절이 없다(화면 없음).
- 작성 중 확인하지 못한 것: SheetJS 0.20.3 의 `SSF`·`CFB` 내보내기와 암호·무작위 파일 동작(5절 리스크 1). batch 3 시작 때 `node_modules/xlsx` 에서 먼저 본다.
- TASK-3 에 넘기는 말: `startHint.fields` 는 한국어 항목 이름, `checkKindLimit` 은 새 파일을 세지 않고 기존 목록을 받는다, 형식 모름 파일은 시작 조건에서 무시된다.
