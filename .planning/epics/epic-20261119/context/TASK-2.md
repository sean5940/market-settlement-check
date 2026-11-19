# TASK-2 작업 맥락

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 상류 문서에서 글자 그대로 옮긴 사본이다. 6절 시그니처와 「시험이 관측하는 약속」 은 `context/TASK-0a.md` 2절, 화면 요지(상태별 명세·UXDR)와 DESIGN.md 사본은 `brief.md` 4절에 있다.

| 사본 | 원본(Product 경로) | git_blob |
|---|---|---|
| 1절 결정 | `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md` 2.2·2.3·2.4 | `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e` |
| 2절 화면 명세 | `epics/epic-20261119/ux/screens/UX-epic-20261119-01.md` 1절·3절·4절, `UX-epic-20261119-02.md` 1절 | `a5868cfad0360097975b8233923117f0290cc5ed`, `8ff80e3daabe002118325469261c3edc08e3b845` |
| 3~4절 TC | `epics/epic-20261119/test-plan.md` 1절·2절·3절 | `50ef4dac0c615649a5a7fa76ac217b99feecbdf3` |
| 5절 SEO | `epics/epic-20261119/prd.md` 5절, `epics/epic-20261119/release.json` | `a4560cfa7be0e535c65f3adea098e672404043f0`, `46e22841a51661330712cefa37f7413d6c28d85c` |

## 1. 결정(ADR-0003 원문 발췌)

### 2.2 첫 화면(`/`)

- `SiteHeader` 가 서비스 이름 「정산 맞춤표」 를 `h1`(`data-ux-key="ux.epic_20261119.01.service_title"`)으로 그린다. `/` 와 `/result` 가 이 머리 바를 쓰고 두 페이지 모두 `h1` 은 이것 하나다. 올리기 구획 제목과 결과 예시 제목은 `h2` 다. `/pricing` 의 머리줄은 바꾸지 않는다.
- 설명 한 문장(`lead`)과 결과 예시(`SampleResult`)는 올린 파일이 0개일 때만 그린다. 둘 다 빌드된 정적 HTML 본문에 들어간다(파일 0개가 빌드 때 상태다).
- 결과 예시의 금액과 뜻 문장은 `lib/sample-result.ts` 의 `SAMPLE_ROWS` 한 곳에 화면 명세 3절 값 그대로 문자열로 둔다. 분류 이름은 `CATEGORY_LABELS` 에서 읽는다. `SAMPLE_ROWS` 는 `SampleResult` 만 가져다 쓰고 `lib/reconcile/**`·결과 표·CSV 는 가져오지 않는다(DESIGN.md 5절 예시 숫자 예외).
- 끌어다 놓기 안내 문구(`drop_hint`)·점선 테두리·올리기 아이콘은 DOM 에 두되 `lg` 미만에서 `display: none` 이다(Tailwind `hidden lg:block` 꼴). 끌어다 놓기 동작(drop 이벤트)은 모든 폭에서 그대로다. 기준점은 Tailwind 기본 `lg`(1024px) 하나다.
- `lg` 부터 머리 바와 본문이 같은 960px 틀(가운데, 좌우 안쪽 여백 16px)을 쓰고 설명 문장 아래를 2단으로 나눈다. 960px 는 테마 토큰(`--container-frame`)으로 두고 임의 값 클래스를 쓰지 않는다. `h1` 과 `lead` 는 자기 좌우 여백을 두지 않아 두 요소의 왼쪽 끝 좌표가 같다.

### 2.3 다크 구분선

- 구분선 테마 변수(`--border`)의 다크 값을 DESIGN.md `dark-rule`(#2C3935) 하나로 둔다. 머리 바 아래 선·결과 예시 표의 줄 사이 선·동의 띠 위 선·행동 바 위 선·요금 상자 테두리가 이 변수만 쓴다. `globals.css` 와 테마 파일에 DESIGN.md 에 없는 색을 두지 않는다(`ui_lint` `design_color_drift` 0건).
- 다크 전환 방식(배포본의 방식)은 바꾸지 않는다.

### 2.4 지표와 배포(발췌)

- 검색 노출: `/` 의 정적 HTML 본문에 서비스 이름 `h1`·설명 문장·결과 예시 표가 더해진다. 경로·제목 태그·설명 태그·sitemap·robots·llms.txt·JSON-LD 를 만드는 주체는 ADR-0001 2.6 그대로이고 바꾸지 않는다. 스모크는 랜딩 `/` 와 `/pricing` 을 본다.
- 응답·저장 타입에 필수 칸을 더하지 않는다. `UploadedFile`·`ReconcileResult`·`AnalyticsEvent`·사전 등록 문서는 그대로라 앞 에픽 인수 테스트의 통째 비교에 영향이 없다.

Risks(원문 발췌): 「예시」 금액이 다른 모듈로 새어 실제 결과로 읽힌다 → `SAMPLE_ROWS` 를 가져오는 파일이 `sample-result.tsx` 하나인지 리뷰에서 보고 「예시」 이름표를 Key 로 시험한다.

N절(원문 발췌): 화면 명세와 키 레지스트리는 대조 결과 화면을 「경로 `/`」 의 화면으로 적었지만 ADR-0001 2.1 의 경로는 `/result` 다. 경로는 바꾸지 않고 `/` 와 `/result` 가 같은 `SiteHeader` 를 쓰게 해 두 화면에서 `service_title` Key 가 같은 꼴로 보이게 했다.

## 2. 화면 명세(UX-epic-20261119-01 원문 발췌)

1절 목적과 진입 경로:

- 스크롤 전 첫 화면(375×667, 동의 띠가 떠 있을 때)에 두는 것: 머리 바의 서비스 이름 「정산 맞춤표」(h1), 설명 한 문장, 올리기 구획의 제목과 「파일 선택」 버튼. 결과 예시는 같은 페이지 바로 아래에 이어진다.
- 좁은 폭(1024px 미만) 순서: 머리 바 → 설명 한 문장 → 올리기 구획(제목, 「파일 선택」, 받는 것, 비전송 안내) → 결과 예시 → 「어떤 파일을 올리나요」 안내 → 행동 바(안내 문구와 「대조 시작」).
- 좁은 폭에서는 끌어다 놓기 안내 문구·점선 테두리·올리기 아이콘을 보이지 않는다. 올리기 구획은 surface 면이고 「파일 선택」 이 구획 너비를 채운다. 파일이 있을 때의 「파일을 더 끌어다 놓거나」 문구도 좁은 폭에서는 보이지 않는다. 끌어다 놓기 동작 자체는 없애지 않는다.
- 폭 1280: 머리 바와 본문이 같은 960px 틀(가운데 정렬, 좌우 안쪽 여백 16px)을 써 서비스 이름과 본문 첫 구획의 왼쪽 기준선이 같다. 설명 한 문장(최대 폭 640px) 아래를 2단(단 사이 32px)으로 나눈다. 왼쪽 단은 점선 올리기 구획(끌어다 놓기 안내 포함)과 「어떤 파일을 올리나요」, 오른쪽 단은 결과 예시다. 남는 면이 없도록 두 단이 스크롤 전 화면(1280×800)에 통째로 들어가고 그 아래에 행동 바가 본문 흐름으로 놓인다. 2단과 끌어다 놓기 안내는 1024px(Tailwind `lg`)부터다.
- 서비스 이름 머리줄은 이 페이지의 하나뿐인 h1 이다. 올리기 구획 제목과 결과 예시 제목은 h2 다. 경로·제목 태그·설명 태그는 바꾸지 않는다.
- 다크 모드: 구분선(머리 바 아래 선, 결과 예시 표의 줄 사이 선, 동의 띠 위 선, 행동 바 위 선)은 DESIGN.md 의 `dark-rule` 값 하나로 그린다. 결과 예시 표의 굵은 윗선과 아랫선은 dark-ink 다. 시안은 라이트만 그렸다.

2절 상태별 명세(`default`·`empty` 원문은 `brief.md` 4.1 에 있다). `loading`: 처리 중 표시는 이 증분이 바꾸지 않는다. `error`: 거절·읽기 실패·막음 안내의 문구와 자리는 이 증분이 바꾸지 않는다.

3절 보이는 문구(원문):

「예시」 로 시작하는 자리의 숫자는 결과 예시 표에 고정으로 보이는 예시 값이다. 화면에 「예시」 이름표와 함께만 보이고 실제 대조 결과와 섞지 않는다(DESIGN.md 5절 예시 숫자 줄).

| 자리 | 문구 |
|---|---|
| 서비스 이름 머리줄 | 정산 맞춤표 |
| 설명 한 문장 | 스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다. |
| 올리기 구획 제목 | 주문 파일과 정산 파일을 올려 주세요 |
| 끌어다 놓기 안내(폭 1024px 이상만) | 파일을 여기로 끌어다 놓으세요 |
| 파일 선택 버튼 | 파일 선택 |
| 받는 것 | XLSX·CSV 파일, 주문 파일 1개와 정산 파일 1~5개, 파일당 20MB까지 |
| 비전송 안내 | 파일은 이 브라우저 밖으로 나가지 않습니다. 서버에 올리지 않고 이 화면 안에서만 읽습니다. |
| 결과 예시 제목 | 대조하면 이렇게 나옵니다 |
| 결과 예시 이름표 | 예시 |
| 결과 예시 표 머리 | 분류 |
| 결과 예시 표 머리 | 기대 금액 |
| 결과 예시 표 머리 | 정산 금액 합 |
| 결과 예시 표 머리 | 차액 |
| 결과 예시 분류 이름 | 미정산 |
| 결과 예시 분류 이름 | 공제액 차이 |
| 결과 예시 분류 이름 | 중복 정산 |
| 결과 예시 분류 이름 | 주문 없는 정산 |
| 결과 예시 뜻: 미정산 | 주문은 있는데 정산이 들어오지 않았습니다. |
| 결과 예시 뜻: 공제액 차이 | 정산 금액이 기대 금액과 다릅니다. |
| 결과 예시 뜻: 중복 정산 | 같은 주문이 두 번 정산됐습니다. |
| 결과 예시 뜻: 주문 없는 정산 | 정산은 있는데 주문 파일에 그 주문이 없습니다. |
| 예시: 미정산 줄(기대 금액, 정산 금액 합, 차액) | 23,000 0 -23,000 |
| 예시: 공제액 차이 줄 | 18,000 17,500 -500 |
| 예시: 중복 정산 줄 | 20,000 40,000 20,000 |
| 예시: 주문 없는 정산 줄 | - 12,000 12,000 |
| 파일 안내 제목 | 어떤 파일을 올리나요 |
| 파일 안내 1 | 스마트스토어: 판매자센터에서 내려받은 주문 내역 파일과 정산 내역 파일 |
| 파일 안내 2 | 쿠팡: WING 에서 내려받은 주문 목록 파일과 정산 내역 파일 |
| 파일 안내 3 | 한 번에 마켓 하나, 정산일 31일 안의 파일을 맞춰 봅니다. |
| 대조 시작 안내: 파일 없음 | 주문 파일과 정산 파일을 올리면 대조를 시작할 수 있습니다. |
| 비전송 안내(행동 바) | 파일은 이 브라우저 밖으로 나가지 않습니다. |
| 주 행동(행동 바) | 대조 시작 |

4절 요소와 Key(원문 발췌):

| 요소 | UXKEY | 동작 |
|---|---|---|
| 서비스 이름 머리줄 | uxkey:ux.epic_20261119.01.service_title | 머리 바의 h1. 경로 `/` 의 모든 상태에서 보인다. 눌리지 않는다 |
| 설명 한 문장 | uxkey:ux.epic_20261119.01.lead | 올린 파일이 없을 때만 보인다 |
| 끌어다 놓기 안내 | uxkey:ux.epic_20261119.01.drop_hint | 폭 1024px 이상에서만 보인다. 그 미만에서는 화면에 그리지 않는다 |
| 결과 예시 구획 | uxkey:ux.epic_20261119.01.sample | 올린 파일이 없을 때만 보인다. 고정된 보기라 눌리지 않는다 |
| 「예시」 이름표 | uxkey:ux.epic_20261119.01.sample_label | 결과 예시 제목 옆에 늘 함께 보인다 |
| 예시 분류 이름: 미정산 | uxkey:ux.epic_20261119.01.sample_unsettled | 예시 표의 줄 머리(th scope=row) |
| 예시 분류 이름: 공제액 차이 | uxkey:ux.epic_20261119.01.sample_deduction | 같다 |
| 예시 분류 이름: 중복 정산 | uxkey:ux.epic_20261119.01.sample_duplicate | 같다 |
| 예시 분류 이름: 주문 없는 정산 | uxkey:ux.epic_20261119.01.sample_orphan | 같다 |

N절(원문 발췌): 결과 예시의 금액은 결과 표의 열 뜻과 맞춘 값이다. 차액은 정산 금액 합에서 기대 금액을 뺀 값이고 주문 없는 정산의 기대 금액 칸은 「-」 다.

UX-epic-20261119-02 1절(원문 발췌): 머리 바의 서비스 이름은 경로 `/` 의 h1 이다(파일 올리기 화면과 같은 요소). 「새로 대조」 는 그 오른쪽에 그대로 있다. 폭 1280: 이 증분은 넓은 폭 구성을 바꾸지 않는다. 앞 명세대로 머리 바와 본문이 960px 틀 한 단이다.

## 3. integration 공통 절차와 TC-001·002·003·007·008(테스트 계획 원문)

integration 공통 절차:

- 동의 상태는 `addInitScript` 로 localStorage `msc-consent` 를 정한다. 「동의 전」 은 그 키를 두지 않는 것이다.
- hydration 을 기다린다. 동의 전이면 `[data-sdlc-consent=accept]` 가 보일 때까지, 동의 뒤면 `앞:01.start_button` 이 보일 때까지다.
- 「보인다」 는 Playwright 의 visible(계산된 `display`·`visibility`, 크기 0 아님)이고 「스크롤 전 화면 안」 은 `window.scrollY` 가 0 일 때 사각형이 뷰포트(0~너비, 0~높이) 안에 통째로 든 것이다.
- 고정 요소 집합 F 는 속성이 아니라 동작으로 구한다. 계산된 `position` 이 `fixed` 나 `sticky` 이고 보이는 요소 가운데 문서를 100px 스크롤해도 `getBoundingClientRect()` 가 그대로인 것이고, 그런 조상이 있는 요소는 뺀다. 문서가 스크롤되지 않으면 `fixed` 인 것만 든다. 덮는 높이는 F 의 사각형 가운데 뷰포트 안에 든 부분의 높이 합이다.
- 「가리지 않는다」 는 대상 요소의 사각형이 F 의 어느 사각형과도 겹치는 넓이가 0 인 것이다.

`앞:NN.<element>` 는 앞 에픽 Key `ux.market_settlement_check.NN.<element>`, 접두 없는 이름은 이 에픽 Key `ux.epic_20261119.01.<element>` 다.

### TC-epic-20261119-001 좁은 폭 스크롤 전 화면에 서비스 이름·설명·파일 선택이 띠에 가리지 않고 보인다
verifies: AC-epic-20261119-001; oracle: integration

- 전제: 뷰포트 375×667, 동의 전, 올린 파일 없음.
- 동작: `/` 를 열고 스크롤하지 않는다.
- 관측 결과: `service_title` 이 `h1` 이고 글자가 「정산 맞춤표」 다. 문서의 `h1` 은 하나다. `lead` 의 글자가 「스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다.」 다. `service_title`·`lead`·`앞:01.file_pick` 셋이 모두 보이고 스크롤 전 화면 안에 있으며 F 에 가리지 않는다. F 는 비어 있지 않다(동의 띠가 떠 있다).

### TC-epic-20261119-002 결과 예시 하나 안에 「예시」 이름표와 네 분류 이름이 보인다
verifies: AC-epic-20261119-002; oracle: integration

- 전제: 뷰포트 375×667, 동의 전, 올린 파일 없음.
- 동작: `/` 를 열고 페이지 끝까지 스크롤한 뒤 `sample` 을 화면에 들인다.
- 관측 결과: `sample` 이 문서에 하나이고 그 안에 글자 「대조하면 이렇게 나옵니다」 가 있다. `sample` 의 자손으로 `sample_label`(글자 「예시」)과 `sample_unsettled`(「미정산」)·`sample_deduction`(「공제액 차이」)·`sample_duplicate`(「중복 정산」)·`sample_orphan`(「주문 없는 정산」)이 있고 다섯 요소를 차례로 화면에 들이면 각각 보이며 F 에 가리지 않는다. 네 분류 요소는 `th` 이고 `scope` 가 `row` 다. `sample` 의 보이는 글자에 명세 3절의 예시 값 「23,000」·「17,500」·「40,000」·「12,000」 이 있다.

### TC-epic-20261119-003 좁은 폭에는 끌어다 놓기 문구가 없고 파일 선택으로 올린 파일 이름이 목록에 보인다
verifies: AC-epic-20261119-003; oracle: integration

- 전제: 뷰포트 375×667, 동의 전, 올린 파일 없음. 고정 파일 `fmix-order.xlsx`(4절).
- 동작: `/` 를 연다. `앞:01.file_pick` 을 눌러 열리는 파일 선택 창(`filechooser` 이벤트)에 `fmix-order.xlsx` 를 준다.
- 관측 결과: 파일을 고르기 전 `document.body.innerText` 에 「끌어다」 가 없고 `drop_hint` 는 보이지 않는다. 파일을 고른 뒤 `앞:01.file_list` 에 「fmix-order.xlsx」 가 보이고 그때도 `document.body.innerText` 에 「끌어다」 가 없다. 파일을 고른 뒤에는 `lead` 와 `sample` 이 문서에 없다(설명 문장과 결과 예시는 파일 0개일 때만 그린다. ADR-0003 2.2).

### TC-epic-20261119-007 넓은 폭 스크롤 전 화면에 올리기 영역과 결과 예시가 함께 있고 왼쪽 기준선이 맞는다
verifies: AC-epic-20261119-007; oracle: integration

- 전제: 뷰포트 1280×800, 동의 전, 올린 파일 없음.
- 동작: `/` 를 열고 스크롤하지 않는다.
- 관측 결과: `앞:01.drop_zone` 과 `sample` 이 보이고 두 사각형이 스크롤 전 화면 안에 통째로 들며 F 에 가리지 않는다. 두 사각형의 아래 끝 가운데 큰 값이 480 보다 크다. `service_title` 과 `lead` 의 `getBoundingClientRect().left` 차의 절댓값이 1 이하다. `drop_hint` 가 보이고 글자가 「파일을 여기로 끌어다 놓으세요」 다(넓은 폭 안내는 그대로).

### TC-epic-20261119-008 다크 모드에서 동의 띠 위 구분선 색이 DESIGN.md 의 dark-rule 값이다
verifies: AC-epic-20261119-008; oracle: integration

- 전제: 뷰포트 375×667, 색 구성표 다크(Playwright `colorScheme: 'dark'`), 동의 전.
- 동작: `/` 를 연다.
- 관측 결과: `consent_band` 의 계산된 `border-top-color` 가 `rgb(44, 57, 53)`(DESIGN.md `dark-rule` #2C3935)이고 `border-top-width` 가 0 이 아니다. `service_title` 을 품은 머리 바(`header`)의 계산된 `border-bottom-color` 도 같은 값이다.
- AC 의 「`ui_lint` `design_color_drift` 0건」 은 시험이 아니라 하네스 게이트가 본다(N절).

TC-008 의 `consent_band` 는 TASK-1 이 Key 와 위 구분선을 단 동의 띠다. 이 task 는 머리 바(`header`)의 아래 구분선을 맡는다.

## 4. 회귀 보존 TC-009(테스트 계획 3절 원문)

셋 모두 지금 배포본에서 green 인 동작만 관측하므로 `baseline: green` 이다. 이 셋은 앞 에픽의 Key·속성과 ADR-0001 6절 함수만 쓴다.

### TC-epic-20261119-009 첫 화면에서 파일을 받으면 file_upload 가 파일마다 한 번 나간다
oracle: widget; baseline: green; observes: EVT-epic-20261119-01

- 전제: `UploadPage` 를 세션 공급자 안에서 렌더한다. `track` 은 대역이다. 고정 파일 `fmix-order.xlsx`.
- 동작: 렌더 직후를 본다. `useReconcileSession().addFiles([fmix-order.xlsx])` 를 부르고 끝나기를 기다린다.
- 관측 결과: 렌더 직후 `track` 호출이 0번이다. 파일을 받은 뒤 `앞:01.file_list` 에 「fmix-order.xlsx」 가 있고 `track` 이 정확히 한 번 불리며 인자가 `{ name: 'file_upload', params: { file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' } }` 다.

회귀 보존(테스트 계획 5절 원문 발췌): 앞 에픽의 인수 테스트 전부가 그대로 green 이어야 한다. 특히 볼 것: TC-market-settlement-check-001(끌어다 놓기 올리기. 끌어다 놓기 동작은 모든 폭에서 남는다), 041(375·1280 폭 가로 넘침 없음). `UploadPage`·`ConsentBanner`·`PricingPage` 를 고치는 task 는 CIC-0002 와 로컬 게이트에서 TC-009~011 이 green 인 채로 끝나야 한다.

## 5. SEO 와 배포(원문)

spec 5절: 검색 노출은 지금처럼 허용하고 경로·제목 태그·설명 태그를 바꾸지 않으며, 첫 화면의 서비스 이름 머리줄을 그 페이지의 하나뿐인 최상위 제목(h1)으로 둔다.

release.json(발췌): `build.command` 는 `npm --prefix apps/web ci && npm --prefix apps/web run build`, `build.output_dir` 는 `apps/web/out`, `service_name` 은 「정산 맞춤표」 다. 스모크는 `/` 에서 글자 「대조하면 이렇게 나옵니다」(TC-epic-20261119-002), `/pricing` 에서 「사전 등록」(TC-epic-20261119-006)을 본다. 결과 예시 제목이 빌드된 `out/index.html` 의 정적 본문에 그 글자 그대로 있어야 한다.

## 6. Source 현황(2026-11-19 에픽 루트에서 확인)

- `apps/web/app/page.tsx` 의 `UploadPage` 는 `_upload/upload-screen.tsx` 의 `UploadScreen` 과 JSON-LD script 를 그린다. 화면 본체는 `upload-screen.tsx` 다.
- `upload-screen.tsx`: 빈 화면은 `<main className="mx-auto … max-w-content …">` 안에 `h1` 「주문 파일과 정산 파일을 올려 주세요」, 설명 `p` 「두 파일을 주문 건별로 맞춰 미정산, 공제액 차이, 중복 정산, 주문 없는 정산을 찾습니다.」, `DropZone`, 「어떤 파일을 올리나요」, 비전송 안내, `StartBar` 순이다. 파일이 있으면 `h1` 「올린 파일」 과 작은 `DropZone`·`FileList`·`ColMap` 이다. 처리 중에는 `ProgressPanel` 만 든 `main` 을 돌려준다(`progress-panel.tsx` 의 제목이 `h1` 이다).
- `drop-zone.tsx`: 큰 꼴은 점선 테두리·올리기 아이콘·`p` 「파일을 여기로 끌어다 놓으세요」·`파일 선택` label(Key `01.file_pick`, 안에 `input[type=file]` 하나)·받는 것 문구다. 작은 꼴은 점선 줄에 `p` 「파일을 더 끌어다 놓거나」 와 `파일 선택` 이다. 두 꼴 모두 바깥 요소가 Key `01.drop_zone` 과 drop 처리기를 가진다.
- `app/result/_result/result-view.tsx`: `<header>` 안 `p` 「정산 맞춤표」 와 「새로 대조」 버튼(Key `02.new_reconcile`), `h1` 에 Key `02.diff_count`(「차이 N건」).
- `globals.css` 의 `--container-content: 60rem`(`max-w-content`)이 지금 본문 틀이다. TASK-0a 가 `--container-frame: 60rem` 을 더했다(`max-w-frame`).
- 깨질 단위 시험: `apps/web/app/__tests__/upload-page.test.tsx` 147행(`h1` 글자), 148행(옛 설명 문장), 149·172·179행(끌어다 놓기 문구. jsdom 은 `display` 를 계산하지 않아 `textContent` 에는 남는다), 396·666행(`h1` 하나).
- ADR 2.2 의 `CATEGORY_LABELS` 라는 이름은 `apps/web/app`·`lib`·`components` 에서 찾지 못했다(task 2절 참고).
