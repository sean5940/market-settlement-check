# TASK-0b 작업 맥락(테스트 계획 사본)

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 승인된 테스트 계획 `epics/market-settlement-check/test-plan.md`(승인 blob `2534529ae359bb2eb4eb77c6ae831e26a7c5a835`)의 1·2·3·3a·4절 원문이다. 구현 task 도 TC 원문을 이 파일에서 읽는다. 원문과 다르게 쓰지 않는다. 시험 글을 바꿔야 하면 S3 테스트 계획을 고칠 상류 결함으로 남긴다.

머리말 원문:

- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. vitest 는 `it('TC-market-settlement-check-015 정산 여러 줄을 한 주문으로 합친다', ...)`, Playwright 는 `test('TC-market-settlement-check-001 ...', ...)` 다.
- oracle 이 device_manual 인 TC 는 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 모두 배포 전에 로컬 운영 빌드로 볼 수 있어 `phase: post_deploy` 를 달지 않았다.
- 새 앱이라 지금 동작을 보존하는 TC 가 없고 `baseline: green` 을 단 TC 도 없다. 모든 자동 TC 는 작성 task 직후 red 다.

## 1. 범위와 전략

승인된 AC 41개와 NFR 4개를 모두 TC 로 덮는다. AC-market-settlement-check-NNN 은 같은 번호 TC-market-settlement-check-NNN 이 1차로 덮고, 3a절의 042 이후 TC 가 시그니처 단위 확인·지표 이벤트·실제 파일 확인을 더한다.

oracle 뜻(이 웹 앱에서):

| oracle | 도구와 자리 | 무엇을 본다 |
|---|---|---|
| widget | vitest(jsdom), `apps/web/test/acceptance/**` | ADR-0001·ADR-0002 6절 공개 함수의 반환값, 또는 페이지 컴포넌트를 렌더해 `data-ux-key` 요소와 호출 기록을 본다 |
| integration | Playwright(chromium), `apps/web/e2e/**` | 정적 빌드 `out/` 을 띄우고 실제 파일을 올려 화면 흐름을 끝까지 돈다. 사전 등록은 Firestore 에뮬레이터로 본다 |
| device_manual | 사람(로컬 운영 빌드·기준 PC·실제 셀러 파일) | 자동으로 볼 수 없는 GA4 디버그 보기, Lighthouse, 기준 PC 시간, 실제 판매자센터·WING 파일 |

나눈 이유:

- 분류 규칙(AC-015~024)은 ADR-0002 2.6 이 순수 함수 `reconcile()` 로 정해 날짜·금액만 바꾼 widget 으로 경계를 정확히 본다. 화면에 보이는 숫자와 거르기는 integration 이 같은 고정 파일로 다시 본다.
- 처리 중 표시(AC-014)와 지표 이벤트 시점(AC-034~036)은 실제 기기 속도와 GA4 측정 ID 에 따라 흔들려 widget 하네스(아래 4절)로 시간과 호출을 고정해 본다. GA4 에 실제로 들어가는지는 device_manual TC-034 가 본다.
- 화면 요소는 모두 `data-ux-key` 선택자로 찾는다(ADR-0001 2.1). 반복 요소(`file_remove`·`file_error`·`row_open`)는 같은 Key 로 모두 찾은 뒤 파일 이름이나 묶음 키가 든 부모 행으로 고른다. 결과 표 정렬 순서에는 기대지 않는다(UX-market-settlement-check-02 N절).
- 보이는 문구는 화면 명세 3절 문구를 그대로 비교한다. 금액 표시는 천 단위 쉼표와 「원」 을 포함한 문자열로 비교한다.
- 통합 TC 는 시작할 때 `addInitScript` 로 localStorage `msc-consent` 를 `denied` 로 둬 동의 배너가 아래 바를 가리지 않게 한다. TC-039 만 배너의 `[data-sdlc-consent=accept]` 를 눌러 동의한 상태로 돈다.

## 2. 테스트 케이스

고정 파일 이름(F-MIX 등)과 기대 분류는 4절 표에 있다. 요소 이름 `01.xxx` 는 `ux.market_settlement_check.01.xxx` 의 줄임이다.

### TC-market-settlement-check-001 주문 XLSX 와 정산 CSV 를 끌어다 놓으면 목록에 두 파일이 인식 결과와 함께 보인다
verifies: AC-market-settlement-check-001; oracle: integration

- 전제: `/` 를 처음 연다. 빈 화면 제목 「주문 파일과 정산 파일을 올려 주세요」 가 보인다(S6 스모크 문구와 같다).
- 동작: F-MIX 주문 파일 `fmix-order.xlsx` 와 정산 파일 `fmix-settle.csv` 를 `ux.market_settlement_check.01.drop_zone` 에 drop 이벤트(DataTransfer 에 File 둘)로 놓는다.
- 관측 결과: `01.file_list` 안에 두 파일 이름이 있고 주문 파일 줄에 「스마트스토어」·「주문」, 정산 파일 줄에 「스마트스토어」·「정산」 이름표가 있다. `01.file_error` 는 없다.

### TC-market-settlement-check-002 PDF 파일은 목록에 넣지 않고 확장자 거절 문구를 보인다
verifies: AC-market-settlement-check-002; oracle: integration

- 전제: `/` 빈 화면.
- 동작: `01.file_pick` 의 파일 입력으로 `report.pdf`(내용 아무 바이트)를 고른다.
- 관측 결과: `01.drop_error` 에 「XLSX 나 CSV 파일만 올릴 수 있습니다. 엑셀에서 XLSX 로 저장해 다시 올려 주세요.」 와 「받지 않은 파일: report.pdf」 가 보이고 `01.file_list` 에 `report.pdf` 가 없다.

### TC-market-settlement-check-003 주문 파일 둘째와 정산 파일 여섯째를 받지 않는다
verifies: AC-market-settlement-check-003; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx` 를 올렸다.
- 동작: 같은 내용의 `fmix-order-2.xlsx` 를 올린다. 이어 F-MIX 정산 파일 사본 `settle-1.csv`~`settle-5.csv` 를 올리고 `settle-6.csv` 를 올린다.
- 관측 결과: 둘째 주문 파일 뒤 `01.drop_error` 에 「주문 파일은 하나만 올릴 수 있습니다.」 가 들고 목록의 주문 파일은 `fmix-order.xlsx` 하나다. 여섯째 정산 파일 뒤 `01.drop_error` 에 「정산 파일은 5개까지 올릴 수 있습니다.」 가 들고 목록의 정산 파일은 다섯이며 `settle-6.csv` 는 없다.

### TC-market-settlement-check-004 한 종류만 있으면 대조 시작이 눌리지 않고 빠진 종류를 말한다
verifies: AC-market-settlement-check-004; oracle: integration

- 전제: `/` 빈 화면.
- 동작: `fmix-order.xlsx` 만 올린다. 다음에 그 파일을 `01.file_remove` 로 빼고 `fmix-settle.csv` 만 올린다.
- 관측 결과: 주문만 있을 때 `01.start_button` 이 disabled 이고 `01.start_hint` 가 「정산 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.」 다. 정산만 있을 때 버튼이 disabled 이고 안내가 「주문 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.」 다.

### TC-market-settlement-check-005 네 표본 형식을 마켓과 종류로 알아본다
verifies: AC-market-settlement-check-005; oracle: integration

- 전제: 표본 파일은 ADR-0002 2.1 서명 열과 2.2 별칭으로 만든 F-MIX(스마트스토어)와 F-CP(쿠팡)의 주문·정산 파일이다.
- 동작: 새 페이지에서 F-MIX 두 파일을 올린다. 다른 새 페이지에서 F-CP 두 파일을 올린다.
- 관측 결과: 각 파일 줄에 차례로 「스마트스토어」·「주문」, 「스마트스토어」·「정산」, 「쿠팡」·「주문」, 「쿠팡」·「정산」 이름표가 있고 `01.format_unknown` 은 어느 줄에도 없다.

### TC-market-settlement-check-006 모르는 형식은 마켓과 종류를 고른 뒤 열 확인으로 넘어간다
verifies: AC-market-settlement-check-006; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx` 를 올렸다.
- 동작: F-UNK `unknown.csv` 를 올리고 그 줄의 `01.pick_smartstore` 와 `01.pick_settlement` 를 누른다.
- 관측 결과: 고르기 전 그 줄에 `01.format_unknown` 문구 「형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요.」 와 고르기 버튼 넷이 있고 `01.col_map` 은 없다. 고른 뒤 두 버튼이 `aria-pressed="true"` 이고 `01.col_map` 이 나타나며 `01.tab_settlement` 를 누르면 정산 항목 줄들이 보인다.

### TC-market-settlement-check-007 마켓이 섞이면 대조를 막고 다른 마켓 파일 이름을 보인다
verifies: AC-market-settlement-check-007; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx`(스마트스토어)와 `fcp-settle.csv`(쿠팡)를 올렸다.
- 동작: `01.start_button` 을 누른다.
- 관측 결과: 주소가 `/` 에 머물고 `01.block_notice`(role=alert)가 나타나 포커스를 받는다. `01.block_reason` 에 「한 번에 마켓 하나만 대조합니다. 다른 마켓 파일을 빼고 다시 눌러 주세요.」 와 「다른 마켓 파일: fcp-settle.csv」 가 있다.

### TC-market-settlement-check-008 정산일 36일은 막고 31일은 대조한다
verifies: AC-market-settlement-check-008; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx` 와 F-36 `f36-settle.csv`(정산일 2026-10-01~2026-11-05)를 올려 열 연결이 끝났다.
- 동작: `01.start_button` 을 누른다. 다음에 `f36-settle.csv` 를 빼고 `fmix-settle.csv`(2026-10-01~2026-10-31)를 올려 다시 누른다.
- 관측 결과: 첫 번째는 주소가 `/` 이고 `01.block_reason` 에 「정산일이 31일을 넘습니다. 정산 기간을 31일 안으로 줄여 다시 내려받아 주세요.」 가 있다. 두 번째는 주소가 `/result` 로 바뀌고 `02.result_table` 이 보인다.

### TC-market-settlement-check-009 열 확인에 필수 항목마다 연결 열과 앞 3행 값이 보인다
verifies: AC-market-settlement-check-009; oracle: integration

- 전제: `/` 에 F-MIX 두 파일을 올렸다.
- 동작: `01.tab_order` 를 보고 `01.tab_settlement` 를 눌러 본다.
- 관측 결과: 주문 탭의 `01.map_order_no`·`map_order_item_no`·`map_order_amount`·`map_order_confirm_date` 가 각각 「주문번호」·「상품주문번호」·「정산예정금액」·「구매확정일」 열을 고른 상태이고 그 줄의 미리보기가 F-MIX 주문 파일 앞 3행 값이다(주문번호 7300000001·7300000002·7300000003). 정산 탭의 `map_settle_order_no`·`map_settle_item_no`·`map_settle_amount`·`map_settle_date` 가 「주문번호」·「상품주문번호」·「정산금액」·「정산완료일」 이고 미리보기가 정산 파일 앞 3행 값이다.

### TC-market-settlement-check-010 비교 금액 열을 바꾸면 미리보기와 기대 금액이 바뀐 열의 값이다
verifies: AC-market-settlement-check-010; oracle: integration

- 전제: `/` 에 F-MIX 두 파일을 올렸다.
- 동작: `01.map_order_amount` 를 「최종상품별총주문금액」 으로 바꾸고 「대조 시작」 을 누른다.
- 관측 결과: 그 줄 미리보기가 33000·18000·44000(쉼표는 무시하고 숫자로 비교)으로 바뀐다. 결과 화면에서 묶음 키 `7300000001|9100000000000001` 행의 기대 금액 칸이 「33,000원」 이다.

### TC-market-settlement-check-011 필수 항목을 없음으로 두면 대조 시작이 막히고 항목 이름이 보인다
verifies: AC-market-settlement-check-011; oracle: integration

- 전제: `/` 에 F-MIX 두 파일을 올렸다.
- 동작: `01.tab_settlement` 를 누르고 `01.map_settle_date` 를 「없음」 으로 둔다.
- 관측 결과: `01.start_button` 이 disabled 이고 `01.start_hint` 가 「필수 항목을 연결해 주세요: 정산일」 이다. 다시 「정산완료일」 로 고르면 버튼이 눌린다.

### TC-market-settlement-check-012 암호 파일과 20MB 초과 파일만 거절하고 먼저 올린 파일은 남긴다
verifies: AC-market-settlement-check-012; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx` 를 올렸다.
- 동작: 고정 파일 `encrypted.xlsx`(암호 test) 를 올린다. 이어 20×1024×1024+1 바이트 `big.csv` 를 버퍼로 올린다.
- 관측 결과: `encrypted.xlsx` 줄의 `01.file_error` 가 「암호가 걸린 파일이라 읽지 못했습니다. 암호를 풀고 다시 저장해 올려 주세요.」, `big.csv` 줄의 `01.file_error` 가 「20MB 를 넘는 파일은 올릴 수 없습니다. 기간을 나눠 내려받아 올려 주세요.」 다. `fmix-order.xlsx` 줄은 「스마트스토어」·「주문」 이름표로 목록에 남는다. 정산 파일이 없으므로 `01.start_hint` 는 정산 파일을 올리라고 말한다(두 실패 파일은 대조 대상이 아니다).

### TC-market-settlement-check-013 데이터 행이 0건인 CSV 를 알리고 대조 대상에서 뺀다
verifies: AC-market-settlement-check-013; oracle: integration

- 전제: `/` 에 `fmix-order.xlsx` 를 올렸다.
- 동작: 스마트스토어 정산 머리 행만 있는 `empty.csv` 를 올린다.
- 관측 결과: `empty.csv` 줄의 `01.file_error` 가 「데이터 행이 없습니다. 기간을 다시 골라 내려받아 주세요.」 이고 `01.start_button` 은 disabled, `01.start_hint` 는 정산 파일을 올리라고 말한다.

### TC-market-settlement-check-014 대조가 1초를 넘으면 단계 이름과 진행률을 보이고 끝나면 결과로 간다
verifies: AC-market-settlement-check-014; oracle: widget

- 전제: 4절 widget 하네스. `reconcileInWorker` 대역은 부르자마자 `onProgress({ step: 'match', done: 4000, total: 10000, percent: 40 })` 를 부르고 테스트가 풀 때까지 끝나지 않는다. fake timer 를 쓴다. F-MIX 두 파일을 하네스로 올렸다.
- 동작: `01.start_button` 을 누르고 시계를 999ms, 이어 1ms 더 보낸 뒤 대역 Promise 를 F-MIX 결과로 푼다.
- 관측 결과: 999ms 에는 `01.progress` 가 없다. 1000ms 에 `01.progress` 가 있고 `01.progress_step` 이 「주문 건별로 맞추는 중」, `01.progress_bar` 가 role=progressbar 이고 `aria-valuenow="40"` 이다. 푼 뒤 라우터 대역의 `replace('/result')` 가 한 번 불린다.

### TC-market-settlement-check-015 정산 줄 셋을 한 주문 한 행으로 합친다
verifies: AC-market-settlement-check-015; oracle: widget

- 전제: 스마트스토어 `ReconcileInput`. 주문 1건(기대 30,000원, 구매확정 2026-09-28), 같은 묶음 키 정산 줄 3개(10,000원씩, 정산일 2026-10-01)와 다른 주문 없는 줄 없음.
- 동작: `reconcile(input)`.
- 관측 결과: 그 묶음 키 결과 행이 정확히 하나이고 `category` 가 `matched`, `settlementLineCount` 가 3, `settledSum` 이 30000, `diff` 가 0 이다.

### TC-market-settlement-check-016 정산 예정일이 기준일 뒤인 정산 줄 없는 주문은 정산 대기이고 차이가 아니다
verifies: AC-market-settlement-check-016; oracle: widget

- 전제: 스마트스토어. 대조 기간 2026-10-01~2026-10-31(다른 일치 주문의 정산 줄 두 날짜로 만든다). 대상 주문은 구매확정 2026-10-29(1차 예정일 2026-11-01), 정산 줄 없음.
- 동작: `reconcile(input)`.
- 관측 결과: 대상 행 `category` 가 `pending` 이고 `summary.diffCount` 가 0 이다.

### TC-market-settlement-check-017 구매확정일이 빈 주문과 반품 요청 주문은 정산 대기다
verifies: AC-market-settlement-check-017; oracle: widget

- 전제: 스마트스토어, 대조 기간 2026-10-01~2026-10-31. 주문 A 는 구매확정일 빈 칸·상태 「배송완료」, 주문 B 는 구매확정 2026-10-10·상태 「반품요청」. 둘 다 정산 줄 없음. 주문 상태 열 연결.
- 동작: `reconcile(input)`.
- 관측 결과: A·B 행 모두 `category` 가 `pending` 이다. 같은 입력에서 B 의 상태만 「구매확정」 으로 바꾸면 B 는 `unsettled` 다(요청 상태가 판정을 바꾼다는 대조).

### TC-market-settlement-check-018 쿠팡 1차 정산만 있고 남은 30% 예정일이 기준일 뒤면 정산 대기와 남은 금액이다
verifies: AC-market-settlement-check-018; oracle: widget

- 전제: 쿠팡, 대조 기간 2026-10-01~2026-10-31. 주문 기대 10,000원·구매확정 2026-10-05, 정산 줄 7,000원 하나(정산일 2026-10-01). 남은 금액 예정일은 ADR-0002 2.5 로 2026-12-04 다.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `category` 가 `pending`, `remaining` 이 3000 이다. 대조로 같은 입력에서 정산 줄을 6,000원으로 바꾸면(남은 4,000원이 상한 3,000원 초과) `deduction`·`diff` -4000 이다.

### TC-market-settlement-check-019 정산 예정일이 대조 기간 안인데 정산 줄이 없으면 미정산이다
verifies: AC-market-settlement-check-019; oracle: widget

- 전제: 스마트스토어, 대조 기간 2026-10-01~2026-10-31. 주문 기대 41,000원·구매확정 2026-10-10(1차 예정일 2026-10-13), 정산 줄 없음.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `category` 가 `unsettled`, `diff` 가 -41000 이고 `summary.diffCount` 가 1 이다.

### TC-market-settlement-check-020 정산 예정일이 시작일 앞인 정산 줄 없는 주문은 대조 기간 밖이다
verifies: AC-market-settlement-check-020; oracle: widget

- 전제: 스마트스토어, 대조 기간 2026-10-01~2026-10-31. 주문 기대 7,000원·구매확정 2026-09-20(1차 예정일 2026-09-23), 정산 줄 없음.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `category` 가 `out_of_window` 이고 `summary.diffCount` 가 0 이다.

### TC-market-settlement-check-021 같은 금액 정산 줄이 둘이면 중복 정산이고 차액이 보인다
verifies: AC-market-settlement-check-021; oracle: widget

- 전제: 스마트스토어. 주문 기대 20,000원·구매확정 2026-10-06, 같은 묶음 키 정산 줄 20,000원 2개.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `category` 가 `duplicate`, `diff` 가 20000, `settlementLineCount` 가 2 다.

### TC-market-settlement-check-022 남은 금액 규칙에 걸리지 않는 부족은 공제액 차이다
verifies: AC-market-settlement-check-022; oracle: widget

- 전제: 스마트스토어(남은 금액 규칙 없음). 주문 기대 18,000원·구매확정 2026-10-05, 정산 줄 17,500원 하나.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `category` 가 `deduction`, `diff` 가 -500 이다.

### TC-market-settlement-check-023 주문 없는 정산 줄은 두 주문일 열이 모두 있을 때만 기간 밖으로 가른다
verifies: AC-market-settlement-check-023; oracle: widget

- 전제: 스마트스토어. 주문 파일 주문일 값 2026-10-01~2026-10-31(모든 주문이 일치하도록 정산 줄을 둔다). 주문 파일에 없는 키의 정산 줄 둘: X(주문일 2026-09-20), Y(주문일 2026-10-10). 주문 파일 `orderDate`·정산 파일 `orderDate` 둘 다 연결.
- 동작: `reconcile(input)`. 다음에 주문 파일 매핑의 `orderDate` 를 null 로 바꿔 다시 `reconcile`.
- 관측 결과: 첫 실행에서 X 행이 `out_of_window`, Y 행이 `orphan`, `summary.diffCount` 가 1 이다. 둘째 실행에서 X·Y 행이 모두 `orphan` 이고 `diffCount` 가 2 다. 덧붙여 `classifyOrphan('2026-09-20', '2026-10-01')` 이 `out_of_window`, `classifyOrphan(null, '2026-10-01')` 과 `classifyOrphan('2026-09-20', null)` 이 `orphan` 이다.

### TC-market-settlement-check-024 취소 완료 주문은 기대 금액 0원 일치다
verifies: AC-market-settlement-check-024; oracle: widget

- 전제: 스마트스토어. 주문 상태 「취소완료」, 구매확정일 빈 칸, 비교 금액 12,000원, 정산 줄 없음. 주문 상태 열 연결.
- 동작: `reconcile(input)`.
- 관측 결과: 그 행 `expected` 가 0, `category` 가 `matched` 이다(`pending` 이 아니다).

### TC-market-settlement-check-025 요약 건수·금액이 표와 맞고 거르기와 빈 분류 문구가 돈다
verifies: AC-market-settlement-check-025; oracle: integration

- 전제: F-MIX 두 파일로 대조해 `/result` 에 있다.
- 동작: 요약 칸을 읽고 `02.filter_deduction`, `02.filter_all` 을 차례로 누른다. 다음에 `02.new_reconcile` 로 돌아가 F-NODIFF 로 대조하고 `02.filter_unsettled` 를 누른다.
- 관측 결과: F-MIX 에서 요약 칸 문구가 4절 F-MIX 기대표와 같다(예: `02.filter_unsettled` 에 「미정산」·「1건」·「-41,000원」, `02.filter_matched` 에 「일치」·「2건」·「30,000원」, `02.filter_all` 에 「전체」·「10건」). `02.diff_count` 가 「차이 4건」 이고 4 는 미정산·공제액 차이·중복 정산·주문 없는 정산 건수의 합이다. 공제액 차이를 누르면 그 칸이 `aria-pressed="true"` 이고 `02.result_table` 의 행이 하나(묶음 키 `7300000004|9100000000000004`)다. 전체를 누르면 행이 10이다. F-NODIFF 에서 미정산을 누르면 표 자리에 `02.empty_filtered` 「고른 분류의 건이 없습니다.」 가 보인다.

### TC-market-settlement-check-026 차이 0건이면 차이 없음 문구와 정산 대기 건수, 내려받기와 유료 안내가 보인다
verifies: AC-market-settlement-check-026; oracle: integration

- 전제: F-NODIFF 두 파일로 대조해 `/result` 에 있다.
- 동작: 화면을 읽는다.
- 관측 결과: `02.diff_count` 가 「차이 0건」, `02.no_diff` 에 「차이가 없습니다.」 와 「정산 대기 1건은 정산 예정일이 지난 뒤 다시 대조해 보세요.」 가 있고 `02.csv_download` 와 `02.upsell` 이 보인다.

### TC-market-settlement-check-027 공제액 차이 행의 근거 줄이 원본 파일의 그 행 값과 같다
verifies: AC-market-settlement-check-027; oracle: integration

- 전제: F-MIX 로 대조해 `/result` 에 있다.
- 동작: 묶음 키 `7300000004|9100000000000004` 행의 `02.row_open` 을 누른다.
- 관측 결과: `02.detail_panel`(role=dialog)이 열리고 「주문 줄」 에 「fmix-order.xlsx, 5행」 과 그 행의 원래 열 이름·값(주문번호 7300000004, 상품주문번호 9100000000000004 16자리 그대로, 정산예정금액 18000 등 4절 F-MIX 행과 같은 문자열), 「정산 줄 1개」 에 「fmix-settle.csv, 5행」 과 그 행 값(정산금액 17500, 정산완료일 2026-10-08 등)이 있다. `02.detail_close` 를 누르면 시트가 닫히고 포커스가 그 `02.row_open` 으로 돌아온다.

### TC-market-settlement-check-028 내려받은 CSV 가 결과 표 전체와 정한 열을 담고 BOM 으로 시작한다
verifies: AC-market-settlement-check-028; oracle: integration

- 전제: F-MIX 로 대조해 `/result` 에 있고 `02.filter_deduction` 을 눌러 둔다(거르기와 무관하게 전체가 나오는지 본다).
- 동작: `02.csv_download` 를 누르고 Playwright download 로 파일을 받는다.
- 관측 결과: 파일 첫 세 바이트가 EF BB BF(UTF-8 BOM, Excel 이 한글을 UTF-8 로 여는 근거)다. 첫 줄이 `분류,묶음 키,기대 금액,정산 금액 합,차액,주문 행 번호,정산 행 번호` 다. 데이터 행이 10 이다. 묶음 키 `7300000004|9100000000000004` 행의 분류가 「공제액 차이」, 기대 금액 18000, 정산 금액 합 17500, 차액 -500(쉼표 제거 뒤 숫자 비교), 주문 행 번호 `fmix-order.xlsx:5`, 정산 행 번호 `fmix-settle.csv:5` 다. 분류 칸 한글이 UTF-8 로 풀어 깨지지 않는다.

### TC-market-settlement-check-029 결과 화면의 유료 기능 안내에서 가격 안내로 간다
verifies: AC-market-settlement-check-029; oracle: integration

- 전제: F-MIX 로 대조해 `/result` 에 있다.
- 동작: `02.upsell` 까지 스크롤하고 `02.upsell_pricing` 을 누른다.
- 관측 결과: `02.upsell` 에 「여러 마켓 한 번에·지난달과 비교」 가 있다. 누른 뒤 주소가 `/pricing` 이고 `03.price` 가 보인다. `03.back_to_result` 를 누르면 `/result` 로 돌아와 같은 결과(차이 4건)가 보인다.

### TC-market-settlement-check-030 가격 안내가 월 9,900원과 결제 없음을 밝히고 결제 입력이 없다
verifies: AC-market-settlement-check-030; oracle: integration

- 전제: `/pricing` 을 직접 연다(S6 스모크 경로와 같다).
- 동작: 화면을 읽는다.
- 관측 결과: `03.price` 가 「월 9,900원」, `03.prelaunch_note` 에 「유료 기능은 아직 출시 전이라 결제를 받지 않습니다.」 가 있다. 페이지의 `input` 은 `03.email_input`(type=email)과 `03.consent_check`(checkbox) 둘뿐이고 `autocomplete` 가 `cc-` 로 시작하는 요소가 없다.

### TC-market-settlement-check-031 올바른 이메일과 동의로 사전 등록하면 완료 문구와 저장소 1건이 생긴다
verifies: AC-market-settlement-check-031; oracle: integration

- 전제: Firestore 에뮬레이터(프로젝트 `demo-market-settlement-check`)를 비웠다. `/pricing` 을 연다.
- 동작: `03.email_input` 에 `seller@example.com` 을 넣고 `03.consent_check` 를 체크한 뒤 `03.preregister_submit` 을 누른다.
- 관측 결과: `03.done_message`(role=status)에 「사전 등록을 마쳤습니다.」 가 있다. 에뮬레이터 REST(관리자 토큰 `Bearer owner`)로 `preregistrations` 를 읽으면 문서가 1건이고 `email` 이 `seller@example.com`, `consent` 가 true, `source` 가 `pricing` 이다.

### TC-market-settlement-check-032 잘못된 이메일·동의 누락은 필드 옆에 알리고 저장하지 않는다
verifies: AC-market-settlement-check-032; oracle: integration

- 전제: 에뮬레이터를 비웠다. `/pricing` 을 연다.
- 동작: (가) 이메일 `abc`, 동의 체크 후 누른다. (나) 이메일 `seller@example.com`, 동의 없이 누른다.
- 관측 결과: (가) `03.email_error` 에 「이메일 주소 꼴이 아닙니다.」, `03.email_input` 이 `aria-invalid="true"` 이고 포커스를 가진다. (나) `03.consent_error` 에 「수집 동의에 체크해야 사전 등록할 수 있습니다.」 가 있다. 두 경우 모두 에뮬레이터 `preregistrations` 문서가 0건이다.

### TC-market-settlement-check-033 연결이 끊긴 채 누르면 실패와 다시 시도를 보이고 연결 뒤 다시 시도로 저장된다
verifies: AC-market-settlement-check-033; oracle: integration

- 전제: 에뮬레이터를 비웠다. `/pricing` 을 열었다.
- 동작: `context.setOffline(true)` 뒤 `seller@example.com`·동의로 `03.preregister_submit` 을 누른다. `context.setOffline(false)` 뒤 `03.retry` 를 누른다.
- 관측 결과: 끊긴 동안 `03.save_error`(role=alert)에 「저장하지 못했습니다.」 와 `03.retry` 가 있고 `03.email_input` 값이 `seller@example.com`, 동의가 체크된 그대로다. 다시 시도 뒤 `03.done_message` 가 보이고 에뮬레이터 문서가 1건이다.

### TC-market-settlement-check-034 GA4 디버그 보기에 다섯 이벤트가 정한 횟수로 개인·거래 값 없이 들어온다
verifies: AC-market-settlement-check-034, AC-market-settlement-check-036; oracle: device_manual; observes: EVT-market-settlement-check-01, EVT-market-settlement-check-02, EVT-market-settlement-check-03, EVT-market-settlement-check-04, EVT-market-settlement-check-05; web-path: /, /result, /pricing

- 전제: 시험용 GA4 속성의 측정 ID 를 `GA4_MEASUREMENT_ID` 로 넣은 로컬 운영 빌드(`npm run build` 뒤 `out/` 정적 서버). 운영 배포가 필요 없다. 브라우저에 GA4 Debugger 확장을 켜고 DebugView 를 연다. 동의 배너에서 「동의」 를 누른다.
- 동작: F-MIX 두 파일 올리기 → 대조 시작 → 결과 화면에서 유료 안내까지 스크롤 → 「가격 보기」 → `seller@example.com`·동의로 사전 등록.
- 관측 결과: DebugView 에 `file_upload` 2, `reconcile_complete` 1, `upsell_impression` 1, `pricing_view` 1, `preregister_submit` 1 이 보인다. 각 이벤트 매개변수 값에 F-MIX 주문번호(7300000001 등)·상품주문번호·금액(41000·17500 등)·파일 이름과 `seller@example.com` 이 하나도 없다. 서명에 브라우저·판·측정 ID 앞 4자만 적는다.

### TC-market-settlement-check-035 reconcile_complete 매개변수가 마켓과 차이 건수 구간을 맞게 싣는다
verifies: AC-market-settlement-check-035; oracle: widget; observes: EVT-market-settlement-check-02

- 전제: 4절 widget 하네스(`track` 대역). 
- 동작: (가) F-NODIFF 두 파일로 대조해 결과 화면을 렌더한다. (나) 새 하네스에서 F-CP 두 파일로 대조해 렌더한다.
- 관측 결과: (가) `track` 이 `{ name: 'reconcile_complete', params: { market: 'smartstore', diff_count_bucket: '0', order_rows_bucket: '0-99', settle_rows_bucket: '0-99' } }` 로 한 번 불린다. (나) `market: 'coupang'`, `diff_count_bucket: '1-4'` 다. 덧붙여 `diffBucket(0)`·`diffBucket(1)`·`diffBucket(4)`·`diffBucket(5)` 가 `'0'`·`'1-4'`·`'1-4'`·`'5+'`, `rowsBucket(99)`·`rowsBucket(100)`·`rowsBucket(499)`·`rowsBucket(500)` 이 `'0-99'`·`'100-499'`·`'100-499'`·`'500+'` 다.

### TC-market-settlement-check-036 이벤트 매개변수 전체에 파일·거래·이메일 값이 없다
verifies: AC-market-settlement-check-036; oracle: widget

- 전제: 4절 widget 하네스(`track` 대역, `submitPreregistration` 대역은 `{ ok: true }`).
- 동작: F-MIX 두 파일 올리기 → 대조 → 유료 안내 노출 → 가격 안내 렌더 → `seller@example.com`·동의로 사전 등록까지 하고 `track` 호출 인자를 모두 모은다.
- 관측 결과: 호출 수가 file_upload 2·reconcile_complete 1·upsell_impression 1·pricing_view 1·preregister_submit 1 이다. 모든 호출의 `params` 를 JSON 으로 이은 문자열에 F-MIX 주문번호 10개·상품주문번호 10개·금액 문자열(30000·15000·41000·18000·17500·20000·12000·9000·7000·5000·8000)·`fmix-order.xlsx`·`fmix-settle.csv`·`seller@example.com`·`@` 가 하나도 없다. `params` 의 키는 `file_kind`·`market`·`parse_ok`·`order_rows_bucket`·`settle_rows_bucket`·`diff_count_bucket` 가운데 하나뿐이다.

### TC-market-settlement-check-037 페이지를 연 뒤 연결을 끊어도 결과와 CSV 가 연결 있을 때와 같다
verifies: AC-market-settlement-check-037; oracle: integration

- 전제: 같은 테스트 안에서 먼저 온라인 컨텍스트로 F-MIX 대조 후 CSV 를 받아 둔다.
- 동작: 새 컨텍스트로 `/` 를 열고 load 와 network idle 을 기다린 뒤 `context.setOffline(true)`. F-MIX 두 파일 올리기 → 대조 시작 → 결과 → `02.csv_download` → `02.upsell_pricing` 을 누른다.
- 관측 결과: 끊긴 채로 `/result` 에 「차이 4건」 과 표 10행이 보이고 받은 CSV 바이트가 온라인 CSV 와 같다. `/pricing` 이 열려 `03.price` 가 보인다. 페이지 오류(`pageerror`)가 0 이다.

## 3. 비기능 검증

NFR 넷은 모두 TC 로 덮는다. NFR-market-settlement-check-02 는 CIC-0001(정적 내보내기라 파일을 받을 서버 경로가 없음)도 함께 본다.

### TC-market-settlement-check-038 기준 PC 에서 주문 3,000행·정산 10,000행 대조가 10초 안에 끝난다
verifies: AC-market-settlement-check-038, NFR-market-settlement-check-01; oracle: device_manual; web-path: /

- 측정 방법: 기준 PC(4코어 CPU·8GB 메모리·최신 Chrome)에서 로컬 운영 빌드를 연다. 4절 F-BIG(스마트스토어 주문 3,000행 XLSX·정산 10,000행 CSV, 고정 파일 생성기로 만든다)를 올려 열 연결을 마친 뒤 「대조 시작」 을 누른 순간부터 `02.result_table` 이 보일 때까지를 DevTools Performance 나 초시계로 잰다. 5회 반복하고 매번 페이지를 새로 연다. 작업 관리자로 탭 메모리 최대값도 적는다.
- 기준값: 5회 모두 10초 이하. 서명에 CPU 모델·Chrome 판·5회 값을 적는다.

### TC-market-settlement-check-039 파일 올리기부터 CSV 까지 어떤 요청에도 파일 내용이 없다
verifies: AC-market-settlement-check-039, NFR-market-settlement-check-02; oracle: integration

- 측정 방법: Playwright 로 `/` 를 열고 동의 배너의 `[data-sdlc-consent=accept]` 를 누른다. `page.on('request')` 로 모든 요청의 URL·postData 를 기록하며 F-MIX 두 파일 올리기 → 열 연결 → 대조 → 근거 줄 열기 → CSV 내려받기 → 가격 안내 → `seller@example.com` 사전 등록(에뮬레이터)까지 한다.
- 기준값: 기록한 요청의 URL 과 본문 어디에도 F-MIX 주문번호 10개·상품주문번호 10개·금액 문자열 41000·17500·18000·「상품-QX7-」 로 시작하는 상품명 값이 없다. 사전 등록 요청 본문에는 이메일만 있다. `POST`·`PUT` 요청은 Firestore 에뮬레이터 주소로 가는 것뿐이다.

### TC-market-settlement-check-040 세 화면의 Lighthouse 데스크톱 접근성 점수가 90 이상이다
verifies: AC-market-settlement-check-040, NFR-market-settlement-check-03; oracle: device_manual; web-path: /, /result, /pricing

- 측정 방법: 로컬 운영 빌드를 Chrome 으로 연다. DevTools Lighthouse 를 Desktop·Accessibility 로 두고 `/`(빈 화면)는 Navigation 모드, `/result` 는 F-MIX 로 대조한 뒤 Snapshot 모드(직접 열면 `/` 로 바뀌므로), `/pricing` 은 Navigation 모드로 잰다.
- 기준값: 세 화면 모두 90 이상. 서명에 세 점수와 Lighthouse 판을 적는다.

### TC-market-settlement-check-041 세 화면이 1280px 와 375px 폭에서 가로로 넘치지 않는다
verifies: AC-market-settlement-check-041, NFR-market-settlement-check-04; oracle: integration

- 측정 방법: Playwright viewport 1280×800 과 375×812 각각에서 `/`(빈 화면, F-MIX 두 파일을 올려 열 확인이 보인 화면), `/result`(F-MIX 대조 뒤, 근거 줄 시트를 연 상태 포함), `/pricing`(입력 오류를 띄운 상태 포함)을 열고 `document.documentElement.scrollWidth <= window.innerWidth` 를 평가한다.
- 기준값: 모든 경우 참.

## 3a. 시그니처 단위 확인과 지표 이벤트

2절 TC 를 받치는 확인이다(번호는 2절에 이어 042 부터). 모두 ADR 6절 시그니처만 부른다.

### TC-market-settlement-check-042 네 표본 머리 행을 형식과 기본 열 연결로 알아본다
verifies: AC-market-settlement-check-005, AC-market-settlement-check-009; oracle: widget

- 전제: 4절 F-MIX·F-CP 의 머리 행 넷과 F-UNK 머리 행.
- 동작: `detectFormat(headers)`, 그리고 맞은 형식으로 `defaultOrderMapping`·`defaultSettlementMapping`.
- 관측 결과: 넷이 각각 `{smartstore, order}`·`{smartstore, settlement}`·`{coupang, order}`·`{coupang, settlement}` 이고 F-UNK 는 null 이다. 스마트스토어 주문 매핑의 `amount` 가 「정산예정금액」 열 index(「최종상품별총주문금액」 이 있어도), 쿠팡 주문 `itemNo` 가 「옵션ID」, 쿠팡 정산 `amount` 가 「판매액」, `settleDate` 가 「정산일」 열 index 다. `normalizeHeader('구매 확정일') === normalizeHeader('구매확정일')` 이다. `findHeaderRow` 는 앞에 제목 행 2줄이 있는 시트에서 2(0부터)를 낸다.

### TC-market-settlement-check-043 CSV 를 UTF-8·EUC-KR 로 풀고 16자리 번호를 문자열 그대로 읽는다
verifies: AC-market-settlement-check-001, AC-market-settlement-check-027; oracle: widget

- 전제: F-MIX 정산 CSV 를 UTF-8(BOM 포함)과 EUC-KR 두 인코딩 바이트로 만든다. F-MIX 주문 XLSX 는 상품주문번호를 텍스트 칸으로 둔다.
- 동작: `decodeCsvBytes`, `readTable('fmix-settle.csv', bytes)`, `readTable('fmix-order.xlsx', bytes)`.
- 관측 결과: 두 인코딩 모두 `headers` 가 「주문번호, 상품주문번호, 주문일, 정산완료일, 정산금액」 이다. 데이터 첫 행 `rowNumber` 가 2, 상품주문번호 칸이 `9100000000000001`(16자리 그대로)이다. XLSX 도 같은 칸이 `9100000000000001` 이고 구매확정일 날짜 칸이 `YYYY-MM-DD` 꼴이다.

### TC-market-settlement-check-044 대조 시작 범위 검사가 31일 경계와 마켓 섞임을 가른다
verifies: AC-market-settlement-check-007, AC-market-settlement-check-008; oracle: widget

- 전제: `UploadedFile` 목록을 시그니처대로 만든다(스마트스토어 주문 1, 정산 1).
- 동작: 정산일 범위를 2026-10-01~2026-10-31, 2026-10-01~2026-11-01, 2026-10-01~2026-11-05 로 바꿔 `checkStartScope` 를 부른다. 정산 파일의 market 을 coupang 으로 바꿔 다시 부른다. 정산일 칸이 모두 빈 정산 파일로 부른다.
- 관측 결과: 31일은 null, 32일은 `{ reason: 'window_too_long', days: 32 }`, 36일은 `days: 36` 이다. 쿠팡이면 `{ reason: 'mixed_market', otherMarketFiles: [<정산 파일 이름>] }` 이다. 정산일이 없으면 `{ reason: 'no_settle_date' }` 다. `daysInclusive('2026-10-01', '2026-10-31')` 은 31 이다. `startHint` 는 주문만 있으면 `{ reason: 'missing_kind', missing: 'settlement' }`, 정산 `settleDate` 매핑이 null 이면 `missing_fields` 다.

### TC-market-settlement-check-045 사전 등록 입력 검사가 빈칸·꼴·동의를 가른다
verifies: AC-market-settlement-check-032; oracle: widget

- 전제: 없음.
- 동작: `validatePreregistration` 을 `('', true)`, `('abc', true)`, `('seller@example.com', false)`, `('seller@example.com', true)` 로 부른다.
- 관측 결과: 차례로 `{ email: 'empty' }`, `{ email: 'format' }`, `{ consent: 'missing' }`, `{}` 다. `EMAIL_PATTERN` 이 `a@b.co` 를 받고 `a@b` 를 받지 않는다.

### TC-market-settlement-check-046 결과 CSV 문자열이 BOM·머리·전체 행을 담는다
verifies: AC-market-settlement-check-028; oracle: widget

- 전제: F-MIX `ReconcileInput` 으로 `reconcile` 한 결과.
- 동작: `resultToCsv(result)`, `csvFileName(result)`.
- 관측 결과: 문자열이 `﻿` 로 시작하고 첫 줄 열이 `CSV_HEADERS` 와 같으며(분류·묶음 키·기대 금액·정산 금액 합·차액·주문 행 번호·정산 행 번호) 데이터 줄이 `result.rows.length`(10) 다. 분류 칸 값이 `CATEGORY_LABELS` 의 한국어 이름이다. 정산 줄이 셋인 묶음 키 `7300000001|9100000000000001` 의 정산 행 번호 칸이 `fmix-settle.csv:2; fmix-settle.csv:3; fmix-settle.csv:4` 다. 파일 이름이 `정산맞춤표_` 로 시작하고 `.csv` 로 끝난다.

### TC-market-settlement-check-047 file_upload 가 받은 파일의 인식이 끝날 때마다 한 번 나간다
verifies: AC-market-settlement-check-034; oracle: widget; observes: EVT-market-settlement-check-01

- 전제: 4절 widget 하네스(`track` 대역).
- 동작: `addFiles` 로 `fmix-order.xlsx`, `fmix-settle.csv`, `empty.csv`, `unknown.csv`, `report.pdf` 를 차례로 올린다.
- 관측 결과: `file_upload` 가 4번 불린다(pdf 는 읽지 않아 없다). 매개변수가 차례로 `{ file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' }`, `{ file_kind: 'settlement', market: 'smartstore', parse_ok: true, settle_rows_bucket: '0-99' }`, `parse_ok: false`(행 구간 없음), `{ file_kind: 'unknown', market: 'unknown', parse_ok: true, ... }` 이다.

### TC-market-settlement-check-048 reconcile_complete 가 대조 결과 하나마다 한 번만 나간다
verifies: AC-market-settlement-check-034; oracle: widget; observes: EVT-market-settlement-check-02

- 전제: 4절 widget 하네스. F-MIX 로 대조했다.
- 동작: `ResultPage` 를 렌더하고, 내렸다가 다시 렌더한다(가격 안내에서 돌아옴). 다음에 `reset()` 뒤 F-MIX 로 다시 대조해 렌더한다.
- 관측 결과: 첫 렌더 뒤 `reconcile_complete` 가 1번(`market: 'smartstore'`, `diff_count_bucket: '1-4'`), 다시 렌더해도 1번 그대로, 새 대조 뒤 2번이다.

### TC-market-settlement-check-049 upsell_impression 이 안내의 절반 이상이 처음 보일 때 결과마다 한 번 나간다
verifies: AC-market-settlement-check-034; oracle: widget; observes: EVT-market-settlement-check-03

- 전제: 4절 widget 하네스. `IntersectionObserver` 대역이 관찰 대상과 콜백을 기록한다. F-MIX 로 대조해 `ResultPage` 를 렌더했다.
- 동작: `02.upsell` 요소에 `intersectionRatio` 0.3 을 알린다. 이어 0.6 을 알리고, 0 뒤 0.8 을 다시 알린다. `ResultPage` 를 내렸다가 다시 렌더하고 0.8 을 알린다.
- 관측 결과: 0.3 에서는 호출이 없다. 0.6 에서 `{ name: 'upsell_impression', params: { market: 'smartstore' } }` 가 1번이고 그 뒤 알림과 재렌더에도 1번 그대로다.

### TC-market-settlement-check-050 pricing_view 가 가격 안내가 열릴 때마다 한 번 나간다
verifies: AC-market-settlement-check-034; oracle: widget; observes: EVT-market-settlement-check-04

- 전제: 4절 widget 하네스.
- 동작: `PricingPage` 를 렌더하고 내렸다가 다시 렌더한다.
- 관측 결과: `pricing_view` 가 2번이고 `params` 가 빈 객체다. 결과 없이 직접 렌더해도 나간다.

### TC-market-settlement-check-051 preregister_submit 이 저장 성공 때만 한 번 나간다
verifies: AC-market-settlement-check-034, AC-market-settlement-check-031; oracle: widget; observes: EVT-market-settlement-check-05

- 전제: 4절 widget 하네스. `submitPreregistration` 대역.
- 동작: `PricingPage` 에서 (가) 이메일 `abc` 로 누른다. (나) 대역이 `{ ok: false, error: 'network' }` 를 내게 하고 올바른 입력으로 누른다. (다) 대역이 `{ ok: true }` 를 내게 하고 `03.retry` 를 누른다.
- 관측 결과: (가)에서 `submitPreregistration` 과 `preregister_submit` 이 불리지 않는다. (나)에서 `03.save_error` 가 보이고 `preregister_submit` 이 없다. (다)에서 `submitPreregistration` 이 `seller@example.com` 으로 불리고 `03.done_message` 가 보이며 `preregister_submit` 이 1번, `params` 가 빈 객체다.

### TC-market-settlement-check-052 동의 전에는 GA4 를 넣지 않고 동의 전 이벤트를 나중에 보내지 않는다
verifies: AC-market-settlement-check-034; oracle: widget

- 전제: `lib/analytics` 실제 모듈, `process.env.GA4_MEASUREMENT_ID = 'G-TEST000000'`, localStorage 비움, jsdom 문서.
- 동작: `getConsent()` 를 읽고 `track({ name: 'pricing_view', params: {} })` 를 부른다. `ConsentBanner` 를 렌더해 `[data-sdlc-consent=reject]` 를 누르고 다시 `track` 을 부른다. 새 문서에서 `[data-sdlc-consent=accept]` 를 누른다.
- 관측 결과: 처음 `getConsent()` 가 `'unset'` 이고 배너가 수락·거절 버튼 둘을 가진다. 거절 뒤 localStorage `msc-consent` 가 `denied`, 배너가 사라지고 문서에 `googletagmanager` 를 src 로 가진 script 가 없다. 수락 뒤 `msc-consent` 가 `granted` 이고 그 script 가 하나 생긴다. 수락 전에 부른 `track` 의 이벤트 이름은 gtag 대기열(`window.dataLayer`)의 어느 `event` 항목에도 없다. 측정 ID 가 빈 문자열이면 수락해도 script 가 생기지 않는다.

### TC-market-settlement-check-053 쿠팡 결과 표가 정산 대기 행에 남은 금액을 보인다
verifies: AC-market-settlement-check-018; oracle: integration

- 전제: F-CP 두 파일로 대조해 `/result` 에 있다.
- 동작: `02.filter_pending` 을 누른다.
- 관측 결과: `02.result_table` 에 묶음 키 `8300000001|50000001` 행 하나가 있고 분류 「정산 대기」, 차액 칸 「남은 금액 3,000원」 이다. `02.diff_count` 는 「차이 1건」 이다.

### TC-market-settlement-check-054 실제 판매자센터·WING 내려받기 파일을 알아보고 대조한다
verifies: AC-market-settlement-check-005, AC-market-settlement-check-001; oracle: device_manual; web-path: /

- 전제: 스마트스토어 판매자센터와 쿠팡 WING 에서 실제로 내려받은 한 달 치 주문 파일·정산 파일(셀러 계정이 있는 사람이 준비한다). 로컬 운영 빌드. 파일은 공유하지 않고 그 PC 에서만 쓴다.
- 동작: 마켓마다 주문 파일 1개와 정산 파일을 올리고 열 확인을 본 뒤 대조한다.
- 관측 결과: 각 파일 줄에 맞는 마켓·종류 이름표가 붙고(형식 모름이면 실패로 적는다) 열 확인의 기본 연결이 맞는 열을 고른다. 결과 표가 나오고 근거 줄 값이 원본 엑셀의 그 행과 같다. 서명에 마켓별 인식 결과와 손으로 바꾼 열 연결을 적는다. 형식 모름이나 틀린 기본 연결이 나오면 ADR-0002 2.1·2.2 표를 고칠 결함으로 남긴다.

### TC-market-settlement-check-055 읽기 실패 사유 넷을 가른다
verifies: AC-market-settlement-check-012, AC-market-settlement-check-013; oracle: widget

- 전제: `encrypted.xlsx` 고정 파일, 무작위 바이트 1KB 를 `.xlsx` 로 이름 붙인 파일, `empty.csv`, `MAX_FILE_BYTES + 1` 바이트 버퍼.
- 동작: 각각 `readTable(name, bytes)`.
- 관측 결과: 차례로 `{ ok: false, error: 'encrypted' }`, `'corrupt'`, `'no_data_rows'`, `'too_large'` 다. `MAX_FILE_BYTES` 는 20971520 이다. `hasAcceptedExtension` 은 `a.XLSX`·`a.csv` 를 받고 `a.pdf`·`a.xls` 를 받지 않는다. `checkKindLimit` 은 주문 파일이 하나 있을 때 `'order'` 에 `'order_limit'`, 정산 파일이 다섯일 때 `'settlement'` 에 `'settlement_limit'` 를 낸다.

## 4. 실행 환경

테스트 루트:

- widget: `apps/web/test/acceptance/`(vitest, 환경 jsdom). 설정은 QA 소유 `apps/web/vitest.config.ts`·`apps/web/vitest.setup.ts`.
- integration: `apps/web/e2e/`(Playwright chromium). 설정은 QA 소유 `apps/web/playwright.config.ts` 이고 `webServer` 가 `out/` 을 정적으로 띄운다. CI 는 ADR-0001 7절 CIC-0003 이 Firestore 에뮬레이터 안에서 돌린다. 빌드에는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 이 들어간다.
- 이 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`)와 다르다. N절 상류 확인 요청을 보라.

고정할 도구 판: Node 24(2026-11-06 22 에서 올림, 저장소 루트 `.tool-versions`), vitest·@testing-library/react·jsdom·@playwright/test 는 `apps/web/package-lock.json` 으로 고정, Playwright chromium 은 그 판이 받는 브라우저, firebase-tools 와 Java 21(temurin). device_manual 은 최신 안정판 Chrome 과 그 안의 Lighthouse.

widget 하네스(`apps/web/test/acceptance/harness.tsx`, QA 가 쓴다):

- `vi.mock('@/lib/reconcile/client')`: `readFileInWorker(file)` 는 같은 스레드에서 `readTable` 과 `detectFormat` 을 불러 `read_done` 응답을 만든다. `reconcileInWorker(input, onProgress)` 는 기본으로 `reconcile(input, onProgress)` 를 같은 스레드에서 부른다. TC-014 만 끝나지 않는 대역으로 바꾼다. `getReconcileWorker` 는 쓰지 않는다.
- `vi.mock('next/navigation')`: `useRouter` 가 `push`·`replace`·`back`·`prefetch` 대역을 낸다.
- 지표를 보는 TC(035·036·047~051)는 `vi.mock('@/lib/analytics')` 로 `track` 만 대역으로 바꾸고 `rowsBucket`·`diffBucket` 은 실제 함수를 쓴다. TC-052 는 실제 모듈을 쓴다.
- `IntersectionObserver` 는 setup 에서 대역을 전역에 둔다(jsdom 에 없다).
- 페이지는 `ReconcileSessionProvider` 안에서 렌더하고 `useReconcileSession()` 의 `addFiles`·`start`·`reset` 으로 흐름을 몬다.
- `@/` 는 `apps/web/` 을 가리키는 경로 별칭이다. 구현이 다른 별칭을 쓰면 하네스의 mock 경로만 맞춘다.

고정 파일(`apps/web/test/acceptance/fixtures/`, 생성기 `build-fixtures.ts` 가 SheetJS 로 XLSX 를, 문자열로 CSV 를 만든다. e2e 도 같은 생성기를 가져다 쓴다):

- 날짜는 모두 2026년이다. CSV 는 UTF-8 BOM, 쉼표 구분이다. 행 번호는 머리 행이 1행이다.
- `encrypted.xlsx` 는 SheetJS 로 쓸 수 없어 msoffcrypto-tool(`msoffcrypto-tool -e -p test`)로 한 번 만들어 커밋한다. 만든 명령을 같은 디렉토리 `README.md` 에 적는다.
- F-BIG(TC-038)은 생성기가 스마트스토어 주문 3,000행·정산 10,000행을 결정적 시드로 만든다. 분류가 고루 섞이도록 F-MIX 행 모양을 되풀이한다.

F-MIX(스마트스토어). 주문 파일 `fmix-order.xlsx` 열: 주문번호, 상품주문번호, 주문일시, 주문상태, 구매확정일, 정산예정금액, 최종상품별총주문금액(= 정산예정금액 + 3,000), 상품명(`상품-QX7-0N`). 정산 파일 `fmix-settle.csv` 열: 주문번호, 상품주문번호, 주문일, 정산완료일, 정산금액. 묶음 키는 `73000000NN|91000000000000NN`(NN=01~11). 대조 기간 2026-10-01~2026-10-31.

| 키 NN | 주문 행 | 주문일 | 상태 | 구매확정일 | 정산예정금액 | 정산 줄(행: 정산완료일 금액) | 기대 분류 | 표 차액·남은 금액 |
|---|---|---|---|---|---|---|---|---|
| 01 | 2 | 2026-10-01 | 구매확정 | 2026-09-28 | 30000 | 2·3·4: 10-01 10000 | 일치(줄 3) | 0 |
| 02 | 3 | 2026-10-02 | 구매확정 | 2026-10-29 | 15000 | 없음 | 정산 대기 | 남은 15000 |
| 03 | 4 | 2026-10-03 | 구매확정 | 2026-10-10 | 41000 | 없음 | 미정산 | -41000 |
| 04 | 5 | 2026-10-04 | 구매확정 | 2026-10-05 | 18000 | 5: 10-08 17500 | 공제액 차이 | -500 |
| 05 | 6 | 2026-10-05 | 구매확정 | 2026-10-06 | 20000 | 6·7: 10-09 20000 | 중복 정산 | 20000 |
| 06 | 7 | 2026-10-06 | 취소완료 | (빈 칸) | 12000 | 없음 | 일치(기대 0) | 0 |
| 07 | 8 | 2026-10-07 | 반품요청 | 2026-10-12 | 9000 | 없음 | 정산 대기 | 남은 9000 |
| 08 | 9 | 2026-09-15 | 구매확정 | 2026-09-20 | 7000 | 없음 | 대조 기간 밖 | -7000 |
| 09 | - | - | - | - | - | 8: 10-02 5000(주문일 2026-09-10) | 대조 기간 밖 | 5000 |
| 10 | - | - | - | - | - | 9: 10-31 8000(주문일 2026-10-10) | 주문 없는 정산 | 8000 |

F-MIX 요약 기대값(UX-market-settlement-check-02 1절 셈법): 미정산 1건 -41,000원, 공제액 차이 1건 -500원, 중복 정산 1건 20,000원, 주문 없는 정산 1건 8,000원, 일치 2건 30,000원, 정산 대기 2건 24,000원, 대조 기간 밖 2건 12,000원, 전체 10건, 차이 4건. 주문 파일 주문일의 가장 이른 값은 2026-09-15 라 키 09(주문일 09-10)가 대조 기간 밖이다.

F-36: F-MIX 정산 파일에 키 11 줄(주문일 2026-10-20, 정산완료일 2026-11-05, 3000)을 더한 `f36-settle.csv`. 정산일 범위 36일.

F-NODIFF(스마트스토어, `fnodiff-order.xlsx`·`fnodiff-settle.csv`, 키 `74000000NN|92000000000000NN`):

| 키 NN | 주문일 | 구매확정일 | 정산예정금액 | 정산 줄 | 기대 분류 |
|---|---|---|---|---|---|
| 01 | 2026-10-01 | 2026-10-01 | 10000 | 10-01 10000 | 일치 |
| 02 | 2026-10-25 | 2026-10-30 | 5000 | 없음 | 정산 대기 |
| 03 | 2026-10-15 | 2026-10-20 | 7000 | 10-31 7000 | 일치 |

F-CP(쿠팡). 주문 파일 `fcp-order.xlsx` 열: 주문번호, 옵션ID, 주문일, 주문상태, 구매확정일, 결제액. 정산 파일 `fcp-settle.csv` 열: 주문번호, 옵션ID, 주문일, 정산일, 판매액. 키 `83000000NN|500000NN`.

| 키 NN | 구매확정일 | 결제액 | 정산 줄(정산일 판매액) | 기대 분류 |
|---|---|---|---|---|
| 01 | 2026-10-05 | 10000 | 10-01 7000 | 정산 대기, 남은 3000(남은 금액 예정일 12-04) |
| 02 | 2026-08-03 | 20000 | 10-15 19000 | 공제액 차이 -1000(남은 금액 예정일 10-04 가 기준일 앞) |
| 03 | 2026-09-07 | 5000 | 10-31 5000 | 일치 |

F-UNK: `unknown.csv`, 열 번호·품목·금액·날짜, 데이터 2행. `empty.csv`: 스마트스토어 정산 머리 행만. `report.pdf`: `%PDF-1.4` 로 시작하는 짧은 바이트.
