# TASK-3 작업 맥락

- 화면 명세 원문(상태별 명세·보이는 문구·Key): `brief.md` 5.1절(UX-01). 3절 문구 표는 brief 에 앞 80줄만 있다. 빠진 마지막 세 줄은 아래 4절에 옮겼다.
- UXDR-0001 결정: `brief.md` 5.4절. DESIGN.md(색·서체·토큰): `brief.md` 5.5절.
- 시그니처: `context/TASK-0a.md`. TC 원문: `context/TASK-0b.md`(TC-001~007·009·011~014).
- 파일 읽기 규칙: `context/TASK-1.md`.

## 1. 화면 상태와 경로(ADR-0001 2.1·2.3 원문 요지)

- 올린 파일·열 연결·대조 결과·지금 거르기는 루트 레이아웃의 `ReconcileSessionProvider` 메모리에만 둔다. localStorage·IndexedDB·서버 어디에도 저장하지 않는다.
- 「대조 시작」 → `/result` 는 `router.replace` 다.
- 화면 요소에는 Key 를 `data-ux-key` 속성 값으로 그대로 단다(`data-ux-key="ux.market_settlement_check.01.start_button"`). 반복 요소(`file_remove`·`file_error`)는 항목마다 같은 값을 단다.
- 시각 토큰은 DESIGN.md 를 Tailwind 테마 변수로 옮긴다(canvas → `--background`, ink → `--foreground`, rule → `--border`, primary → `--primary`·`--primary-foreground`, ink-muted → `--muted-foreground`, focus → `--ring`). UI 부품은 shadcn/ui 를 `apps/web/components/ui/` 에 복사해 쓴다.
- 페이지가 열리면 바로 워커를 하나 띄운다. 파일 읽기와 대조는 모두 이 워커에서 돈다. 화면 스레드는 진행 메시지만 받는다.
- 화면은 대조 요청 뒤 1초가 지나도 끝나지 않았을 때만 처리 중 묶음을 보인다.
- 첫 진입 뒤 `/result`·`/pricing` 을 `router.prefetch` 로 미리 받는다. 서비스 워커는 두지 않는다.
- 진행률 막대는 `role="progressbar"` 와 `aria-valuenow`(0~100 정수), 막음 안내는 `role="alert"`·`tabindex="-1"` 이다.

## 2. 진입·닫힘(UX-01 1·5절)

- 데스크톱(1280px)에서는 본문을 최대 960px 가운데에 두고 파일 목록과 열 확인을 같은 순서로 쌓는다. 375px 에서도 가로 넘침이 없다.
- 열 확인 단계는 주문 파일과 정산 파일이 하나 이상 인식된 뒤 파일 목록 아래에 나타난다. 「주문 파일 열」·「정산 파일 열」 탭으로 나눠 한 번에 한 파일의 항목만 보인다. 항목 줄마다 항목 이름, 필수·선택 이름표, 연결 열 선택, 그 열의 앞 3행 값이 있다. 선택 항목의 열 선택에는 「없음」 이 있다.
- 「대조 시작」 → 대조가 끝나면 UX-02(replace). 브라우저 뒤로 가기·창 닫기는 올린 파일을 버린다.
- 받지 않은 파일(확장자·개수)은 목록에 넣지 않고 끌어다 놓기 줄 아래에 문구를, 읽지 못한 파일(손상·암호·크기·빈 파일)은 목록 줄에 문구를 단다.

## 3. Key 동작 메모(UX-01 4절)

- `drop_zone`: 파일을 놓으면 받아 인식한다. 키보드 사용자는 안의 「파일 선택」 을 쓴다.
- `file_pick`: 파일 입력란(여러 개, .xlsx·.csv)을 연다.
- `drop_error`: 다음에 받은 파일이 정상이면 사라진다.
- `pick_*`: aria-pressed 로 고름을 보인다. 마켓과 종류를 모두 고르면 인식 완료.
- `tab_order`·`tab_settlement`: role=tab.
- `map_*`: 바꾸면 그 줄의 앞 3행 값이 바뀐다. `map_order_status`·`map_order_date`·`map_settle_order_date` 는 「없음」 가능.
- `start_hint`: 빠진 파일 종류나 빠진 필수 항목이 있을 때만 보인다.
- `progress_step`: aria-live polite.

## 4. brief 에서 잘린 문구(UX-01 3절 끝 세 줄)

| 자리 | 문구 |
|---|---|
| 단계 상태 | 진행 중 |
| 단계 상태 | 기다리는 중 |
| 처리 안내 | 파일은 이 브라우저 안에서만 처리합니다. |
