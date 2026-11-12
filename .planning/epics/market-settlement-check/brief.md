<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
project: market-settlement-check
stack: null
epic-key: market-settlement-check
input-docs:
  - epics/market-settlement-check/approvals/2P-market-settlement-check-01@f62636687f2384b60a30093053305742d2a364ce.md
  - epics/market-settlement-check/approvals/DESIGN-market-settlement-check@fdf8ddc646b91e75155fbeb7e7adf7690a4df75a.md
  - epics/market-settlement-check/approvals/PRD-market-settlement-check@be024ace0d4d48acd1fdb6b7a6261ec9ba7308ae.md
related: []
supersedes: null
superseded-by: null
---

# market-settlement-check 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-market-settlement-check-01 | f62636687f2384b60a30093053305742d2a364ce | epics/market-settlement-check/approvals/2P-market-settlement-check-01@f62636687f2384b60a30093053305742d2a364ce.md |
| S2 | PRD-market-settlement-check | be024ace0d4d48acd1fdb6b7a6261ec9ba7308ae | epics/market-settlement-check/approvals/PRD-market-settlement-check@be024ace0d4d48acd1fdb6b7a6261ec9ba7308ae.md |
| S3 | DESIGN-market-settlement-check | fdf8ddc646b91e75155fbeb7e7adf7690a4df75a | epics/market-settlement-check/approvals/DESIGN-market-settlement-check@fdf8ddc646b91e75155fbeb7e7adf7690a4df75a.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/market-settlement-check/two-pager.md | f62636687f2384b60a30093053305742d2a364ce |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/market-settlement-check/prd.md | 6097db9d33d99f49c1cf70482130679de5e7bbca |
| epics/market-settlement-check/ux/analysis.md | 656a3d5a90fd99ed1a9890882da42b76428d70a2 |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 5afa8ecedadbe90cc770a0381e991ba222680978 |
| decisions/adr/0001-web-app-architecture.md | 9e896207f661910f97f4a9510e36e0ab2af4094c |
| decisions/adr/0002-market-formats-settlement-rules.md | 7de414cb9a1f99f5ce9b41414dbebc8bd5cef179 |
| decisions/uxdr/0001-summary-as-filter.md | c2b0c9d50b80fe8f5c70a60a16e557c5b7de180b |
| epics/market-settlement-check/analytics-spec.md | dbe4b02907b83404ea4fe5632e9774c6a9f39532 |
| epics/market-settlement-check/criteria.json | 420b1274f819da1f103c0823b46a385957390611 |
| epics/market-settlement-check/release.json | b34b9bb9ebef4d72e0ff0654be15c213c2311b0b |
| epics/market-settlement-check/test-plan.md | 2534529ae359bb2eb4eb77c6ae831e26a7c5a835 |
| epics/market-settlement-check/ux/analysis.md | 656a3d5a90fd99ed1a9890882da42b76428d70a2 |
| epics/market-settlement-check/ux/flows.json | c9aa32cd97870eaedc069872df933b0de7c789f7 |
| epics/market-settlement-check/ux/keys.md | c2f620b1bfa2678f4eb44acebb615072745fb7cd |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.default.png | 0defb06a0b9b04b756933bbeef57d4288eff3923 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.empty.png | ad74237c967d0907b09f07ddffa0a522f48fb552 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.error.png | c111ebe89f919b51692a1c888b5a992ec406b6eb |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.loading.png | cfca7811281277d12b1b7d1c9c2c150bfe4bfe3e |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.md | 5731d616f4cfdd5b4f614b57f78ae5a3c4e9be95 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-02.default.png | 34bdd8a60070f38f7c97b794a556037ae4abbe92 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-02.detail.png | bef511d4601e37a9ba53168bc25ac69b3466b449 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-02.empty.png | 9639070b54fa8ccbf06e6be481e6db7b94b9f110 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-02.md | 51bcccde02dc24df97f76f9dabfb0cca25ea56af |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.default.png | 7aabb13d1c1048833fc9897aa95ed81255230214 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.done.png | 3851df2df71dddb9dcbd07e799f3c1ede826a550 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.error.png | 7f23ce7b1f9a5430057f61f3492d3d8c881cd493 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.md | 2087237e651fce9ef6e4ab623cff64243f5ad060 |
| epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.offline.png | 96a5a69b9a81bb40afe1a5cebafafac676a9c7e7 |
| epics/market-settlement-check/ux/screens/source.json | 62219722e902bf9982c6712b691a0d1329b8c314 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-01.default.dc.html | eacb33bfa0e53ee662d2eb39bfa811b901d710fc |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-01.empty.dc.html | 8256866ecda2751a71353358c2c5919ea0d56619 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-01.error.dc.html | 29d2c2a3f248803bb6eedc8b67a647c7ee7f2690 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-01.loading.dc.html | b7fdc7a16a3848b87f800ede12bd73b5adecb244 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-02.default.dc.html | 838254f00fdaac0599bc78f54d8495fbfab728bd |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-02.detail.dc.html | 9f9f2fb4191f77464397a354b3122e7c0fcfd247 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-02.empty.dc.html | 69c116cfc35e34e8c42800692735573f5ccde086 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-03.default.dc.html | 4dd9ece0249251ef23455ccc5869125c9f903b81 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-03.done.dc.html | 048130e7e99a1f4aa57bae2d84941d790e8f0fbe |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-03.error.dc.html | 71e874d91ba265cda5467d3a7a5c3a4acbdd3768 |
| epics/market-settlement-check/ux/screens/source/claude-design/UX-market-settlement-check-03.offline.dc.html | 8dedc142271cf044b2fce0c12a958d0b71b7b187 |
| epics/market-settlement-check/ux/screens/source/claude-design/canvas.json | 80cdecf076825e4a9af80fc34edf860553ab990c |
| epics/market-settlement-check/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-market-settlement-check-01 파일 올리기·열 확인

- 출처: `epics/market-settlement-check/ux/screens/UX-market-settlement-check-01.md` (승인 blob `5731d616f4cfdd5b4f614b57f78ae5a3c4e9be95`)
- decided-by: UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 파일 둘(예: 스마트스토어 주문, 스마트스토어 정산)이 인식된 뒤의 화면이다. 위에서부터 「올린 파일」 절(작은 끌어다 놓기 줄과 「파일 선택」, 파일 목록), 「열 확인」 절(설명 한 줄, 탭 둘, 주문 파일 항목 여섯 줄)이 있다. 파일 목록 항목은 파일 이름, 마켓·종류 이름표, 행 수, 빼기 버튼이다. 아래 고정 바에 「파일은 이 브라우저 밖으로 나가지 않습니다.」 와 활성 「대조 시작」 이 있다. 필수 항목이 모두 연결돼 있어 버튼이 눌린다(AC-market-settlement-check-001·005·009·010).

상태별 명세 `loading` 원문:

> 파일 읽기나 대조가 1초를 넘으면 본문 가운데에 처리 중 묶음을 보인다. 지금 단계 이름(「파일 읽는 중」·「주문 건별로 맞추는 중」·「결과 표 만드는 중」 가운데 하나), 진행률 막대(role=progressbar, aria-valuenow 0~100), 처리한 줄 수와 퍼센트가 있다. 아래에 네 단계(파일 읽기·열 연결 확인·주문 건별로 맞추기·결과 표 만들기)의 끝남·진행 중·기다리는 중을 글자로 보인다. 1초 안에 끝나면 이 상태를 거치지 않고 UX-market-settlement-check-02 로 바로 간다. 끝나면 UX-market-settlement-check-02 로 넘어간다(REQ-market-settlement-check-006, AC-market-settlement-check-014).

상태별 명세 `empty` 원문:

> 올린 파일이 없을 때다. 제목 「주문 파일과 정산 파일을 올려 주세요」, 한 줄 설명, 큰 끌어다 놓기 영역(아이콘, 「파일을 여기로 끌어다 놓으세요」, 주 버튼 「파일 선택」, 받는 것 한 줄), 「어떤 파일을 올리나요」 안내 세 줄, 파일이 브라우저 밖으로 나가지 않는다는 문장이 있다. 아래 바의 안내 문구와 비활성 「대조 시작」 이 다음 행동을 알린다. 한 종류만 올렸을 때도 같은 자리의 안내가 빠진 종류를 말하고 「대조 시작」 은 눌리지 않는다(AC-market-settlement-check-004). 데이터 행 0건 파일은 그 파일 옆에 「데이터 행이 없습니다.」 문구를 보이고 대조 대상에 넣지 않는다(AC-market-settlement-check-013, error 시안의 파일 옆 문구와 같은 자리).

상태별 명세 `error` 원문:

> 여러 오류를 한 장에 모은 시안이다.
>
> - 대조 시작 막음: 「대조 시작」 을 눌렀는데 마켓이 둘 이상이거나 정산일이 31일을 넘으면 본문 맨 위에 막음 안내(role=alert)를 띄우고 포커스를 그 안내로 옮긴다. 제목 「대조를 시작하지 못했습니다」, 이유와 고치는 법 한 문장, 마켓 섞임이면 다른 마켓 파일 이름 줄을 보인다(AC-market-settlement-check-007·008). 31일 검사는 열 연결 뒤 「대조 시작」 을 누를 때 한다.
> - 받지 않은 파일: 확장자가 XLSX·CSV 가 아니거나 개수 한도(주문 1개, 정산 5개)를 넘으면 파일을 목록에 넣지 않고 끌어다 놓기 줄 아래에 거절 문구와 받지 않은 파일 이름을 보인다(AC-market-settlement-check-002·003).
> - 읽지 못한 파일: 손상·암호·20MB 초과·데이터 행 0건이면 목록의 그 파일 줄에 마켓·종류 이름표 대신 원인과 고치는 법을 보인다. 다른 파일은 목록에 남는다(AC-market-settlement-check-012·013).
> - 형식 모름: 그 파일 줄에 「형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요.」 와 마켓 두 버튼, 종류 두 버튼을 보인다. 둘 다 고르면 그 파일이 인식된 것으로 바뀌고 열 확인 단계로 넘어간다(AC-market-settlement-check-006).
> - 필수 항목 빔: 열 선택이 「없음」 이거나 비면 아래 바 안내가 빠진 항목 이름을 말하고 「대조 시작」 은 눌리지 않는다(AC-market-settlement-check-011).

보이는 문구 절 원문:

> 「예시」 로 시작하는 자리의 문구는 시안에 넣은 예시 값이다. 실제 화면은 올린 파일의 열 이름·값으로 바뀐다. 코드 상수로 옮기지 않는다.
>
> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 정산 맞춤표 |
> | 빈 화면 제목 | 주문 파일과 정산 파일을 올려 주세요 |
> | 빈 화면 설명 | 두 파일을 주문 건별로 맞춰 미정산, 공제액 차이, 중복 정산, 주문 없는 정산을 찾습니다. |
> | 끌어다 놓기 영역(빈 화면) | 파일을 여기로 끌어다 놓으세요 |
> | 끌어다 놓기 줄(파일이 있을 때) | 파일을 더 끌어다 놓거나 |
> | 파일 선택 버튼 | 파일 선택 |
> | 받는 것 | XLSX·CSV 파일, 주문 파일 1개와 정산 파일 1~5개, 파일당 20MB까지 |
> | 파일 안내 제목 | 어떤 파일을 올리나요 |
> | 파일 안내 1 | 스마트스토어: 판매자센터에서 내려받은 주문 내역 파일과 정산 내역 파일 |
> | 파일 안내 2 | 쿠팡: WING 에서 내려받은 주문 목록 파일과 정산 내역 파일 |
> | 파일 안내 3 | 한 번에 마켓 하나, 정산일 31일 안의 파일을 맞춰 봅니다. |
> | 비전송 안내(빈 화면) | 파일은 이 브라우저 밖으로 나가지 않습니다. 서버에 올리지 않고 이 화면 안에서만 읽습니다. |
> | 비전송 안내(아래 바) | 파일은 이 브라우저 밖으로 나가지 않습니다. |
> | 올린 파일 절 제목 | 올린 파일 |
> | 마켓 이름표 | 스마트스토어 |
> | 마켓 이름표 | 쿠팡 |
> | 종류 이름표 | 주문 |
> | 종류 이름표 | 정산 |
> | 행 수 | {n}행 |
> | 파일 빼기 버튼 이름(aria-label) | 파일 빼기 |
> | 거절: 확장자 | XLSX 나 CSV 파일만 올릴 수 있습니다. 엑셀에서 XLSX 로 저장해 다시 올려 주세요. |
> | 거절: 주문 파일 개수 | 주문 파일은 하나만 올릴 수 있습니다. 먼저 올린 주문 파일을 빼고 다시 올려 주세요. |
> | 거절: 정산 파일 개수 | 정산 파일은 5개까지 올릴 수 있습니다. 필요 없는 정산 파일을 빼고 다시 올려 주세요. |
> | 받지 않은 파일 줄 | 받지 않은 파일: {파일 이름} |
> | 읽기 실패: 암호 | 암호가 걸린 파일이라 읽지 못했습니다. 암호를 풀고 다시 저장해 올려 주세요. |
> | 읽기 실패: 손상 | 파일을 읽지 못했습니다. 판매자센터나 WING 에서 다시 내려받아 올려 주세요. |
> | 읽기 실패: 크기 | 20MB 를 넘는 파일은 올릴 수 없습니다. 기간을 나눠 내려받아 올려 주세요. |
> | 읽기 실패: 빈 파일 | 데이터 행이 없습니다. 기간을 다시 골라 내려받아 주세요. |
> | 형식 모름 | 형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요. |
> | 직접 고르기: 마켓 | 스마트스토어 |
> | 직접 고르기: 마켓 | 쿠팡 |
> | 직접 고르기: 종류 | 주문 파일 |
> | 직접 고르기: 종류 | 정산 파일 |
> | 열 확인 제목 | 열 확인 |
> | 열 확인 설명 | 자동으로 연결했습니다. 앞 3행 값이 맞지 않으면 열을 바꿔 주세요. |
> | 탭: 주문 | 주문 파일 열 |
> | 탭: 정산 | 정산 파일 열 |
> | 항목 이름 | 주문번호 |
> | 항목 이름 | 상품주문번호 |
> | 항목 이름 | 비교 금액 |
> | 항목 이름 | 구매확정일 |
> | 항목 이름 | 주문 상태 |
> | 항목 이름 | 주문일 |
> | 항목 이름 | 정산일 |
> | 항목 이름표 | 필수 |
> | 항목 이름표 | 선택 |
> | 열 선택의 없음 | 없음 |
> | 미리보기 빈 칸 | (빈 칸) |
> | 예시: 주문번호 열 | 주문번호 |
> | 예시: 상품주문번호 열 | 상품주문번호 |
> | 예시: 주문 비교 금액 열 | 최종 상품별 총 주문금액 |
> | 예시: 구매확정일 열 | 구매확정일 |
> | 예시: 주문 상태 열 선택(열과 없음) | 주문상태 없음 |
> | 예시: 주문 파일 주문일 열 선택(열과 없음) | 주문일시 없음 |
> | 예시: 정산 비교 금액 열 | 정산예정금액 |
> | 예시: 정산일 열 | 정산완료일 |
> | 예시: 정산 파일 주문일 열 선택(열과 없음) | 주문일 없음 |
> | 대조 시작 안내: 파일 없음 | 주문 파일과 정산 파일을 올리면 대조를 시작할 수 있습니다. |
> | 대조 시작 안내: 정산 파일 없음 | 정산 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다. |
> | 대조 시작 안내: 주문 파일 없음 | 주문 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다. |
> | 대조 시작 안내: 필수 항목 빔 | 필수 항목을 연결해 주세요: {항목 이름} |
> | 예시: 대조 시작 안내 필수 항목 빔 | 필수 항목을 연결해 주세요: 정산일 |
> | 주 행동 | 대조 시작 |
> | 막음 제목 | 대조를 시작하지 못했습니다 |
> | 막음: 마켓 섞임 | 한 번에 마켓 하나만 대조합니다. 다른 마켓 파일을 빼고 다시 눌러 주세요. |
> | 막음: 마켓 섞임 파일 줄 | 다른 마켓 파일: {파일 이름} |
> | 막음: 31일 초과 | 정산일이 31일을 넘습니다. 정산 기간을 31일 안으로 줄여 다시 내려받아 주세요. |
> | 처리 단계 | 파일 읽는 중 |
> | 처리 단계 | 주문 건별로 맞추는 중 |
> | 처리 단계 | 결과 표 만드는 중 |
> | 처리 줄 수 | 정산 줄 {처리한 수} / {전체 수} |
> | 단계 목록 | 파일 읽기 |
> | 단계 목록 | 열 연결 확인 |
> | 단계 목록 | 주문 건별로 맞추기 |
> | 단계 목록 | 결과 표 만들기 |
> | 단계 상태 | 끝남 |
> (원문 83줄 가운데 앞 80줄만 옮겼다. 나머지는 출처 파일에 있다)

| UXKEY | 설명 |
|---|---|
| uxkey:ux.market_settlement_check.01.drop_zone | 파일 끌어다 놓는 영역(파일 선택 버튼을 품는 묶음) |
| uxkey:ux.market_settlement_check.01.file_pick | 파일 선택 버튼(파일 입력란의 보이는 라벨) |
| uxkey:ux.market_settlement_check.01.drop_error | 받지 않은 파일의 거절 문구(확장자·개수 한도). 목록에 넣지 않는다 |
| uxkey:ux.market_settlement_check.01.file_list | 올린 파일 목록. 항목마다 이름·마켓·종류·행 수 |
| uxkey:ux.market_settlement_check.01.file_remove | 파일 목록 항목의 빼기 버튼(항목마다) |
| uxkey:ux.market_settlement_check.01.file_error | 그 파일 옆 읽기 실패 문구(손상·암호·20MB 초과·빈 파일) |
| uxkey:ux.market_settlement_check.01.format_unknown | 형식을 알아보지 못했다는 문구 |
| uxkey:ux.market_settlement_check.01.pick_smartstore | 직접 고르기: 스마트스토어 |
| uxkey:ux.market_settlement_check.01.pick_coupang | 직접 고르기: 쿠팡 |
| uxkey:ux.market_settlement_check.01.pick_order | 직접 고르기: 주문 파일 |
| uxkey:ux.market_settlement_check.01.pick_settlement | 직접 고르기: 정산 파일 |
| uxkey:ux.market_settlement_check.01.col_map | 열 확인 단계 묶음 |
| uxkey:ux.market_settlement_check.01.tab_order | 열 확인 탭: 주문 파일 열 |
| uxkey:ux.market_settlement_check.01.tab_settlement | 열 확인 탭: 정산 파일 열 |
| uxkey:ux.market_settlement_check.01.map_order_no | 주문 파일 주문번호 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_order_item_no | 주문 파일 상품주문번호 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_order_amount | 주문 파일 비교 금액 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_order_confirm_date | 주문 파일 구매확정일 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_order_status | 주문 파일 주문 상태 열 선택(선택, 없음 가능) |
| uxkey:ux.market_settlement_check.01.map_order_date | 주문 파일 주문일 열 선택(선택, 없음 가능) |
| uxkey:ux.market_settlement_check.01.map_settle_order_no | 정산 파일 주문번호 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_settle_item_no | 정산 파일 상품주문번호 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_settle_amount | 정산 파일 비교 금액 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_settle_date | 정산 파일 정산일 열 선택(필수) |
| uxkey:ux.market_settlement_check.01.map_settle_order_date | 정산 파일 주문일 열 선택(선택, 없음 가능) |
| uxkey:ux.market_settlement_check.01.start_hint | 대조 시작 버튼 위 안내(빠진 파일 종류·빠진 필수 항목) |
| uxkey:ux.market_settlement_check.01.start_button | 대조 시작 버튼(주 행동) |
| uxkey:ux.market_settlement_check.01.block_notice | 대조 시작을 막은 안내 묶음(role=alert, 포커스가 옮겨 감) |
| uxkey:ux.market_settlement_check.01.block_reason | 막은 이유와 고치는 법 문장(마켓 섞임·31일 초과) |
| uxkey:ux.market_settlement_check.01.progress | 처리 중 표시 묶음(1초 넘을 때) |
| uxkey:ux.market_settlement_check.01.progress_step | 지금 단계 이름 |
| uxkey:ux.market_settlement_check.01.progress_bar | 진행률 막대(role=progressbar, aria-valuenow) |

### 5.2 UX-market-settlement-check-02 대조 결과 표·내려받기

- 출처: `epics/market-settlement-check/ux/screens/UX-market-settlement-check-02.md` (승인 blob `51bcccde02dc24df97f76f9dabfb0cca25ea56af`)
- decided-by: UXDR-0001
- `na:` 상태: loading, error, offline

상태별 명세 `default` 원문:

> 차이가 있는 결과다. 범위 줄(예: 「스마트스토어, 정산일 2026.10.01 ~ 2026.10.31」), 「차이 5건」, 시차 설명 한 줄, 요약 칸 여덟(「전체」 가 눌린 상태), 「결과 표」 제목과 「결과 CSV 내려받기」, 결과 표, 유료 기능 안내(제목 「여러 마켓 한 번에·지난달과 비교」, 설명, 「가격 보기」)가 있다. 요약 칸 하나를 누르면 그 분류 행만 남고 그 칸이 눌린 표시(primary 2px 테두리, aria-pressed)로 바뀐다(AC-market-settlement-check-015~025, 029).
>
> 근거 줄 시트(추가 상태 detail): 행의 「근거 보기」 를 누르면 아래에서 시트(role=dialog, aria-modal)가 올라오고 뒤는 어둡게 덮인다. 시트 머리에 「근거 줄」, 분류·묶음 키·차액, 「닫기」 가 있고 본문에 「주문 줄」(파일 이름, 행 번호, 원래 열 이름과 값)과 「정산 줄 {n}개」(줄마다 파일 이름, 행 번호, 원래 열 이름과 값)가 있다. 값은 원본 셀 문자열을 그대로 보인다. 「닫기」·ESC·덮개 누름으로 닫히고 포커스는 연 버튼으로 돌아간다. 주문 없는 정산 행은 「주문 줄」 절에 「주문 파일에 이 묶음 키가 없습니다.」 를 보인다(AC-market-settlement-check-027).

상태별 명세 `detail` 원문:

> default 의 근거 줄 시트를 연 모습이다. 내용은 default 절의 근거 줄 시트 설명과 같다.

상태별 명세 `empty` 원문:

> 차이 건수가 0 인 결과다. 「차이 0건」 아래에 확인 아이콘과 「차이가 없습니다.」, 정산 대기 건수를 말하는 한 줄을 보인다. 요약 칸·「결과 CSV 내려받기」·유료 기능 안내는 그대로 있다(AC-market-settlement-check-026). 시안은 「미정산」 칸을 고른 상태라 표 자리에 「고른 분류의 건이 없습니다.」 를 보인다. 건수 0인 어느 분류를 골라도 같다(AC-market-settlement-check-025).

보이는 문구 절 원문:

> 「예시」 로 시작하는 자리의 문구는 시안에 넣은 예시 값이다. 실제 화면은 대조 결과 숫자로 바뀐다. 코드 상수로 옮기지 않는다. 금액은 천 단위 쉼표와 「원」, 음수는 앞에 `-` 다.
>
> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 정산 맞춤표 |
> | 새로 대조 | 새로 대조 |
> | 범위 줄 | {마켓}, 정산일 {시작일} ~ {기준일} |
> | 차이 건수 | 차이 {n}건 |
> | 예시: 차이 건수 | 차이 5건 |
> | 예시: 차이 건수 0 | 차이 0건 |
> | 시차 설명 | 정산 대기와 대조 기간 밖은 시차로 설명돼 차이에 넣지 않았습니다. |
> | 차이 없음 | 차이가 없습니다. |
> | 차이 없음 보조 | 정산 대기 {n}건은 정산 예정일이 지난 뒤 다시 대조해 보세요. |
> | 요약 묶음 이름(aria-label) | 분류별 요약, 누르면 그 분류만 봅니다 |
> | 분류 이름 | 미정산 |
> | 분류 이름 | 공제액 차이 |
> | 분류 이름 | 중복 정산 |
> | 분류 이름 | 주문 없는 정산 |
> | 분류 이름 | 일치 |
> | 분류 이름 | 정산 대기 |
> | 분류 이름 | 대조 기간 밖 |
> | 분류 이름 | 전체 |
> | 요약 칸 | {분류 이름} {n}건 {금액}원 |
> | 예시: 미정산 칸 | 미정산 2건 -41,000원 |
> | 예시: 공제액 차이 칸 | 공제액 차이 2건 -1,200원 |
> | 예시: 중복 정산 칸 | 중복 정산 1건 20,000원 |
> | 예시: 주문 없는 정산 칸 | 주문 없는 정산 0건 0원 |
> | 예시: 일치 칸 | 일치 121건 2,640,300원 |
> | 예시: 정산 대기 칸 | 정산 대기 14건 312,000원 |
> | 예시: 대조 기간 밖 칸 | 대조 기간 밖 2건 38,500원 |
> | 예시: 전체 칸 | 전체 142건 |
> | 예시: 미정산 칸(차이 없음) | 미정산 0건 0원 |
> | 예시: 공제액 차이 칸(차이 없음) | 공제액 차이 0건 0원 |
> | 예시: 중복 정산 칸(차이 없음) | 중복 정산 0건 0원 |
> | 예시: 일치 칸(차이 없음) | 일치 128건 2,812,000원 |
> | 예시: 대조 기간 밖 칸(차이 없음) | 대조 기간 밖 0건 0원 |
> | 결과 표 제목 | 결과 표 |
> | 내려받기 | 결과 CSV 내려받기 |
> | 표 머리 | 분류 |
> | 표 머리 | 묶음 키 |
> | 표 머리 | 기대 금액 |
> | 표 머리 | 정산 금액 합 |
> | 표 머리 | 차액 |
> | 표 머리 | 정산 줄 |
> | 표 머리 | 근거 |
> | 정산 대기 차액 칸 | 남은 금액 {n}원 |
> | 근거 보기 | 근거 보기 |
> | 거른 결과 없음 | 고른 분류의 건이 없습니다. |
> | 시트 제목 | 근거 줄 |
> | 시트 요약 | {분류 이름}, 묶음 키 {키}, 차액 {금액}원 |
> | 시트 닫기 | 닫기 |
> | 주문 줄 절 | 주문 줄 |
> | 정산 줄 절 | 정산 줄 {n}개 |
> | 원본 위치 | {파일 이름}, {행 번호}행 |
> | 주문 없음 | 주문 파일에 이 묶음 키가 없습니다. |
> | 정산 줄 없음 | 이 주문의 정산 줄이 없습니다. |
> | 원본 안내 | 값은 올린 파일의 그 행을 그대로 옮겼습니다. |
> | 유료 안내 제목 | 여러 마켓 한 번에·지난달과 비교 |
> | 유료 안내 설명 | 스마트스토어와 쿠팡을 한 번에 맞추고 지난달 결과와 견줘 새로 생긴 차이만 봅니다. |
> | 유료 안내 링크 | 가격 보기 |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.market_settlement_check.02.new_reconcile | 새로 대조(파일 올리기로 돌아감) |
| uxkey:ux.market_settlement_check.02.diff_count | 차이 건수(미정산·공제액 차이·중복 정산·주문 없는 정산의 합) |
| uxkey:ux.market_settlement_check.02.no_diff | 차이가 없을 때 문구 |
| uxkey:ux.market_settlement_check.02.summary | 분류별 요약 묶음. 칸마다 거르기 버튼 |
| uxkey:ux.market_settlement_check.02.filter_all | 거르기: 전체(건수) |
| uxkey:ux.market_settlement_check.02.filter_matched | 요약·거르기: 일치(건수·금액 합) |
| uxkey:ux.market_settlement_check.02.filter_pending | 요약·거르기: 정산 대기(건수·남은 금액 합) |
| uxkey:ux.market_settlement_check.02.filter_out_of_window | 요약·거르기: 대조 기간 밖(건수·금액 합) |
| uxkey:ux.market_settlement_check.02.filter_unsettled | 요약·거르기: 미정산(건수·차액 합) |
| uxkey:ux.market_settlement_check.02.filter_deduction | 요약·거르기: 공제액 차이(건수·차액 합) |
| uxkey:ux.market_settlement_check.02.filter_duplicate | 요약·거르기: 중복 정산(건수·차액 합) |
| uxkey:ux.market_settlement_check.02.filter_orphan | 요약·거르기: 주문 없는 정산(건수·차액 합) |
| uxkey:ux.market_settlement_check.02.csv_download | 결과 CSV 내려받기 버튼 |
| uxkey:ux.market_settlement_check.02.result_table | 결과 표. 한 행이 주문 하나나 주문 없는 정산 줄 하나 |
| uxkey:ux.market_settlement_check.02.row_open | 결과 표 행의 근거 보기 버튼(행마다) |
| uxkey:ux.market_settlement_check.02.empty_filtered | 고른 분류에 행이 없을 때 표 자리 문구 |
| uxkey:ux.market_settlement_check.02.detail_panel | 근거 줄 시트(role=dialog). 주문 줄·정산 줄의 파일 이름·행 번호·원래 열 값 |
| uxkey:ux.market_settlement_check.02.detail_close | 근거 줄 시트 닫기 |
| uxkey:ux.market_settlement_check.02.upsell | 유료 기능 안내 묶음(upsell_impression 을 재는 요소) |
| uxkey:ux.market_settlement_check.02.upsell_pricing | 유료 기능 안내의 가격 보기 링크 |

### 5.3 UX-market-settlement-check-03 가격 안내·사전 등록

- 출처: `epics/market-settlement-check/ux/screens/UX-market-settlement-check-03.md` (승인 blob `2087237e651fce9ef6e4ab623cff64243f5ad060`)
- decided-by: UXDR-0001
- `na:` 상태: loading, empty

상태별 명세 `default` 원문:

> 빈 양식이다. 이메일 입력란(보이는 라벨 「이메일」, 자리 표시 「name@example.com」), 수집 동의 체크와 라벨, 활성 「사전 등록」 이 있다(AC-market-settlement-check-030).

상태별 명세 `error` 원문:

> 입력 오류다. 이메일이 꼴에 맞지 않으면 입력란 테두리를 alert 2px 로 바꾸고 아래에 원인과 고치는 법을, 동의가 없으면 체크 아래에 문구를 보인다. 첫 오류 필드로 포커스를 옮기고 각 문구는 aria-describedby 로 필드에 잇는다. 저장 요청은 보내지 않는다(AC-market-settlement-check-032). 저장 실패는 offline 절의 표시를 쓴다(연결이 있을 때 서버 오류로 실패해도 같은 문구와 「다시 시도」 다).

상태별 명세 `offline` 원문:

> 저장 실패다. 연결이 없거나 저장소가 실패하면 양식 안 「사전 등록」 자리에 실패 상자(role=alert)를 보인다. 원인과 다시 시도하는 법 한 문장, 주 버튼 「다시 시도」 가 있고 넣은 이메일과 동의 체크는 그대로 남는다. 연결이 돌아온 뒤 「다시 시도」 로 저장되면 done 으로 간다(REQ-market-settlement-check-015·017, AC-market-settlement-check-033).

상태별 명세 `done` 원문:

> 추가 상태. 저장 성공이다. 양식 자리에 확인 아이콘과 완료 문구(role=status), 등록한 이메일 한 줄을 보인다. 요금 상자와 돌아가기는 그대로 있다(AC-market-settlement-check-031).

보이는 문구 절 원문:

> 「예시」 로 시작하는 자리의 문구는 시안에 넣은 예시 값이다.
>
> | 자리 | 문구 |
> |---|---|
> | 돌아가기 | 결과로 돌아가기 |
> | 제목 | 여러 마켓 한 번에, 지난달과 비교 |
> | 제목 아래 | 매달 정산을 맞춰 보는 셀러를 위한 유료 기능입니다. |
> | 기능 1 이름 | 여러 마켓 한 번에 |
> | 기능 1 설명 | 스마트스토어와 쿠팡 파일을 함께 올려 한 번에 맞춥니다. |
> | 기능 2 이름 | 지난달과 비교 |
> | 기능 2 설명 | 지난달 결과와 견줘 새로 생긴 차이와 풀린 차이를 나눠 봅니다. |
> | 요금 | 월 9,900원 |
> | 출시 전 문장 | 유료 기능은 아직 출시 전이라 결제를 받지 않습니다. 사전 등록하면 출시 소식을 이메일로 먼저 알려 드립니다. |
> | 이메일 라벨 | 이메일 |
> | 이메일 자리 표시 | name@example.com |
> | 동의 라벨 | 출시 소식을 받기 위해 이메일을 모으는 데 동의합니다. 출시 알림 말고는 쓰지 않습니다. |
> | 주 행동 | 사전 등록 |
> | 이메일 꼴 오류 | 이메일 주소 꼴이 아닙니다. name@example.com 처럼 @ 와 도메인을 넣어 주세요. |
> | 이메일 빈칸 오류 | 이메일을 넣어 주세요. |
> | 동의 누락 오류 | 수집 동의에 체크해야 사전 등록할 수 있습니다. |
> | 저장 실패 | 저장하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요. 넣은 이메일은 그대로 있습니다. |
> | 다시 시도 | 다시 시도 |
> | 완료 | 사전 등록을 마쳤습니다. 유료 기능이 출시되면 등록한 이메일로 알려 드립니다. |
> | 예시: 등록한 이메일 | seller@example.com |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.market_settlement_check.03.back_to_result | 결과로 돌아가기 |
| uxkey:ux.market_settlement_check.03.price | 월 요금 |
| uxkey:ux.market_settlement_check.03.prelaunch_note | 출시 전·결제 없음 문장 |
| uxkey:ux.market_settlement_check.03.email_input | 이메일 입력란 |
| uxkey:ux.market_settlement_check.03.consent_check | 수집 동의 체크 |
| uxkey:ux.market_settlement_check.03.email_error | 이메일 꼴 오류 문구(입력란 아래) |
| uxkey:ux.market_settlement_check.03.consent_error | 동의 누락 오류 문구(체크 아래) |
| uxkey:ux.market_settlement_check.03.preregister_submit | 사전 등록 버튼(주 행동) |
| uxkey:ux.market_settlement_check.03.save_error | 저장 실패 문구 |
| uxkey:ux.market_settlement_check.03.retry | 다시 시도 버튼 |
| uxkey:ux.market_settlement_check.03.done_message | 사전 등록 완료 문구 |

### 5.4 UXDR-0001: 결과 요약 칸을 곧 분류 거르기로 쓰고 열 확인은 올리기와 한 화면에 둔다

- 출처: `decisions/uxdr/0001-summary-as-filter.md` (승인 blob `c2b0c9d50b80fe8f5c70a60a16e557c5b7de180b`)

Decision 절 원문:

> **결정**: 결과 화면의 분류별 요약 칸 여덟(차이 넷, 차이 아닌 셋, 전체)을 그대로 거르기 버튼으로 쓰고, 근거 줄은 아래에서 올라오는 시트로 보이며, 열 확인은 올리기와 같은 화면 아래 절에 주문·정산 탭 둘로 나눠 둔다.
>
> 부연:
>
> - 요약 칸 하나가 분류 이름, 건수, 금액 합을 보이고 누르면 그 분류만 표에 남는다(aria-pressed). 따로 거르기 줄을 두지 않는다.
> - 차이 넷을 앞줄에 두고 분류 이름 글자에 alert 색을 더한다. 색이 없어도 이름 글자로 구분된다.
> - 요약 칸 금액은 차이 넷은 차액 합, 일치는 정산 금액 합, 정산 대기는 남은 금액 합, 대조 기간 밖은 기대 금액 합이다(UX-market-settlement-check-02 1절).
> - 근거 줄은 표 행을 펼치는 대신 시트(role=dialog)로 보인다. 원래 열 이름과 값이 행마다 다섯~여섯 쌍이라 표 안에 펼치면 가로 스크롤 안에서 읽기 어렵다.
> - 「대조 시작」 은 UX-market-settlement-check-01 아래 고정 바에 늘 두고 조건이 모자라면 비활성과 안내 문구로 이유를 말한다.
> - 시각 방향은 Product 루트 DESIGN.md(통장 면: 흰 바탕, 인쇄 잉크 청록 주 행동, tabular 숫자)를 따른다.

### 5.5 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `5afa8ecedadbe90cc770a0381e991ba222680978`)

원문:

> # 정산 맞춤표 DESIGN.md
>
> 정산 맞춤표(market-settlement-check) 제품 디자인의 정본이다. S3 디자이너가 썼고 화면 설계 스냅샷(`epics/market-settlement-check/ux/`)과 구현이 이 값을 따른다.
>
> ## 1. 개요
>
> 은행 통장 정리 면처럼 금액이 주인공인 화면이다. 흰 바탕에 금액 열을 오른쪽 맞춤 tabular 숫자로 세우고 통장 인쇄 잉크 같은 짙은 청록 하나를 주 행동에만 쓴다. 분류는 색이 아니라 이름표 글자로 가른다. 말투는 짧은 합니다체로 숫자와 다음 행동만 말한다.
>
> 하지 말 것: 큰 숫자 히어로와 그라데이션, 같은 크기 둥근 카드 격자, 제목 위 작은 라벨, 장식용 모노스페이스, 차이를 빨강·초록 색만으로 가르기.
>
> ## 2. 색 역할
>
> | 이름 | hex | 역할 |
> |---|---|---|
> | canvas | #FFFFFF | 바탕. 통장 면처럼 흰 종이 |
> | surface | #EEF3F1 | 올린 면. 요약 칸, 표 머리, 비활성 버튼 바탕 |
> | ink | #15201D | 전경. 본문과 금액. 청록 기운이 든 잉크색 |
> | ink-muted | #4A5954 | 보조 전경. 설명 문장, 미리보기 값, 입력란 테두리 |
> | primary | #0A6B57 | 주 행동. 「대조 시작」·「사전 등록」 바탕, 포커스 링, 고른 거르기 테두리 |
> | alert | #A3271D | 오류 문장과 차이 분류 이름표 글자. 혼자 쓰지 않고 늘 글자와 함께 |
>
> 구분선 `rule`(#D3DCD9)은 장식 선이라 대비를 요구하지 않는다. 컨트롤 경계는 ink-muted 를 쓴다.
>
> 라이트 쌍의 잰 대비(WCAG 2 상대 휘도로 계산):
>
> | 전경 / 바탕 | 대비 | 기준 |
> |---|---|---|
> | ink / canvas | 16.7:1 | 본문 4.5 이상 |
> | ink / surface | 14.9:1 | 본문 4.5 이상 |
> | ink-muted / canvas | 7.4:1 | 본문 4.5 이상 |
> | ink-muted / surface | 6.6:1 | 본문 4.5 이상, 비활성 버튼 글자 |
> | on-primary(#FFFFFF) / primary | 6.5:1 | 본문 4.5 이상 |
> | primary / canvas (포커스 링·고른 테두리) | 6.5:1 | 컨트롤 경계 3 이상 |
> | ink-muted / canvas (입력란 테두리) | 7.4:1 | 컨트롤 경계 3 이상 |
> | alert / canvas | 7.3:1 | 본문 4.5 이상 |
> | alert / surface | 6.5:1 | 본문 4.5 이상 |
>
> 다크 쌍(뒤집지 않고 따로 골랐다. 면 높이는 dark-canvas 위에 dark-surface 를 올린다):
>
> | 전경 / 바탕 | 대비 | 기준 |
> |---|---|---|
> | dark-ink #E6EEEB / dark-canvas #101816 | 15.3:1 | 본문 4.5 이상 |
> | dark-ink-muted #A9B8B3 / dark-canvas | 8.8:1 | 본문 4.5 이상 |
> | dark-ink-muted / dark-surface #1A2421 | 7.7:1 | 본문 4.5 이상 |
> | dark-on-primary #0B1A16 / dark-primary #4CC3A6 | 8.2:1 | 본문 4.5 이상 |
> | dark-primary / dark-canvas (포커스 링) | 8.3:1 | 컨트롤 경계 3 이상 |
> | dark-alert #F08A80 / dark-canvas | 7.4:1 | 본문 4.5 이상 |
>
> 다크에서도 주 행동이 가장 먼저 보이는지는 구현 뒤 실화면으로 다시 본다.
>
> ## 3. 서체
>
> - 가족 하나: IBM Plex Sans KR. 대체 스택은 Apple SD Gothic Neo, Noto Sans KR, system-ui, sans-serif.
> - 역할: 제목(20px 600), 절 제목(16px 600), 본문(16px 400), 보조(14px 400), 이름표(12px 600), 요약 숫자(24px 600).
> - 숫자는 모든 자리에서 `font-variant-numeric: tabular-nums` 로 쓰고 금액 열은 오른쪽 맞춤한다. 금액은 천 단위 쉼표와 「원」, 음수는 앞에 `-` 를 붙인다.
> - 굵기는 400 과 600 두 단계만 쓴다. 한글 자간은 0 이고 줄바꿈은 `word-break: keep-all` 이다.
>
> ## 4. 단계 토큰
>
> | 토큰 | 값 |
> |---|---|
> | 글자 크기 | 12 · 14 · 16 · 20 · 24 px |
> | 여백 | 4 · 8 · 12 · 16 · 24 · 32 px (4 단위) |
> | radius | 이름표 4, 컨트롤 6, 패널 8, 시트 위 모서리 12 px. 자식 ≤ 부모 |
> | 그림자 | 아래에서 올라오는 시트에만: `0 -1px 2px rgba(21,32,29,.08), 0 -8px 24px rgba(21,32,29,.12)`. 다른 면은 그림자 없이 구분선이나 surface 로 가른다 |
> | 아이콘 | 20px, 선 1.75px, 한 세트(선 아이콘) |
> | 컨트롤 높이 | 44px 이상(버튼·입력란·거르기). 웹 포인터 대상 24px 이상 |
> | 포커스 | primary 2px 바깥선, 2px 띄움 |
> | 화면 틀 | 시안 390×844. 데스크톱은 본문 최대 폭 960px 가운데 정렬, 결과 표는 표 상자 안에서만 가로 스크롤 |
>
> ## 5. 기본값 반증
>
> 항목마다 「비슷한 요청이면 똑같이 나올 기본값인가」 를 묻고 바꾼 것을 적는다(`references/ui-quality.md` 4절).
>
> - 바탕: 처음 떠오른 것은 따뜻한 크림 바탕과 세리프 제목(장부·회계 주제의 흔한 흐름)이었다. 2절 흔적이라 버리고 통장 면의 흰 종이와 인쇄 잉크 청록으로 다시 골랐다.
> - 주 행동 색: 핀테크 기본값인 밝은 파랑(#2563EB 근처)을 버렸다. 교체 시험에서 아무 SaaS 에 그대로 옮겨도 어색하지 않았다. 통장 도장·인쇄선 색에서 온 짙은 청록 #0A6B57 로 바꿨다.
> - 차이 표시: 빨강/초록 짝으로 일치·차이를 가르는 것이 기본값이다. 색각 차이에서 구분되지 않아 버렸다. 분류 이름표 글자(「미정산」·「공제액 차이」)를 늘 쓰고 alert 는 차이 넷의 이름표 글자에만 더한다.
> - 요약: 큰 숫자 + 작은 라벨 + 포인트 색 히어로 지표 틀이 기본값이었다. 요약 칸을 곧 분류 거르기 버튼으로 합쳐 숫자마다 할 일(그 분류만 보기)을 붙였고 크기는 24px 하나만 쓴다.
> - 카드: 분류 일곱을 같은 둥근 카드 격자로 놓는 키트를 버렸다. 차이 넷과 나머지 셋을 절 제목으로 묶고 구분선 목록으로 놓았다.
> - 서체: 시스템 기본(Pretendard 류)으로 두면 숫자 폭이 들쭉날쭉한 경우가 있다. 숫자 꼴이 고르고 tabular 를 지원하는 IBM Plex Sans KR 하나로 정했다. 모노스페이스는 금액이 숫자라도 장식 흔적으로 읽혀 쓰지 않았다.
> - 버튼 문구: 「확인」·「Submit」 단독과 끝 화살표 대신 행동을 말하는 문구(「대조 시작」·「결과 CSV 내려받기」·「사전 등록」)를 쓴다.
> - 예시 숫자: 시안의 건수·금액·주문번호는 실제 데이터가 아닌 예시다. 화면 명세 보이는 문구 표에서 「예시」 로 표시하고 코드 상수로 옮기지 않는다.
