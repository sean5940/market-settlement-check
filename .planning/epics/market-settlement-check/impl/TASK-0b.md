<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: active
epic-key: market-settlement-check
task-id: TASK-0b
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-0b.md
  - .planning/epics/market-settlement-check/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 인수 테스트(widget·integration)와 고정 파일

## 판정 요약

- 만드는 것: 자동 TC 51개의 시험 파일(widget 25개는 `apps/web/test/acceptance/`, integration 26개는 `apps/web/e2e/`), 고정 파일 생성기와 `encrypted.xlsx`·`README.md`, widget 하네스. 제품 코드·설정·`package.json` 은 건드리지 않는다. 신규 파일 23개, batch 11개. 모든 시험은 TASK-0a 스텁 위에서 assertion 으로 실패해야 한다(`env:` 환경 확인 시험만 통과).
- 지금 판정할 것:
  - (1) `encrypted.xlsx` 를 `msoffcrypto-tool -e -p test` 대신 생성기 안의 ECMA-376 Agile Encryption 구현(`node:crypto`)으로 만든다. 이 환경에 그 도구가 없고 설치 권한도 없다. 원문 위치: task 3절 「외부 자원」, context/TASK-0b.md 4절 고정 파일 둘째 항목. 같은 형식(AES-256-CBC, SHA-512, spinCount 100000, 비밀번호 `test`)이라 `readTable` 이 보는 것(EncryptionInfo·EncryptedPackage 스트림)은 같다. msoffcrypto-tool 이 이 파일을 여는지는 확인하지 못한다.
  - (2) 로드맵 제안 5개를 11개로 쪼갰다. 책임 하나·파일 5개·200줄 상한을 지키려는 것이다.
  - (3) task 2절 예시 밖의 보조 파일(`fixtures/rows.ts`·`fixtures/agile-encryption.ts`·`helpers.ts`·`e2e/helpers.ts`·`e2e/emulator.ts`)을 둔다. 모두 쓰기 범위 안이다.
  - (4) `01.file_pick` 이 파일 입력란의 라벨이라 실제 `<input type=file>` 의 위치가 명세에 없다. e2e 헬퍼가 `01.drop_zone` 안의 `input[type=file]` 을 찾는다(없으면 assertion 으로 실패). 구현이 입력란을 drop_zone 밖에 두면 헬퍼 한 곳만 고친다.
  - (5) TC-043 의 EUC-KR 바이트는 새 의존성 없이 만든다(`TextDecoder('euc-kr')` 로 KS X 1001 한글 영역을 풀어 만든 역표).
  - (6) TC 원문의 `...`·미명시 값(TC-047 unknown.csv·empty.csv 매개변수 일부, TC-044 `missing_fields.fields` 표기)은 원문이 못 박은 키만 단언한다. 더 정밀해야 하면 S3 테스트 계획 상류 결함이다.
- 남은 위험: (a) V4(Playwright 26개 red-first)는 이 워커에서 못 돌린다. `tsc` 컴파일 확인까지만 하고 실행은 오케스트레이터 몫이다. (b) 이 worktree 에 `node_modules` 가 없다. 첫 단계에서 `cd apps/web && npm ci`(cdn.sheetjs.com 필요)가 있어야 vitest·tsc 가 돈다. (c) 스텁에서 우연히 통과하는 단언(빈 화면이라 가로 넘침 없음, 호출 0건 확인 등)이 있다. 상태 단언을 앞세우는 규약(1절 A3)으로 막지만 batch 마다 JSON 보고서로 확인한다. (d) Agile 암호 구현은 MS-OFFCRYPTO 를 읽고 쓴 것이라 Excel·msoffcrypto-tool 호환은 미확인이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V4 Playwright red-first 실행 결과 | 오케스트레이터(CIC-0003 형태: 빌드 후 firebase emulators:exec) | 26개 TC 전부 assertion 으로 실패하고 파일 로딩 오류 0 인지 실행 결과 확인 |
| `encrypted.xlsx` 의 msoffcrypto-tool 호환 | 도구를 가진 사람 또는 후속 환경 | `msoffcrypto-tool -p test fixtures/encrypted.xlsx out.xlsx` 가 성공하는지 한 번 확인. 실패하면 README 의 생성기 함수만 고쳐 다시 쓴다 |

## 1. 가정·전제

- A1: 판정 오라클은 context/TASK-0b.md 의 TC 원문과 4절 고정 파일 표다. 이 문서는 그 원문을 다시 옮기지 않고 batch 별 TC 배정과 구현 규약만 정한다. 문구·숫자·`data-ux-key` 이름은 원문 그대로 쓴다.
- A2: 구현 코드는 읽지 않는다. 읽은 것은 TASK-0a 스텁의 공개 시그니처뿐이다. 스텁은 어느 것도 예외를 던지지 않고 타입 기본값을 돌려준다. 화면 셋은 빈 `<main />`, `ConsentBanner` 는 `null`, 세션 훅은 빈 동작이다.
- A3: red-first 규약(모든 시험 파일에 적용).
  - 실패 원인은 `expect` 불일치(AssertionError)뿐이다. `getBy*`·`findBy*`·`locator.click()` 처럼 못 찾으면 다른 오류를 내는 호출을 쓰지 않는다.
  - 요소는 `must(container, key)` 헬퍼(widget)로 얻는다. 헬퍼가 `expect(el).not.toBeNull()` 를 먼저 부르므로 요소가 없으면 AssertionError 로 끝난다. Playwright 는 모든 동작 앞에 `await expect(locator).toBeVisible()` 을 둔다(`act` 헬퍼가 묶는다). 기대 타임아웃은 기본 5초 그대로 둔다.
  - 값 비교는 `row?.category` 처럼 옵셔널 체이닝으로 읽고 `!` 단언을 쓰지 않는다. 스텁이 `[]`·`undefined` 를 줘도 TypeError 가 아니라 비교 실패가 난다.
  - 스텁에서 우연히 통과하는 단언이 있다. 한 TC 에 `it` 이 여럿이면 각 `it` 에 스텁에서 실패하는 단언이 하나 이상 있어야 한다. 예: `EMAIL_PATTERN`·`MAX_FILE_BYTES`·`CSV_HEADERS` 는 스텁이 이미 맞는 값이라 같은 `it` 안에서 실패하는 단언과 함께 둔다.
  - 「없음」·「0건」·「넘치지 않음」만 보는 시험은 만들지 않는다. 그 단언 앞에 같은 상태가 실제로 만들어졌다는 양의 단언(예: `02.result_table` 보임)을 둔다. 특히 TC-041 은 측정 전에 상태 표지 요소를 단언한다.
  - 수집·import·컴파일 오류 0, `skip`·`todo` 0.
- A4: 이름 규약. 시험 이름은 `TC-market-settlement-check-NNN ` 으로 시작한다(뒤에 한 칸). 한 TC 에 시험이 여럿이어도 앞머리는 같다. 환경 확인 시험은 `env: ` 로 시작하고 TC-ID 를 쓰지 않는다. task V1 의 `grep -rho "TC-market-settlement-check-[0-9]\{3\}" apps/web/test/acceptance | sort -u` 는 주석·README 까지 센다. 그래서 `test/acceptance/` 어디에도 widget 25개 밖의 TC-ID 문자열(038 등)을 쓰지 않는다. e2e 쪽은 integration 26개 밖의 TC-ID 를 쓰지 않는다.
- A5: 화면 요소는 `[data-ux-key="ux.market_settlement_check.NN.xxx"]` 속성 선택자로만 찾는다. 반복 요소(`file_remove`·`file_error`·`row_open`)의 줄은 헬퍼 `rowOf` 가 고른다: 줄 이름 텍스트를 가진 가장 깊은 요소에서 올라가며 그 요소가 `file_remove`(또는 `row_open`)를 정확히 하나 품은 가장 위 조상. 항목마다 빼기·근거 보기 버튼이 있다는 명세(brief 5.1·5.2)에 기댄다. 결과 표 정렬 순서에는 기대지 않고 묶음 키 텍스트로 줄을 찾는다.
- A6: 하네스 구조. `vi.mock` 은 호이스팅되므로 각 시험 파일 맨 위에서 부르고, 팩토리와 공유 대역(`routerMock`·`trackMock`)은 `harness.tsx` 가 export 한다(`vi.mock(path, () => import('./harness').then(h => h.xxxMock()))`). `vitest.setup.ts` 가 이미 `IntersectionObserver` 대역과 `notifyIntersection`·cleanup 을 갖고 있어 하네스는 `notifyIntersection` 을 import 해 다시 쓰고 대역을 중복해 만들지 않는다. jsdom `File` 은 `arrayBuffer()` 지원이 불확실해서 `makeFile(name, bytes)` 가 `WeakMap<File, Uint8Array>` 에 바이트를 등록하고 `readFileInWorker` 대역이 거기서 읽는다.
- A7: 생성기는 Node 내장(`node:crypto`·`node:util`)과 `xlsx` 만 쓴다. `import.meta`·`__dirname` 을 쓰지 않아 vitest(ESM)와 Playwright(CJS 변환) 양쪽에서 import 된다. 파일을 디스크에 쓰는 코드는 생성기에 없다. 날짜 칸은 JS `Date` 대신 엑셀 일련번호(`Date.UTC` 산술)에 `z: 'yyyy-mm-dd'` 서식을 붙여 시간대에 흔들리지 않게 한다. 숫자 같은 번호(주문번호·상품주문번호)는 문자열 칸이다.
- A8: XLSX 결정성. `wb.Props`(CreatedDate·ModifiedDate·Author)를 고정값으로 두고, SheetJS 가 zip 항목에 넣는 수정 시각이 흔들리면 쓴 바이트에서 지역·중앙 디렉토리 헤더의 DOS 시각·날짜 필드를 상수로 덮는 `freezeZipTimestamps` 를 항상 적용한다(CRC 에 영향 없음). 결정성은 env 시험이 두 번 만들어 바이트를 비교해 확인한다. 난수는 시드 고정 PRNG(mulberry32)뿐이다.
- A9: 사전 등록 TC(031·032·033·039)는 에뮬레이터 REST 로 비우고 읽는다. 주소 `http://127.0.0.1:8080`, 헤더 `Authorization: Bearer owner`, 프로젝트 `demo-market-settlement-check`. 비우기는 `DELETE /emulator/v1/projects/demo-market-settlement-check/databases/(default)/documents`, 읽기는 `GET /v1/projects/demo-market-settlement-check/databases/(default)/documents/preregistrations`(Node `fetch`, 값은 `fields.email.stringValue`·`consent.booleanValue`·`source.stringValue` 꼴). 읽기는 화면 단언이 통과한 뒤에 둔다.
- A10: integration 시험은 `e2e/helpers.ts` 가 내는 확장 `test` 를 쓴다. 확장 `page` 는 `addInitScript` 로 `localStorage['msc-consent']='denied'` 를 둔다. TC-039 만 `@playwright/test` 의 기본 `test` 를 써서 배너 `[data-sdlc-consent=accept]` 를 누른다. 새 컨텍스트를 만드는 TC-037·041 은 `newDeniedContext(browser)` 헬퍼를 쓴다.
- A11: 새 화면 컨테이너 대안 검토는 해당 없음. 이 task 는 화면을 만들지 않는다.
- A12: 이 task 는 결함 수정이 아니다. 근본 원인 표는 뺐다.

## 2. 영향 파일

신규 파일뿐이다. 경로 기준은 `apps/web/`. 쓰기 범위는 `test/acceptance/**` 와 `e2e/**` 뿐이다. 스텁 시그니처는 `lib/reconcile/*.ts`·`lib/analytics.ts`·`lib/preregister.ts`·`lib/session/reconcile-session.tsx`·`components/consent-banner.tsx`·`app/**/page.tsx` 에서 읽었다(`read`). qmd 인덱스는 비어 있고 graphify 는 연결 실패라 Glob·Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/fixtures/rows.ts` | 신규 | F-MIX·F-36·F-NODIFF·F-CP·F-UNK 의 머리 행·데이터 행·기대 분류표(4절 표 사본). widget 과 e2e 가 같은 기대값을 쓴다 | read |
| `test/acceptance/fixtures/build-fixtures.ts` | 신규 | 고정 파일 생성기(XLSX·CSV·EUC-KR·pdf·F-BIG·encrypted). 결정적 | read |
| `test/acceptance/fixtures/agile-encryption.ts` | 신규 | Agile Encryption 암호화·복호화(`node:crypto`, `XLSX.CFB`) | read |
| `test/acceptance/fixtures/encrypted.xlsx` | 신규 | 생성기 출력을 커밋한 바이너리(비밀번호 `test`). 메인이 임시 탐침으로 쓴다 | read |
| `test/acceptance/fixtures/README.md` | 신규 | 만든 방법·생성기 함수 이름·탐침으로 한 번 썼다는 사실·msoffcrypto-tool 동형 명령 | read |
| `test/acceptance/env-fixtures.test.ts` | 신규 | `env:` 시험(결정성·구조·커밋 파일 일치·복호 왕복). V6 | read |
| `test/acceptance/helpers.ts` | 신규 | 순수 함수 시험용 입력 조립(`SheetTable`·매핑·`ReconcileInput`·`UploadedFile`)과 결과 줄 찾기 | read |
| `test/acceptance/classify.test.ts` | 신규 | TC 015~024 (`reconcile`·`classifyOrphan`) | read |
| `test/acceptance/signatures.test.ts` | 신규 | TC 042~046·055 (감지·읽기·범위 검사·검증·CSV·읽기 실패) | read |
| `test/acceptance/harness.tsx` | 신규 | widget 하네스: mock 팩토리·`renderApp`·`must`·`makeFile` | read |
| `test/acceptance/progress.test.tsx` | 신규 | TC 014 (처리 중 표시, fake timer) | read |
| `test/acceptance/consent.test.tsx` | 신규 | TC 052 (실제 analytics·ConsentBanner) | read |
| `test/acceptance/analytics-flow.test.tsx` | 신규 | TC 035·047·048·049 (올리기·대조·노출 지표) | read |
| `test/acceptance/analytics-pricing.test.tsx` | 신규 | TC 036·050·051 (가격 안내·사전 등록·전체 params) | read |
| `e2e/helpers.ts` | 신규 | `ux()`·확장 `test`·`dropFiles`·`pickFiles`·`rowOf`·`newDeniedContext`·생성기 re-export | read |
| `e2e/emulator.ts` | 신규 | 에뮬레이터 REST 비우기·읽기 | read |
| `e2e/upload-intake.spec.ts` | 신규 | TC 001~005·012·013 | read |
| `e2e/upload-start.spec.ts` | 신규 | TC 006~011 | read |
| `e2e/result.spec.ts` | 신규 | TC 025~029·053 | read |
| `e2e/pricing.spec.ts` | 신규 | TC 030~033 | read |
| `e2e/offline.spec.ts` | 신규 | TC 037 | read |
| `e2e/privacy.spec.ts` | 신규 | TC 039 | read |
| `e2e/layout.spec.ts` | 신규 | TC 041 | read |

**손대지 말 것**: 제품 코드(`app/`·`lib/`·`components/`)와 `package.json`·`tsconfig.json`·`eslint.config.mjs`·`next.config.ts`. TASK-0d 의 `vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`·`e2e/env.spec.ts`(읽기만). device_manual TC(034·038·040·054)의 시험은 쓰지 않는다. CIC-0001(타입 검사·eslint 가 시험 파일도 본다)과 CIC-0002(인수 시험은 `--exclude '**/acceptance/**' --exclude 'e2e/**'` 로 빠진다)가 계속 맞아야 한다: `.test.ts(x)` 는 acceptance 아래에, `.spec.ts` 는 e2e 아래에만 둔다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일(`apps/web/` 기준) | 검증 |
|---|---|---|---|
| 1 | 고정 파일 행 데이터 | `test/acceptance/fixtures/rows.ts` | `tsc --noEmit`. 기대 분류표가 context 4절 표와 같은지 눈으로 대조 |
| 2 | 고정 파일 생성기와 결정성 시험 | `test/acceptance/fixtures/build-fixtures.ts`, `test/acceptance/env-fixtures.test.ts` | `npx vitest run test/acceptance/env-fixtures.test.ts` 통과(`env:` 시험만). 두 번 생성해 바이트 같음, F-BIG 3000·10000행 |
| 3 | 암호화 파일과 README | `test/acceptance/fixtures/agile-encryption.ts`, `test/acceptance/fixtures/build-fixtures.ts`(수정), `test/acceptance/fixtures/README.md`, `test/acceptance/fixtures/encrypted.xlsx`, `test/acceptance/env-fixtures.test.ts`(수정) | 같은 vitest 파일 통과(복호 왕복·커밋 파일 == 생성기 출력). 메인이 임시 탐침으로 파일을 쓴다 |
| 4 | 순수 함수 widget TC | `test/acceptance/helpers.ts`, `test/acceptance/classify.test.ts`, `test/acceptance/signatures.test.ts` | `npx vitest run test/acceptance --reporter=json --outputFile=/tmp/acc.json` 에서 TC 015~024·042~046·055 전부 실패, 실패 원인 AssertionError |
| 5 | 하네스·처리 중·동의 widget TC | `test/acceptance/harness.tsx`, `test/acceptance/progress.test.tsx`, `test/acceptance/consent.test.tsx` | 같은 명령. TC 014·052 실패 원인 AssertionError |
| 6 | 지표 widget TC | `test/acceptance/analytics-flow.test.tsx`, `test/acceptance/analytics-pricing.test.tsx` | 같은 명령. TC 035·036·047~051 실패 원인 AssertionError. 25개 TC 모두 실패, `env:` 외 통과 0 |
| 7 | e2e 헬퍼와 올리기 접수 TC | `e2e/helpers.ts`, `e2e/upload-intake.spec.ts` | `npx tsc --noEmit`·eslint. 실행은 V4(오케스트레이터) |
| 8 | 시작 막음·열 연결 TC | `e2e/upload-start.spec.ts` | 같음 |
| 9 | 결과 화면 TC | `e2e/result.spec.ts` | 같음 |
| 10 | 가격 안내·사전 등록 TC | `e2e/emulator.ts`, `e2e/pricing.spec.ts` | 같음 |
| 11 | 오프라인·비전송·가로 넘침 TC | `e2e/offline.spec.ts`, `e2e/privacy.spec.ts`, `e2e/layout.spec.ts` | 같음. 마지막에 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(V7) |

batch 마다 끝에 같은 게이트 래퍼를 돌려 tsc·eslint·CIC-0002 vitest 가 0 인지 본다. 이 task 는 화면 파일을 만들지 않고 시험 파일만 만든다.

### batch 별 구현 노트

**batch 1 `rows.ts`**
- export: 머리 행 상수(스마트스토어 주문·정산, 쿠팡 주문·정산, F-UNK), 행 데이터(`FMIX_ORDER_ROWS` 8행·`FMIX_SETTLE_ROWS` 8행·`F36_EXTRA_SETTLE_ROW`·F-NODIFF·F-CP·F-UNK 2행), 칸 종류 표(`order` 의 구매확정일=date, 금액=number, 나머지 string), 기대 분류표(`FMIX_EXPECTED`: 묶음 키 → 분류·차액·남은 금액·요약 건수·금액 합).
- F-MIX 행 번호는 머리 행이 1행: 주문 키 01~08 이 2~9행, 정산 줄이 2·3·4(키 01)·5(키 04)·6·7(키 05)·8(키 09)·9(키 10)행. 묶음 키 `73000000NN|91000000000000NN`, 상품명 `상품-QX7-0N`, 최종상품별총주문금액 = 정산예정금액 + 3000, 주문일시는 `YYYY-MM-DD 09:00:00` 문자열.
- 키 06(취소완료)은 구매확정일이 빈 칸이다. 정산 CSV 의 `주문일` 은 일치 줄은 주문 파일 주문일과 같게, 키 09 는 2026-09-10, 키 10 은 2026-10-10 이다.
- 주문 파일 주문일 가운데 가장 이른 값은 2026-09-15(키 08)다. 이 값을 바꾸면 키 09 의 분류가 달라지므로 건드리지 않는다.

**batch 2 `build-fixtures.ts`**
- export 함수(이름 고정): `fmixOrderXlsx`·`fmixSettleCsv`(UTF-8 BOM)·`fmixSettleCsvEucKr`·`f36SettleCsv`·`fnodiffOrderXlsx`·`fnodiffSettleCsv`·`fcpOrderXlsx`·`fcpSettleCsv`·`funkCsv`·`emptyCsv`·`reportPdf`(`%PDF-1.4` 로 시작)·`fbigOrderXlsx`·`fbigSettleCsv`, 반환은 모두 `Uint8Array`(Buffer 가 아니라 복사본).
- `fmixSettleCsvEucKr`: `encodeEucKr(text)` 를 같은 파일에 둔다. 0xB0A1~0xC8FE 를 `new TextDecoder('euc-kr')`(`node:util`)로 풀어 한글 → 바이트 역표를 만들고, ASCII 는 그대로 쓴다. 표에 없는 글자를 만나면 예외를 던진다.
- F-BIG: 스마트스토어 주문 3000행·정산 10000행. 주문은 F-MIX 8가지 행 모양을 번갈아 되풀이하고(묶음 키는 `75…` 로 F-MIX 와 겹치지 않게 유일), 정산 줄 수가 10000 이 되도록 모자라는 만큼을 시드 PRNG 로 주문 없는 정산 줄(주문일을 대조 기간 안·밖으로 섞음)로 채운다. 결과가 바이트 단위로 결정적이어야 한다.
- 쓰기: `XLSX.write(wb, { bookType: 'xlsx', type: 'buffer', compression: false })` 후 `freezeZipTimestamps`. 압축을 끄면 zlib 판 차이에도 흔들리지 않는다.
- env 시험(`env: ...`): (1) 모든 고정 파일을 두 번 만들어 `Buffer.compare` 가 0, (2) XLSX 는 `PK` 로 시작하고 CSV 는 EF BB BF 로 시작, (3) F-BIG 주문·정산을 `XLSX.read`·줄 수로 세면 3000·10000, (4) `emptyCsv` 는 줄이 머리 하나뿐, (5) F-MIX 주문 상품주문번호 칸이 `t === 's'`. F-BIG 생성이 길 수 있어 해당 시험만 제한 시간을 30초로 둔다.

**batch 3 `agile-encryption.ts`** (MS-OFFCRYPTO 2.3.4.11~2.3.4.14, msoffcrypto-tool 과 같은 방식)
- export: `encryptAgile(zipBytes, password): Uint8Array`(CFB 바이트), `decryptAgile(cfbBytes, password): Uint8Array`(틀린 비밀번호는 예외). `build-fixtures.ts` 가 `encryptedXlsx()`(= `encryptAgile(fmixOrderXlsx(), 'test')`)와 `decryptAgileXlsx` 를 re-export 한다.
- 파라미터: AES-256-CBC, SHA-512, 키 256비트, 블록 16, 소금 16바이트, spinCount 100000. 소금·검증 입력·중간 키·HMAC 키는 고정 문자열에서 SHA-512 로 뽑는다(`derive('label', n)`). 난수 호출 금지.
- 비밀번호 키: `H = SHA512(salt || utf16le(password))`, i 가 0..spinCount-1 이면 `H = SHA512(le32(i) || H)`, 블록 키별 `Hfinal = SHA512(H || blockKey)` 를 32바이트로 자르거나 0x36 으로 채운다. 블록 키: verifierHashInput `fea7d2763b4b9e79`, verifierHashValue `d7aa0f6d3061344e`, encryptedKeyValue `146e0be7abacd0d6`, HMAC 키 `5fb2ad010cb9e1f6`, HMAC 값 `a0677f02b22c8433`. IV 는 비밀번호 소금(키 암호화 단계)이다.
- 본문: 4096바이트 구간마다 IV = `SHA512(keyDataSalt || le32(i))` 앞 16바이트, 중간 키로 AES-256-CBC, 마지막 구간은 0 으로 16배수까지 채운다. `EncryptedPackage` 스트림 = 원본 길이 8바이트(LE) + 암호문. 무결성: `encryptedHmacKey`·`encryptedHmacValue`(HMAC-SHA512 를 `EncryptedPackage` 스트림 전체에 건다, IV 는 `SHA512(keyDataSalt || blockKey)` 앞 16바이트).
- `EncryptionInfo` 스트림: 버전 4.4(`04 00 04 00`), 예약 `40 00 00 00`, 뒤에 `<encryption>` XML(keyData·dataIntegrity·keyEncryptors/password encryptedKey). CFB 는 `XLSX.CFB.utils.cfb_new()`·`cfb_add`·`XLSX.CFB.write(..., { type: 'buffer' })` 로 쓴다. 필수 스트림은 `EncryptionInfo`·`EncryptedPackage` 둘이다. `\x06DataSpaces` 저장소 넷은 Excel 이 여는 데 쓰이지만 `readTable` 판독에는 필요 없다. 표준 내용으로 넣을 수 있으면 넣고 못 넣으면 README 에 "DataSpaces 없음, Excel 직접 열기 미확인" 을 적는다.
- 파일 쓰기: 메인이 임시 탐침(`test/acceptance/write-encrypted.probe.test.ts`, 커밋 안 함, 쓴 뒤 삭제)에서 `fs.writeFileSync('test/acceptance/fixtures/encrypted.xlsx', encryptedXlsx())` 를 한 번 돌린다. 워커는 이 탐침을 커밋하지 않는다.
- env 시험 추가: (1) `decryptAgileXlsx(encryptedXlsx(), 'test')` 가 `PK` 로 시작하고 `fmixOrderXlsx()` 와 바이트가 같다, (2) 틀린 비밀번호는 예외, (3) 커밋된 `fixtures/encrypted.xlsx`(`new URL('./fixtures/encrypted.xlsx', import.meta.url)` 로 읽기)가 `encryptedXlsx()` 와 바이트가 같다, (4) CFB 에 `EncryptionInfo`·`EncryptedPackage` 가 있다.
- README: 생성기 함수(`encryptedXlsx`)와 그 안의 `encryptAgile`, 비밀번호 `test`, 임시 탐침으로 한 번 써서 커밋했다는 것, msoffcrypto-tool 이 있으면 `msoffcrypto-tool -e -p test <원본 F-MIX 주문 xlsx> encrypted.xlsx` 로 같은 형식을 만들 수 있다는 것, 결정성 보장 방식을 적는다.

**batch 4 `helpers.ts`·`classify.test.ts`·`signatures.test.ts`**
- `helpers.ts`: `table(fileName, headers, rows)`(머리 행 1행, `rowNumber` 2부터), `fmixInput()`·`fcpInput()`·`fnodiffInput()`(rows.ts 에서 표와 열 이름 → 열 번호 매핑을 만든다. `readTable` 을 거치지 않아 읽기 구현과 독립), `orderInput({ market, orders, lines, orderDateMapped })`(손으로 만드는 TC 015~024 용), `anchorLines(market)`(대조 기간 2026-10-01~2026-10-31 을 만드는 일치 주문 하나와 정산 줄 두 날짜. TC-016·017·018·019·020 이 기간 값을 이 줄로 만든다), `uploaded(...)`(`UploadedFile` 조립), `rowByKey(result, matchKey)`(`result.rows.find`), `toArrayBuffer(u8)`.
- `classify.test.ts`: TC 015~024 각 `it` 하나. 단언은 원문 관측 결과 그대로이고 행은 `rowByKey` 로 찾는다. TC-017·018·023 의 대조 입력은 같은 `it` 안에서 두 번째 `reconcile` 을 부른다. 023 의 `classifyOrphan` 세 호출도 같은 `it` 에 둔다.
- `signatures.test.ts`: TC 042(`detectFormat`·기본 매핑 둘·`normalizeHeader`·`findHeaderRow`), 043(`decodeCsvBytes` 가 UTF-8·EUC-KR 두 바이트 모두 머리 행 문자열 `주문번호,상품주문번호,주문일,정산완료일,정산금액` 을 담고 깨진 문자 U+FFFD 가 없다, `readTable` 의 `headers`·첫 행 `rowNumber` 2·상품주문번호 `9100000000000001`, XLSX 구매확정일 `YYYY-MM-DD` 꼴), 044, 045, 046, 055. 055 의 `encrypted.xlsx` 는 생성기 `encryptedXlsx()` 에서 가져온다(디스크 파일에 기대지 않는다). 손상 파일은 시드 PRNG 로 만든 1KB 바이트 `.xlsx`, 크기 초과는 `new ArrayBuffer(MAX_FILE_BYTES + 1)` 이다.

**batch 5 `harness.tsx`·`progress.test.tsx`·`consent.test.tsx`**
- `harness.tsx` export: `routerMock`(`push`·`replace`·`back`·`prefetch` 의 `vi.fn`), `navigationMockFactory()`, `clientMockFactory({ reconcile })`(`readFileInWorker` 는 `makeFile` 레지스트리의 바이트로 `readTable`·`detectFormat` 을 같은 스레드에서 불러 `read_done` 응답을 만들고, `reconcileInWorker` 는 기본으로 `reconcile(input, onProgress)` 를 부른다), `analyticsMockFactory(trackMock)`(`vi.importActual` 로 `rowsBucket`·`diffBucket` 은 실제), `preregisterMockFactory(submitMock)`(`validatePreregistration` 등은 실제), `makeFile(name, bytes)`, `fmixFiles()`·`fcpFiles()`·`fnodiffFiles()`, `renderApp(initial)`(`ReconcileSessionProvider` 안에 `<Probe />` 와 `Stage` 를 그리고 `{ container, session(), show('upload'|'result'|'pricing'), hide() }` 를 낸다. `show`·`hide` 는 `act` 로 페이지를 갈아 끼우되 Provider 는 유지해 「내렸다가 다시 렌더」 를 만든다), `must(container, key)`, `settle()`(`act` 로 마이크로태스크 비우기). 페이지는 `@/app/page`·`@/app/result/page`·`@/app/pricing/page` 의 default export 를 쓴다.
- `progress.test.tsx`(TC-014): `vi.useFakeTimers()`, `reconcileInWorker` 대역은 부르자마자 `onProgress({ step: 'match', done: 4000, total: 10000, percent: 40 })` 를 부르고 테스트가 푸는 Promise 를 돌려준다. 999ms 에 `01.progress` 없음, 1000ms 에 있음·`01.progress_step` 문구·`aria-valuenow="40"`, 푼 뒤 `routerMock.replace` 가 `'/result'` 로 한 번. `afterEach` 에서 `vi.useRealTimers()`.
- `consent.test.tsx`(TC-052): 시험마다 `vi.resetModules()` 후 `react`·`@testing-library/react`·`@/lib/analytics`·`@/components/consent-banner` 를 같은 시점에 동적 import 한다(모듈 복제본이 섞이면 훅 오류가 나기 때문). `process.env.GA4_MEASUREMENT_ID = 'G-TEST000000'`, `localStorage.clear()`, `document.head`·`window.dataLayer` 초기화를 `beforeEach` 에 둔다. 새 문서 대신 같은 초기화를 다시 해 흉내 낸다. `dataLayer` 는 `(window as Window & { dataLayer?: unknown[] }).dataLayer ?? []` 로 읽는다. `unmount()` 를 직접 부른다.

**batch 6 analytics 두 파일**
- `analytics-flow.test.tsx`: 맨 위 `vi.mock('@/lib/analytics', ...)`·`vi.mock('@/lib/reconcile/client', ...)`·`vi.mock('next/navigation', ...)`. TC-035 는 (가) F-NODIFF, (나) F-CP 로 `addFiles`→`start`→`show('result')` 후 `trackMock` 호출 중 이름이 `reconcile_complete` 인 것만 골라 개수와 `params` 를 비교하고 `diffBucket`·`rowsBucket` 경계 값 여덟 개를 같은 `it` 에서 비교한다. 047 은 다섯 파일을 차례로 `addFiles` 한 뒤 `file_upload` 호출을 모아 개수 4 와 차례대로 params(원문이 정한 키만, unknown 줄은 `expect.objectContaining`, `empty.csv` 는 `parse_ok: false` 이고 행 구간 키 없음)를 비교. 048·049 는 `show`·`hide` 와 `notifyIntersection(must(container,'02.upsell'), ratio)` 로 원문 순서를 그대로 밟는다.
- `analytics-pricing.test.tsx`: 위 mock 에 `preregisterMockFactory` 를 더한다. TC-036 은 F-MIX 흐름 전체의 `trackMock` 호출을 모아 이름별 개수(2·1·1·1·1)와 `JSON.stringify(params)` 에 금지 문자열이 없음과 키 집합 포함 관계를 비교한다. 050·051 은 `PricingPage` 를 `show('pricing')`·`hide()` 로 두 번 그리고, 이메일·동의 입력은 `fireEvent.change`·`fireEvent.click`(또는 `user-event`)로 넣는다. 051 의 (가)(나)(다) 는 한 `it` 안에서 호출 기록을 `mockClear` 하며 순서대로 비교한다.

**batch 7~11 e2e**
- `helpers.ts` export: `ux(key)`(`[data-ux-key="ux.market_settlement_check.${key}"]`, key 는 `01.drop_zone` 꼴), `test`(A10), `expect`, `newDeniedContext(browser)`, `fixture` 객체(생성기 함수 re-export 와 `{ name, mimeType, buffer }` 변환), `dropFiles(page, files)`(drop_zone 가시 단언 → `DataTransfer` 를 `evaluateHandle` 로 만들어 `dispatchEvent('drop', { dataTransfer })`), `pickFiles(page, files)`(drop_zone 안 `input[type=file]` 개수 1 단언 → `setInputFiles`), `rowOf(page, listKey, buttonKey, text)`(A5), `reachResult(page, set)`(F-MIX 등 두 파일 올리기 → 열 연결 확인 → 대조 시작 → `/result` 에서 `02.result_table` 가시 단언), `readDownload(download)`.
- 파일 올리기는 `pickFiles` 를 쓰고, TC-001·003 의 drop 과 TC-012 의 `big.csv` 는 원문대로 `dropFiles`·`Buffer.alloc(20*1024*1024+1)` 를 쓴다. `page.goto` 직후 상태 단언을 둔다(`/` 는 `01.drop_zone`, `/pricing` 은 `03.price`).
- TC-033: `context.setOffline(true)` 뒤 `03.save_error` 만 `{ timeout: 15000 }`(구현 제한 시간 10초 안내를 고려)이고 이 시험 전체 제한은 `test.setTimeout(60_000)`. 앞선 단언이 실패하면 5초에 끝난다.
- TC-037: 온라인 컨텍스트로 CSV 를 받아 둔 뒤 `newDeniedContext` 로 새 페이지를 열고 `load`·`networkidle` 을 기다린 다음 `setOffline(true)`. `pageerror` 수집은 페이지를 열기 전에 건다. 끊긴 채 대조가 안 열리면(예: Worker 청크 지연 로딩) 그 실패는 구현 task 가 풀 일이다.
- TC-039: `page.on('request')` 로 URL·`postData()`·메서드를 모은다. 금지 문자열은 F-MIX 주문번호 10개·상품주문번호 10개(키 01~10, 주문 없는 정산 줄의 두 번호 포함)·`41000`·`17500`·`18000`·`상품-QX7-` 이고, `POST`·`PUT` 은 `127.0.0.1:8080` 으로 가는 것뿐이어야 한다.
- TC-041: 뷰포트 1280×800 과 375×812 에서 한 시험씩(이름 앞머리는 같다). 상태마다 표지 요소(`01.drop_zone`·`01.col_map`·`02.result_table`·`02.detail_panel`·`03.email_error`)를 단언한 뒤 `document.documentElement.scrollWidth <= window.innerWidth` 를 평가한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4, 5, 6 | widget | `test/acceptance/{classify,signatures,progress,consent,analytics-flow,analytics-pricing}.test.ts(x)` 가 25개 TC-ID 를 이름 앞머리로 갖는다. `grep -rho` 가 25개만 내고 각 시험이 context/TASK-0b.md TC 원문 관측 결과를 그대로 단언한다 | [widget] TC 014·015·016·017·018·019·020·021·022·023·024·035·036·042·043·044·045·046·047·048·049·050·051·052·055 가 `apps/web/test/acceptance/` 에 테스트 이름 앞머리 `TC-market-settlement-check-NNN` 으로 있고(`grep -rho "TC-market-settlement-check-[0-9]\{3\}" apps/web/test/acceptance \| sort -u` 가 이 25개를 낸다) 관측 결과가 context/TASK-0b.md 의 TC 원문과 같다. |
| V2 | 7, 8, 9, 10, 11 | integration | `e2e/*.spec.ts` 가 26개 TC-ID 를 앞머리로 갖는다. 사전 등록 TC 는 `emulator.ts` 로 비우고 읽는다. 확장 `test` 가 `denied` 를 두고 TC-039 만 배너 수락. `tsc`·eslint 로 컴파일 확인, 실행은 V4 | [integration] TC 001~013·025~033·037·039·041·053 이 `apps/web/e2e/` 에 같은 앞머리로 있다(26개). 사전 등록 TC(031·032·033·039)는 에뮬레이터 REST(`Bearer owner`)로 `preregistrations` 를 비우고 읽는다. TC-039 밖의 integration TC 는 `addInitScript` 로 `msc-consent` 를 `denied` 로 둔다. |
| V3 | 4, 5, 6 | widget | 스텁 위에서 `cd apps/web && npx vitest run test/acceptance --reporter=json --outputFile=/tmp/acc.json` 을 돌려 JSON 의 25개 TC 시험 전부 `failed`, `failureMessages` 가 AssertionError, 수집 오류 0, 통과는 `env:` 시험뿐 | [widget] red-first: `cd apps/web && npx vitest run test/acceptance --reporter=json --outputFile=/tmp/acc.json` 결과에서 위 25개 TC 의 시험이 모두 실패이고 실패 원인이 assertion 이다. 수집 오류(import·컴파일 오류)와 통과한 시험이 0 이다. 테스트 계획에 `baseline: green` TC 가 없으므로 green 예외는 없다. |
| V4 | 7, 8, 9, 10, 11 | integration | 워커는 Playwright·firebase emulators 를 못 돌려 미실행(`tsc --noEmit` 컴파일만). 실행은 오케스트레이터가 V4 명령으로 26개 TC 실패 원인과 로딩 오류 0 을 확인 | [integration] red-first: `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test --reporter=list"` 에서 위 26개 TC 가 모두 실패하고 원인이 기대 요소·문구 없음(assertion)이다. 파일 로딩 오류는 0 이다. |
| V5 | 6 | widget | `analytics-flow.test.tsx`·`analytics-pricing.test.tsx` 에 TC 035·047·048·049·050·051 이 있고 `track` 대역의 이벤트 이름·params 를 단언한다(V1 의 25개 안). TC-034 는 device_manual 이라 쓰지 않는다 | 지표 이벤트를 보는 TC(`observes` 로 EVT 에 잇는 TC) 가운데 자동 TC 035·047·048·049·050·051 이 V1 에 들어 있다. TC-034 는 device_manual 이라 시험을 쓰지 않고 S5 서명으로 판정한다. |
| V6 | 1, 2, 3 | unit | `env-fixtures.test.ts` 의 `env:` 시험: 모든 고정 파일(F-BIG 포함)을 두 번 만들어 바이트 같음, 커밋 `encrypted.xlsx` == 생성기 출력, 복호 왕복. `fixtures/README.md` 존재 | 고정 파일 생성기가 F-MIX·F-36·F-NODIFF·F-CP·F-UNK·`empty.csv`·`report.pdf`·F-BIG 를 결정적으로 만들고(두 번 만들어 바이트가 같다) `fixtures/encrypted.xlsx` 와 `fixtures/README.md` 가 커밋돼 있다. |
| V7 | 1~11 | static | batch 마다와 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(tsc·eslint·CIC-0002 vitest·build). 생성기와 시험 파일이 CIC-0002 에서 빠지고 `eslint .` 오류 0 | [static] `cd apps/web && npx tsc --noEmit && npx eslint .` 가 오류 0 이고 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(CIC-0002)가 0 으로 끝난다. |

## 5. 리스크·트레이드오프

- 리스크: 스텁에서 우연히 통과하는 시험이 생긴다. 대응: A3 의 양의 단언 우선 규약, batch 4~6 마다 JSON 보고서로 `env:` 외 통과 0 확인. batch 5 의 `consent.test.tsx` 는 스텁 `getConsent()` 가 `'granted'` 라 첫 단언이 실패한다.
- 리스크: `vi.resetModules()` 로 React 복제본이 섞인다(TC-052). 대응: batch 5 노트대로 RTL 과 대상 모듈을 같은 시점에 동적 import 한다.
- 리스크: `01.file_pick` 입력란 위치와 `rowOf` 마크업 가정이 구현과 어긋난다. 대응: 헬퍼(`pickFiles`·`rowOf`) 한 곳만 고친다. 어긋남은 명세 보강 요청으로 남긴다.
- 리스크: Agile 암호 구현이 msoffcrypto-tool·Excel 과 어긋난다. 대응: 복호 왕복 env 시험으로 자체 일관성은 막고 호환은 미결 표로 남긴다.
- 리스크: V1 `grep` 이 25개 밖 TC-ID 문자열로 어긋난다. 대응: A4 규약과 batch 6 끝에 `grep -rho ... | sort -u | wc -l` 이 25 인지 확인.
- 리스크: `eslint .` 가 하네스 컴포넌트(`Stage`·`Probe`)에서 훅 규칙 위반을 낸다. 대응: 대문자 함수 컴포넌트 안에서만 훅을 부르고 게이트를 batch 마다 돈다.
- 리스크: 이 worktree 에 `node_modules` 가 없다. 대응: 첫 단계에서 `cd apps/web && npm ci`. 실패하면 blocked 로 보고한다.
- graphify skip 사유: 신규 시험 파일뿐이고 export 된 공용 심볼 수정이 없다(graphify MCP 연결 실패와 qmd 인덱스 0건도 겹친다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V6 일부(고정 파일 행 데이터) 반영 · static `gate_verify.sh --base origin/epic/market-settlement-check` green(tsc·eslint·CIC-0002 vitest·build). V6 의 결정성·왕복 시험은 batch 2·3 에서 닫는다. 기대 분류표는 context 4절 F-MIX·F-NODIFF·F-CP 표와 항목별로 눈 대조했다 | skip: 신규 시험 보조 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 데이터 상수만 있고 판정 로직이 없다 | 테스트: 미작성 — 데이터 상수 파일이라 판정 로직이 없다. 결정성·구조 시험은 batch 2 의 `env:` 시험이 본다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V6 일부 충족 · unit `apps/web/test/acceptance/env-fixtures.test.ts`(`--only` green) · 모든 고정 파일(F-BIG 포함)을 두 번 만들어 바이트 같음. 커밋 `encrypted.xlsx` 일치·복호 왕복은 batch 3. static: 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 판별자: 시계 고정 해제 시험(`freezeZipTimestamps` 를 빼고 돌림). 시험은 계속 통과했다. SheetJS 0.20.3 의 `compression: false` 쓰기가 시계에 흔들리지 않아 고정 함수가 현재 필요 없다. 안전장치로 남기고 시계를 바꿔 만드는 시험은 유지. 원래대로 되돌린 뒤 전체 게이트 green | 테스트: apps/web/test/acceptance/env-fixtures.test.ts ← V6 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (판정이 아니라 생성기 환경 확인이라 결함 종류 대응 없음)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V6 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V6 충족 · unit `apps/web/test/acceptance/env-fixtures.test.ts`(`--only` green, 9개): 두 번 만들어 바이트 같음(encryptedXlsx 포함), 커밋 `encrypted.xlsx` == 생성기 출력, 복호 왕복·틀린 비밀번호 예외, CFB 스트림 두 개. `fixtures/README.md`·`fixtures/encrypted.xlsx` 커밋 대기. static: 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. 미확인: msoffcrypto-tool·Excel 호환(미결 표) | skip: 신규 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 판별자: `SPIN_COUNT` 100000 -> 99999 로 임시 변경. 「커밋된 encrypted.xlsx 는 생성기 출력과 바이트가 같다」 시험만 red(`expected 1 to be +0`), 나머지 8개는 통과. 원래대로 되돌린 뒤 green | 테스트: apps/web/test/acceptance/env-fixtures.test.ts ← V6 — 케이스 9개(batch 2 의 5개 + 이 batch 4개) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (생성기 환경 확인이라 결함 종류 대응 없음)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V6 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 일부 충족(이 batch 몫 TC 015~024·042~046·055 의 16개, `grep` 로 이름 앞머리 16개 확인. 나머지 9개는 batch 5·6) · widget `apps/web/test/acceptance/{classify,signatures}.test.ts`. V3 일부 충족: `gate_verify.sh --base origin/epic/market-settlement-check --only apps/web/test/acceptance/classify.test.ts --only apps/web/test/acceptance/signatures.test.ts` 가 `GATE_PARTIAL_RESULT=red`, 16개 모두 실패·통과 0·수집 오류 0(파일 로딩 성공). 래퍼 출력 꼬리에 보인 실패는 TC-055, TC-023, TC-024 로 모두 `AssertionError`(나머지 13개는 첫 실패 단언이 스텁의 빈 반환값 비교라 같은 종류로 읽었다. JSON 으로 다시 세는 일은 오케스트레이터 몫). V7 static: 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 이 batch 는 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 스텁 위 16개 실패이고, 구현 뒤 green 확인은 구현 task 몫 | 테스트: apps/web/test/acceptance/classify.test.ts ← V1·V3 — 케이스 10개 / 경계값 4·단위 변환 0·판정 순서 3·null 빈값 3·화면 동작 0<br>테스트: apps/web/test/acceptance/signatures.test.ts ← V1·V3 — 케이스 6개 / 경계값 2·단위 변환 2·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 16개 대조, TC 원문 제목이라 `가른다` 3건(023·044·055)은 원문 그대로 둠, 나머지 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응(TC 하나가 시나리오 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 일부 충족(이 batch 몫 TC 014·052, 시험 4개 모두 이름 앞머리 `TC-market-settlement-check-NNN`) · widget `apps/web/test/acceptance/{progress,consent}.test.tsx`. V3 일부 충족: `gate_verify.sh --base origin/epic/market-settlement-check --only apps/web/test/acceptance/progress.test.tsx` 와 `--only .../consent.test.tsx` 가 각각 `GATE_PARTIAL_RESULT=red`. 출력 본문에서 TC-014 는 `AssertionError: expected [] to have a length of 2 but got +0`, TC-052 세 시험은 모두 `expect(getConsent()).toBe('unset')` 의 `AssertionError`(received `granted`). 통과 0·수집 오류 0·skip 0. V7 static: 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 이 batch 는 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 스텁 위 4개 실패이고, 구현 뒤 green 확인은 구현 task 몫 | 테스트: apps/web/test/acceptance/progress.test.tsx ← V1·V3 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (999ms 와 1000ms 경계)<br>테스트: apps/web/test/acceptance/consent.test.tsx ← V1·V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 1 (동의 전후 순서, 빈 측정 ID, 거절 뒤 배너)<br>테스트: apps/web/test/acceptance/harness.tsx — 시험 아님(하네스). 대역 협력자: 파일 읽기·대조 대역 1(client)·라우터 1(next/navigation)이라 2개, TC-052 는 대역 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(TC-052 는 거절·수락·빈 ID 로 결과가 달라 셋으로 나눔)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족(widget 25개 TC 모두 `apps/web/test/acceptance/` 에 이름 앞머리로 있다. `grep -o` 로 서로 다른 TC-ID 25개 확인) · V5 충족(widget `analytics-flow.test.tsx` 에 035·047·048·049, `analytics-pricing.test.tsx` 에 036·050·051. 각 시험이 track 대역의 이벤트 이름·params 를 단언). V3 일부 충족: `--only apps/web/test/acceptance/analytics-flow.test.tsx`(6개) 와 `--only .../analytics-pricing.test.tsx`(3개) 가 각각 `GATE_PARTIAL_RESULT=red`, 9개 모두 실패·통과 0·수집 오류 0. 래퍼 꼬리에서 AssertionError 로 확인한 것: 048·049(`expected [] to have a length of 2 but got +0`), 050(`pricing_view` 호출 0건), 051(`03.email_input 요소: expected null not to be null`), 047(`expected [] to have a length of 4`, 047 만 `it.only` 로 따로 돌려 확인). 035 세 개와 036 은 꼬리에 안 보였다. 035 가·나와 036 은 048·049 와 같은 `reachResult` 앞머리(`expect(files).toHaveLength(2)`)에서, 035 다는 `toEqual` 에서 실패하는 경로라 같은 종류로 읽었다. JSON 으로 다시 세는 일은 오케스트레이터 몫. V7 static: 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 이 batch 는 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 스텁 위 9개 실패이고, 구현 뒤 green 확인은 구현 task 몫 | 테스트: apps/web/test/acceptance/analytics-flow.test.tsx ← V1·V3·V5 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 2 (경계값은 TC-035 구간 경계, 판정 순서는 048 한 번만과 049 처음 보일 때, null 빈값은 047 의 빈 파일 행 구간, 화면 동작은 035 두 개)<br>테스트: apps/web/test/acceptance/analytics-pricing.test.tsx ← V1·V3·V5 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (051 저장 성공 때만, 036 은 비식별 값 확인이라 화면 동작, 050 은 렌더마다 한 번)<br>모킹: 대역은 track ← V5, submitPreregistration ← V5, 파일 읽기·대조 대역(client) ← V1, next/navigation 라우터 ← V1 의 넷이다. 화면 시험은 판정을 뽑을 수 없고 협력자마다 떼어낼 분기가 없다. 상한 3 을 넘지만 analytics-flow 는 셋(track·client·router), analytics-pricing 은 넷이다. 인수 시험 하네스 규약(context 4절)이 이 대역 구성을 정해서 따랐고, 상한 예외 판정은 오케스트레이터에 넘긴다<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응(TC-035 는 F-NODIFF·F-CP·경계 값 셋으로 결과가 달라 셋으로 나눔)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 일부 반영(이 batch 몫 TC 001·002·003·004·005·012·013 의 7개, 이름 앞머리 `TC-market-settlement-check-NNN`, `apps/web/e2e/upload-intake.spec.ts`). gate: integration 배정이나 워커가 Playwright·에뮬레이터를 못 돌려 미실행 — 만족 여부 `not-yet`(실행은 오케스트레이터). 확인한 것: static `gate_verify.sh --base origin/epic/market-settlement-check` `GATE_VERIFY_RESULT=green checks=5`(tsc 가 e2e 를 컴파일, eslint 0, CIC-0002 vitest 가 e2e 를 집지 않음, build). V4 미확인: 스텁 위 red 사유를 실행으로 보지 못했다. 설계상 모든 시험의 첫 단언이 web-first 단언이고(001 은 `body` 에 빈 화면 제목, 002·003·004·005·012·013 은 `pickFiles` 안의 `01.drop_zone` 보임), 동작(drop·setInputFiles·click) 앞에 대상 `expect` 가 있어 스텁(빈 `<main />`)에서는 단언 실패로 멈춘다. V7 일부 충족 | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 오케스트레이터의 V4 실행(스텁 위 7개 단언 실패)이다 | 테스트: apps/web/e2e/upload-intake.spec.ts ← V2·V4 — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4 (경계값은 003 의 주문 1개·정산 5개 한도와 012 의 20MB+1 바이트, null 빈값은 013 의 데이터 행 0건)<br>테스트: apps/web/e2e/helpers.ts — 시험 아님(헬퍼). 대체 협력자 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(TC 하나가 시나리오 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 일부 반영(이 batch 몫 TC 006·007·008·009·010·011 의 6개, 이름 앞머리 `TC-market-settlement-check-NNN`, `apps/web/e2e/upload-start.spec.ts`. batch 7 의 7개와 합쳐 13개). gate: integration 배정이나 워커가 Playwright·에뮬레이터를 못 돌려 미실행 — 만족 여부 `not-yet`(실행은 오케스트레이터). 확인한 것: static `gate_verify.sh --base origin/epic/market-settlement-check` `GATE_VERIFY_RESULT=green checks=5`. V4 미확인: 스텁 위 red 사유를 실행으로 보지 못했다. 설계상 6개 모두 첫 단언이 `pickFiles` 안의 `01.drop_zone` 보임이고, click·selectOption 앞에 대상 `expect` 가 있어 스텁에서는 단언 실패로 멈춘다. 가정: 열 선택은 네이티브 `<select>` 이고 옵션 글이 파일 머리 행 이름이다(명세에 요소 종류가 없다). V7 일부 충족 | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 오케스트레이터의 V4 실행(스텁 위 6개 단언 실패)이다 | 테스트: apps/web/e2e/upload-start.spec.ts ← V2·V4 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 3 (경계값은 008 의 31일과 36일, 판정 순서는 007 의 마켓 섞임 막음이 대조보다 먼저인 것, null 빈값은 011 의 필수 항목을 없음으로 둔 경우, 화면 동작은 006·009·010)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(TC 하나가 시나리오 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 일부 반영(이 batch 몫 TC 025·026·027·028·029·053 의 6개, 이름 앞머리 `TC-market-settlement-check-NNN`, `apps/web/e2e/result.spec.ts`. batch 7·8 의 13개와 합쳐 19개). gate: integration 배정이나 워커가 Playwright·에뮬레이터를 못 돌려 미실행 — 만족 여부 `not-yet`(실행은 오케스트레이터). 확인한 것: static `gate_verify.sh --base origin/epic/market-settlement-check` `GATE_VERIFY_RESULT=green checks=5`(tsc 가 e2e 를 컴파일, eslint 0). V4 미확인: 스텁 위 red 사유를 실행으로 보지 못했다. 설계상 6개 모두 첫 동작이 `reachResult` 이고 그 안에서 `pickFiles` 의 `01.drop_zone` 보임 단언이 먼저라 스텁(빈 `<main />`)에서는 단언 실패로 멈춘다. 클릭·다운로드 대기(`waitForEvent('download')`)는 대상 요소 단언 뒤에만 둠. V7 일부 충족 | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 오케스트레이터의 V4 실행(스텁 위 6개 단언 실패)이다 | 테스트: apps/web/e2e/result.spec.ts ← V2·V4 — 케이스 6개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 4 (단위 변환은 028 의 CSV 바이트·BOM·금액 문자열, null 빈값은 026 의 차이 0건과 025 의 빈 분류 문구, 화면 동작은 025·027·029·053)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(TC 하나가 시나리오 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 일부 반영(이 batch 몫 TC 030·031·032·033, 시험 5개: 032 는 (가) 이메일 꼴 오류와 (나) 동의 누락의 결과가 달라 둘로 나눔. 이름 앞머리 `TC-market-settlement-check-NNN`, `apps/web/e2e/pricing.spec.ts`·`emulator.ts`. 앞 batch 의 19개와 합쳐 TC 23개). 사전 등록 TC 는 `emulator.ts` 의 `clearPreregistrations`(DELETE)·`readPreregistrations`(GET, `Bearer owner`)로 비우고 읽는다. gate: integration 배정이나 워커가 Playwright·에뮬레이터를 못 돌려 미실행 — 만족 여부 `not-yet`(실행은 오케스트레이터). 확인한 것: static `gate_verify.sh --base origin/epic/market-settlement-check` `GATE_VERIFY_RESULT=green checks=5`. V4 미확인: 스텁 위 red 사유를 실행으로 보지 못했다. 설계상 030 은 `03.price` 문구 단언이 첫 단언이고 031·032·033 은 `openPricing` 의 `03.price` 보임 단언이 에뮬레이터 호출보다 앞이라 스텁에서는 단언 실패로 멈춘다. 에뮬레이터 호출은 모두 시험 본문 안이라 수집을 깨지 않는다. V7 일부 충족 | skip: 신규 시험 파일뿐이고 기존 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 오케스트레이터의 V4 실행(스텁 위 5개 단언 실패)이다 | 테스트: apps/web/e2e/pricing.spec.ts ← V2·V4 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 3 (null 빈값은 032 의 이메일 빈칸·꼴과 동의 누락, 화면 동작은 030·031·033)<br>테스트: apps/web/e2e/emulator.ts — 시험 아님(헬퍼). 대체 협력자 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(TC-032 는 전제·동작이 같아도 결과가 달라 둘로 나눔)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 충족 반영(이 batch 몫 TC 037·039·041, 시험 4개: 041 은 뷰포트 1280×800·375×812 한 시험씩. 이름 앞머리 `TC-market-settlement-check-NNN`, `apps/web/e2e/{offline,privacy,layout}.spec.ts`. e2e 전체 서로 다른 TC-ID 26개를 `grep -o` 로 확인). 039 만 기본 `test` 로 배너 `[data-sdlc-consent=accept]` 를 누르고(누르기 전 보임 단언), 나머지는 확장 test·`newDeniedContext` 의 `denied` 초기화. 039 는 에뮬레이터를 비우고 읽는다. gate: integration 배정이나 워커가 Playwright·에뮬레이터를 못 돌려 미실행 — 만족 여부 `not-yet`(실행은 오케스트레이터). 확인한 것: static `gate_verify.sh --base origin/epic/market-settlement-check` 마지막 실행 `GATE_VERIFY_RESULT=green checks=5 sha=8813202 tree=294f8fab1b77d3fdde8edff1b7824697688211cf tests=unset`(tsc 가 e2e 를 컴파일, eslint 0, CIC-0002 vitest 가 e2e·acceptance 를 집지 않음, build) = V7 충족. V4 미확인: 스텁 위 red 사유를 실행으로 보지 못했다. 설계상 037 은 온라인 `reachResult` 의 `01.drop_zone` 보임, 039 는 배너 수락 버튼 보임, 041 은 `01.drop_zone` 보임이 첫 단언이다. 「없음」·「0건」·「넘치지 않음」 단언(pageerror 0, 가로 넘침, 금지 문자열 없음)은 모두 그 앞에 같은 시험 안의 양의 단언(결과 표·완료 문구·표지 요소)이 있어 스텁에서 우연히 통과하지 않는다. `helpers.ts` 에는 `uploadAndReconcile`(페이지를 새로 열지 않는 접수·대조 흐름)과 `downloadCsv` 두 함수만 더했다(기존 동작 불변) | skip: 신규 시험 파일뿐이고 `helpers.ts` 는 export 를 더하기만 했다(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험이라 되돌릴 구현이 없다. 판별자는 오케스트레이터의 V4 실행(스텁 위 4개 단언 실패)이다 | 테스트: apps/web/e2e/offline.spec.ts ← V2·V4 — 케이스 1개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0 (단위 변환은 오프라인과 온라인 CSV 바이트 비교)<br>테스트: apps/web/e2e/privacy.spec.ts ← V2·V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (요청에 값이 실리는지 가르는 판정은 화면 흐름 끝의 관측)<br>테스트: apps/web/e2e/layout.spec.ts ← V2·V4 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (경계값은 폭 1280 과 375 에서 `scrollWidth <= innerWidth`)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(TC-041 은 전제가 폭이라 다른 두 폭이 결과를 달리해 둘로 나눔)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 리뷰 finding 5건 수정(V 항목 추가 없음). (1) TC-046 CSV 줄 분해를 `split(',')` 에서 따옴표를 푸는 `parseCsvLine`(`test/acceptance/helpers.ts`)으로 교체. (2) TC-039 에서 에뮬레이터 비우기·문서 건수 읽기 단언을 뺐다(원문 밖). 저장 성공은 `03.done_message` 보임으로 확인하고 에뮬레이터를 쓰는 시험은 `pricing.spec.ts` 한 파일만 남았다. (3) `pickFiles` 가 파일 입력을 페이지 범위로 찾되 `01.drop_zone` 보임 단언은 먼저 둔다. (4) `reachResult`·`uploadAndReconcile`·TC-041 의 결과 화면 도착 기준을 `02.result_table` 보임에서 주소 `/result` 와 `02.diff_count` 보임으로 바꿨다(표가 필요한 TC 025·027·037·039·053 은 시험 안에서 이미 행 수·행 보임을 단언하고 TC-008 은 원문대로 `02.result_table` 단언이 따로 있어 추가 없음). (5) TC-014 는 시작 버튼 클릭 뒤 `settle()` 로 마이크로태스크를 한 번 비우고 999ms·1ms 를 보낸다. 게이트: `--only .../signatures.test.ts --only .../progress.test.tsx` 가 `GATE_PARTIAL_RESULT=red`(7개 실패, 래퍼 꼬리의 실패는 TC-055 `AssertionError`, 나머지는 첫 단언이 스텁 빈 반환값 비교라 같은 종류로 읽음). 전체: `GATE_VERIFY_RESULT=green checks=5`. integration(e2e) 실행은 오케스트레이터 몫이라 `not-yet` | skip: 신규 시험 파일의 시험 보조 코드뿐이고 제품 export 변경 없음(graphify MCP 연결 실패). `helpers.ts` 는 export 를 더하기만 했다 | 해당 없음: 스텁 위 red-first 시험의 수정이라 되돌릴 구현이 없다. 판별자는 스텁 위 widget 7개 실패다 | 테스트: apps/web/test/acceptance/signatures.test.ts ← V1·V3 — 케이스 변동 없음(TC-046 의 CSV 분해만 교체) / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트: apps/web/test/acceptance/progress.test.tsx ← V1·V3 — 케이스 변동 없음 / 경계값 1(999ms 와 1000ms)<br>테스트: apps/web/e2e/{privacy,layout}.spec.ts·helpers.ts — 단언 위치만 바꿈, 새 시나리오 없음<br>테스트 이름: 바꾼 제목 0개<br>케이스 판단: 시나리오 추가 0개<br>주석 문체: 직역·의인화·자리 0건 |
| red-first 막힘 수정 (2026-11-10) | 검증이 `red_first_missing` 으로 막은 원인 둘을 고쳤다(V 항목 추가 없음). (1) 인수 시험을 뺀 vitest 실행(검증기 명령 `vitest run --exclude '**/acceptance/**' --exclude '**/node_modules/**' --exclude '.worktrees/**'`)이 0건이었다. 같은 명령을 돌려 `numTotalTests":0` 을 확인했다. 판정기 `red_first_check.exclude_green` 은 1건 이상 돌고 모두 통과해야 green 이다. acceptance 밖이면서 QA 소유인 자리가 `apps/*/e2e/**` 뿐이라 `e2e/env/fixtures.test.ts`(`env:` 시험 1개)를 두고 `vitest.config.ts` 의 제외를 `e2e/**` 에서 `e2e/**/*.spec.ts` 로 좁혔다. `playwright.config.ts` 는 `testMatch: '**/*.spec.ts'` 로 그 파일을 집지 않는다. 고친 뒤 같은 명령이 `numTotalTests":1`·`numPassedTests":1`. CIC-0002 명령은 `--exclude 'e2e/**'` 라 계속 이 파일을 뺀다. (2) 검증기는 `ultra.config.json` 에 `tc_runners` 가 없어 실행기를 추론하고 playwright 를 기본 인수 디렉토리 `e2e/acceptance` 로 돌린다(`task_checks.PLAYWRIGHT_ACCEPTANCE_DIRS`). 시험이 `e2e/` 바로 아래 있어 「No tests found」 가 로딩 오류가 되고 integration 26개 TC 가 모두 막혔다. integration 시험 7개 파일과 `helpers.ts`·`emulator.ts` 를 `e2e/acceptance/` 로 옮기고 import 경로만 한 단계 깊게 바꿨다(`git diff -M --stat` 에서 내용 변경은 경로 줄뿐). TC-ID 26개와 시험 본문은 그대로다. (3) `emulator.ts` 가 에뮬레이터에 못 닿으면 `fetch` 예외를 던져 검증기가 exception 으로 셀 수 있었다. 접속 실패·실패 응답을 `expect(response?.ok, …).toBe(true)` 단언 실패로 바꿨다. widget 확인: `npx vitest run test/acceptance --reporter=json` 결과 TC 25개 시험 29개 모두 `AssertionError` 실패, 통과 9개는 모두 `env:`, 수집 오류 0. 게이트: `GATE_VERIFY_RESULT=green checks=5`. 미확인: playwright 실행은 워커 권한 밖이라 V4 는 여전히 오케스트레이터 몫이다 | skip: 시험 파일 이동과 시험 설정 변경뿐이고 제품 export 변경 없음(graphify MCP 연결 실패) | 해당 없음: 스텁 위 red-first 시험의 배치 수정이라 되돌릴 구현이 없다. 판별자는 고치기 전 exclude 실행 0건과 고친 뒤 1건 통과다 | 테스트: apps/web/e2e/env/fixtures.test.ts ← V6 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (integration 이 올리는 고정 파일 11종이 비지 않고 두 번 만들어 바이트가 같다)<br>테스트: apps/web/e2e/acceptance/*.spec.ts — 위치만 옮김, 시나리오 변동 없음<br>테스트 이름: 새 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: a7ccdf3
- 스텁 시그니처에서 본 주의점(상류 확인 후보):
  - 스텁은 예외를 던지는 것이 없고, 시험이 쓰는 심볼(함수·상수·세션 훅·`ConsentBanner`)은 모두 export 돼 있어 컴파일이 안 되는 TC 는 없다. `readTable` 은 `ArrayBuffer`, `decodeCsvBytes` 는 `Uint8Array` 를 받는다.
  - 스텁이 이미 맞는 값을 내는 곳: `EMAIL_PATTERN`·`CSV_HEADERS`·`MAX_FILE_BYTES`(20971520)·`CATEGORY_LABELS`, `diffBucket(0)`·`rowsBucket(99)`, `validatePreregistration('seller@example.com', true)` 의 `{}`. 이 값만 보는 `it` 은 스텁에서 통과한다(A3).
  - TC-043 원문은 `decodeCsvBytes` 가 `headers` 를 낸다고 읽히지만 시그니처는 문자열을 돌려준다. 이 문서는 문자열이 머리 행을 담는지로 읽는다.
  - TC-044 `startHint` 의 `missing_fields.fields` 가 항목 이름(「정산일」)인지 필드 키(`settleDate`)인지 명세에 없다. `reason` 만 단언한다.
  - TC-047 원문의 `...`(unknown 줄 행 구간 키, `empty.csv` 의 `file_kind`·`market`)는 단언하지 않는다.
  - `01.file_pick` 이 입력란의 라벨이라 입력 요소 위치가 명세에 없다(위 판정 요약 4).
