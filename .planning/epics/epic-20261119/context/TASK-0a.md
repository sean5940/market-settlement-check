# TASK-0a 작업 맥락

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 상류 문서에서 글자 그대로 옮긴 사본이다. 정본은 출처 파일이다. 이 task 는 2절 시그니처 스텁만 쓴다. 3~7절(테스트 계획·UX Key)은 스텁이 무엇에 쓰일지 보는 참고용이고 시험은 QA task TASK-0d 가 쓴다(`context/TASK-0d.md`).

| 사본 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2절 공개 API 시그니처 | `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md` 6절 | `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e` |
| 3~6절 테스트 계획 | `epics/epic-20261119/test-plan.md` 머리말·1절·2절·3절·4절·5절 | `50ef4dac0c615649a5a7fa76ac217b99feecbdf3` |
| 7절 UX Key | `epics/epic-20261119/ux/keys.md` 2절 | `3bc41c5db3b87a3e6fb9b38a367e6675a5fe7138` |

## 1. Source 현황(2026-11-19 에픽 루트에서 확인)

- 화면 본체는 `apps/web/app/_upload/upload-screen.tsx` 이고 `app/page.tsx` 의 `UploadPage` 가 그것을 감싼다. 하네스 `renderApp('upload')` 는 `@/app/page` 의 default 를 그린다.
- 동의 띠는 `apps/web/components/consent-banner.tsx`, 행동 바는 `apps/web/app/_upload/start-bar.tsx`(Key `ux.market_settlement_check.01.start_button` 을 품는다. 지금 바깥 요소는 `div` 다).
- `apps/web/playwright.config.ts`: `testDir: 'e2e'`, `testMatch: '**/*.spec.ts'`, `workers: 1`, `webServer` 가 `npx serve out` 으로 정적 빌드를 `http://127.0.0.1:3000` 에 띄운다. 빌드는 설정 밖에서 먼저 한다.
- 앞 에픽 Playwright 도우미 `apps/web/e2e/acceptance/helpers.ts` 의 `test` 는 `msc-consent` 를 `denied` 로 미리 넣는다. 이 에픽 시험은 그것을 쓰지 않는다.
- 고정 파일 생성기 `apps/web/test/acceptance/fixtures/build-fixtures.ts` 가 `fmixOrderXlsx()`·`fmixSettleCsv()` 를 낸다. widget 하네스 `apps/web/test/acceptance/harness.tsx` 가 `renderApp`·`trackMock`·`submitMock`·`makeFile`·`must` 와 `vi.mock` 팩토리를 낸다.

## 2. 공개 API 시그니처(ADR-0003 6절 원문)

경로는 Source 저장소 기준이다. TypeScript 이고 이 에픽이 더하거나 바꾸는 내보내기만 적는다. 여기 없는 것은 ADR-0001·ADR-0002 6절 그대로다.

```text
apps/web/lib/analytics.ts                                               // 더함. 기존 내보내기는 그대로
  export function subscribeConsent(listener: (state: ConsentState) => void): () => void   // setConsent 뒤에 불린다. 돌려주는 함수로 구독을 끊는다

apps/web/lib/use-consent.ts
  export type ConsentView = ConsentState | 'pending'                    // pending 은 localStorage 를 읽기 전
  export function useConsentState(): ConsentView

apps/web/lib/bottom-fixed.ts
  export const BOTTOM_FIXED_ATTR: 'data-bottom-fixed'
  export type BottomFixedKind = 'consent' | 'action-bar'
  export const BOTTOM_FIXED_HEIGHT_VAR: '--bottom-fixed-h'
  export function isActionBarFixed(state: ConsentView): boolean         // granted·denied 만 true
  export function useBottomFixedHeight(ref: React.RefObject<HTMLElement | null>, active: boolean): void  // active 면 높이(px)를 documentElement 의 변수에 쓴다. 아니면 0px

apps/web/components/consent-banner.tsx                                  // 바꿈
  export function ConsentBanner(): JSX.Element | null                   // unset 일 때만 그린다. role="region" aria-label="분석 쿠키 동의"
                                                                        // data-ux-key="ux.epic_20261119.01.consent_band" data-bottom-fixed="consent"
                                                                        // 수락: data-ux-key="ux.epic_20261119.01.consent_accept" data-sdlc-consent="accept"
                                                                        // 거절: data-ux-key="ux.epic_20261119.01.consent_reject" data-sdlc-consent="reject"

apps/web/components/action-bar.tsx
  export function ActionBar(props: { children: React.ReactNode }): JSX.Element  // footer. 고정일 때만 data-bottom-fixed="action-bar"

apps/web/components/site-header.tsx
  export function SiteHeader(props: { action?: React.ReactNode }): JSX.Element  // h1 data-ux-key="ux.epic_20261119.01.service_title". action 은 「새로 대조」 자리

apps/web/lib/sample-result.ts
  export type SampleCategory = 'unsettled' | 'deduction' | 'duplicate' | 'orphan'
  export interface SampleRow { category: SampleCategory; expected: string; settledSum: string; diff: string; meaning: string }
  export const SAMPLE_ROWS: readonly SampleRow[]                        // 네 줄. 값은 UX-epic-20261119-01 3절 「예시」 줄 그대로

apps/web/components/sample-result.tsx
  export function SampleResult(): JSX.Element                           // section data-ux-key="ux.epic_20261119.01.sample"
                                                                        // 이름표 data-ux-key="ux.epic_20261119.01.sample_label"
                                                                        // 줄 머리(th scope="row") data-ux-key="ux.epic_20261119.01.sample_<unsettled|deduction|duplicate|orphan>"

apps/web/app/page.tsx                                                   // 바꿈. 시그니처는 그대로
  export default function UploadPage(): JSX.Element                     // 설명 문장 p data-ux-key="ux.epic_20261119.01.lead"
                                                                        // 끌어다 놓기 안내 data-ux-key="ux.epic_20261119.01.drop_hint" (lg 미만 display: none)

apps/web/app/globals.css                                                // 바꿈
  body { padding-bottom: var(--bottom-fixed-h, 0px) }
  html { scroll-padding-bottom: var(--bottom-fixed-h, 0px) }
  --border: 라이트 #D3DCD9(rule), 다크 #2C3935(dark-rule)
  --container-frame: 960px
```

시험이 관측하는 약속:

- 고정 요소는 `[data-bottom-fixed]` 로 찾는다. 이 속성이 있는 요소는 계산된 `position` 이 `fixed` 이고 문서에 하나 이하다. 덮는 높이는 그 요소 `getBoundingClientRect().height` 의 합이다.
- 「보인다」 는 계산된 `display`·`visibility` 와 뷰포트 안 사각형으로 판정한다(Playwright 의 visible). `drop_hint` 는 `lg` 미만에서 DOM 에 있지만 보이지 않는다. AC-epic-20261119-003 의 「끌어다」 는 보이는 글자(`innerText`)로 본다.
- 앞 에픽 Key 는 그대로다: 파일 선택 `ux.market_settlement_check.01.file_pick`, 올리기 영역 `ux.market_settlement_check.01.drop_zone`, 파일 목록 `ux.market_settlement_check.01.file_list`, 대조 시작 `ux.market_settlement_check.01.start_button`, 사전 등록 `ux.market_settlement_check.03.preregister_submit`.
- AC-epic-20261119-007 의 왼쪽 끝 좌표는 `service_title` 과 `lead` 의 `getBoundingClientRect().left` 다. 올리기 영역은 `drop_zone`, 결과 예시는 `sample` 의 사각형이다.
- AC-epic-20261119-008 의 구분선 색은 다크 색 구성표에서 `consent_band` 의 계산된 `border-top-color` 로 본다. 기대값은 `rgb(44, 57, 53)`(#2C3935)이다.
- 동의 상태는 localStorage `msc-consent`(`granted`·`denied`, 없으면 unset)로 미리 정할 수 있다.

## 3. 테스트 계획 머리말과 1절 범위와 전략(원문)

lite 경로(ADR-0028) S3 에서 QA 가 쓴다. 입력은 spec(`prd.md`), UXDR-0002, 화면 명세 셋, UX Key 레지스트리, ADR-0003 6절 시그니처와 「시험이 관측하는 약속」, analytics-spec 이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄에 링크 줄을 둔다. `verifies` 는 AC 만 가리킨다(이 spec 에 NFR 이 없다).
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. Playwright 는 `test('TC-epic-20261119-001 ...', ...)`, vitest 는 `it('TC-epic-20261119-009 ...', ...)` 다.
device_manual TC 는 없다. 모든 TC 를 자동 시험으로 관측할 수 있어 사람 서명과 `phase: post_deploy` 가 필요 없다.
TC-001~008 은 이 에픽이 새로 만드는 요소(Key·속성·배치)를 관측해 작성 task 직후 red 다. TC-009~011 은 이미 배포된 지표 이벤트가 그대로 나는지 보는 TC 라 쓰자마자 green 이고 `baseline: green` 을 단다. 이 셋은 앞 에픽이 정한 Key·속성·함수만 쓰고 이 에픽의 새 요소를 관측하지 않는다.

승인된 AC 8개를 같은 번호 TC(001~008)가 한 줄씩 덮는다. 009~011 은 analytics-spec 의 이벤트 넷이 이 에픽이 고치는 컴포넌트에서 그대로 나는지 보는 회귀 보존 TC 다.

| oracle | 도구와 자리 | 돌리는 CI 체크(ADR-0003 7절) | 무엇을 본다 |
|---|---|---|---|
| integration | Playwright(chromium), `apps/web/e2e/epic-20261119/` | CIC-0004 `npx playwright test e2e/epic-20261119`(비필수) | 정적 빌드 `out/` 을 띄우고 뷰포트 375×667·1280×800 에서 요소의 보임·사각형·계산된 스타일을 잰다(ADR-0003 6절 「시험이 관측하는 약속」) |
| widget | vitest(jsdom), `apps/web/test/regression/epic-20261119/` | CIC-0002 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(필수, 로컬 게이트와 같은 명령) | 앞 에픽이 만든 페이지·컴포넌트를 렌더해 `track` 호출 기록과 gtag 설정을 본다 |

- 화면 요소는 `data-ux-key` 로 찾는다. 이 에픽 Key 는 `ux.epic_20261119.01.*`, 앞 에픽 Key 는 `ux.market_settlement_check.NN.*` 그대로다. 아래에서는 앞 조각을 줄여 `service_title`, `앞:01.file_pick` 처럼 적는다.
- 보이는 문구는 UX-epic-20261119-01 3절 문구를 그대로 비교한다. 동의 띠의 세 문구는 「배포본이 다르면 배포본을 따른다」 고 했으므로 글자를 비교하지 않고 `data-sdlc-consent` 속성과 Key 로만 찾는다.

integration 공통 절차:

- 동의 상태는 `addInitScript` 로 localStorage `msc-consent` 를 정한다. 「동의 전」 은 그 키를 두지 않는 것이다.
- hydration 을 기다린다. 동의 전이면 `[data-sdlc-consent=accept]` 가 보일 때까지, 동의 뒤면 `앞:01.start_button` 이 보일 때까지다.
- 「보인다」 는 Playwright 의 visible(계산된 `display`·`visibility`, 크기 0 아님)이고 「스크롤 전 화면 안」 은 `window.scrollY` 가 0 일 때 사각형이 뷰포트(0~너비, 0~높이) 안에 통째로 든 것이다.
- 고정 요소 집합 F 는 속성이 아니라 동작으로 구한다. 계산된 `position` 이 `fixed` 나 `sticky` 이고 보이는 요소 가운데 문서를 100px 스크롤해도 `getBoundingClientRect()` 가 그대로인 것이고, 그런 조상이 있는 요소는 뺀다. 문서가 스크롤되지 않으면 `fixed` 인 것만 든다. 덮는 높이는 F 의 사각형 가운데 뷰포트 안에 든 부분의 높이 합이다. 이렇게 하면 구현이 `data-bottom-fixed` 를 빠뜨려도 PRD 1절의 고정 요소 뜻대로 잰다.
- 「가리지 않는다」 는 대상 요소의 사각형이 F 의 어느 사각형과도 겹치는 넓이가 0 인 것이다.

## 4. 테스트 케이스 TC-001~008(테스트 계획 2절 원문)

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

### TC-epic-20261119-004 동의 전 세 화면에서 고정 요소는 동의 띠 하나이고 133px 이하만 덮는다
verifies: AC-epic-20261119-004; oracle: integration

- 전제: 뷰포트 375×667, 동의 전. 고정 파일 `fmix-order.xlsx`·`fmix-settle.csv`.
- 동작: (가) `/` 를 연다. (나) `앞:01.file_pick` 으로 두 파일을 올린다. (다) `앞:01.start_button` 을 화면에 들여 눌러 `/result` 로 간다. (라) 새 문서로 `/pricing` 을 연다. 네 지점마다 스크롤 위치 맨 위와 맨 아래에서 잰다.
- 관측 결과: 네 지점 모두 F 의 원소가 하나이고 그 요소가 `consent_band`(또는 그 조상·자손 관계의 같은 띠)이며 덮는 높이가 133px 이하다. `[data-bottom-fixed]` 요소는 문서에 하나이고 값이 `consent`, 계산된 `position` 이 `fixed` 다. (가)(나)에서 `앞:01.start_button` 을 품은 `footer` 의 계산된 `position` 은 `fixed` 도 `sticky` 도 아니고 `data-bottom-fixed` 속성이 없다. (다)(라)의 문서에는 `[data-bottom-fixed="action-bar"]` 가 없다.
- 덧붙여 보는 것(동의를 고른 뒤에도 쌓이지 않는다): localStorage `msc-consent` 를 `denied` 로, 다시 `granted` 로 두고 `/` 를 열면 두 경우 모두 `consent_band` 가 문서에 없고 `[data-bottom-fixed]` 요소가 하나이며 값이 `action-bar`, 계산된 `position` 이 `fixed` 이고 `앞:01.start_button` 을 품는다(ADR-0003 2.1 `isActionBarFixed`). `document.documentElement` 의 `--bottom-fixed-h` 값이 그 요소 높이를 올림한 정수(px)와 같다.

### TC-epic-20261119-005 동의 띠 안에 수락·거절 버튼이 둘 다 보이고 각각 44px 이상이다
verifies: AC-epic-20261119-005; oracle: integration

- 전제: 뷰포트 375×667, 동의 전.
- 동작: `/` 를 연다.
- 관측 결과: `consent_band` 가 보이고 그 자손으로 `consent_accept`(`data-sdlc-consent="accept"`)와 `consent_reject`(`data-sdlc-consent="reject"`)가 하나씩 있다. 두 버튼이 보이고 사각형이 뷰포트 안에 통째로 들며 `getBoundingClientRect().height` 가 각각 44 이상이다. 두 버튼의 사각형은 서로 겹치지 않는다.

### TC-epic-20261119-006 가격 안내의 사전 등록 버튼이 띠와 겹치지 않고 뷰포트 안에 통째로 보인다
verifies: AC-epic-20261119-006; oracle: integration

- 전제: 뷰포트 375×667, 동의 전.
- 동작: `/pricing` 을 연다. (가) `앞:03.preregister_submit` 을 `scrollIntoViewIfNeeded` 로 화면에 들인다. (나) `window.scrollTo(0, document.documentElement.scrollHeight)` 로 문서 끝까지 내린다.
- 관측 결과: (가)(나) 모두 버튼이 보이고 글자가 「사전 등록」 이며 사각형이 뷰포트(0~375, 0~667) 안에 통째로 들고 F 에 가리지 않는다. F 는 비어 있지 않다. (나)에서 버튼의 아래 끝이 F 의 위 끝보다 위다. `document.documentElement` 의 `--bottom-fixed-h` 값(px)이 `[data-bottom-fixed]` 요소 높이를 올림한 정수와 같고 `body` 의 계산된 `padding-bottom` 이 그 값이다.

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

## 5. 회귀 보존 TC-009~011(테스트 계획 3절 원문)

이 spec 에 NFR 이 없다. 이 절에는 지표 이벤트가 이 에픽이 고치는 컴포넌트에서 그대로 나는지 보는 widget TC 셋을 둔다. 하네스는 4절이다.
셋 모두 지금 배포본에서 green 인 동작만 관측하므로 `baseline: green` 이다. 이 에픽의 AC 는 이벤트를 다루지 않아(spec 4절은 「그대로 쓴다」 만 정한다) `verifies` 를 두지 않고 `observes` 로 이벤트만 잇는다. 동작을 바꾸는 AC 는 TC-001~008 이 red-first 로 본다.
이 셋은 앞 에픽의 Key·속성(`ux.market_settlement_check.NN.*`, `data-sdlc-consent`)과 ADR-0001 6절 함수만 쓴다. 이 에픽의 Key·`data-bottom-fixed`·`subscribeConsent`·`SAMPLE_ROWS` 를 가져오거나 찾지 않는다. 그래야 구현 전에도 뒤에도 green 이다.

### TC-epic-20261119-009 첫 화면에서 파일을 받으면 file_upload 가 파일마다 한 번 나간다
oracle: widget; baseline: green; observes: EVT-epic-20261119-01

- 전제: `UploadPage` 를 세션 공급자 안에서 렌더한다. `track` 은 대역이다. 고정 파일 `fmix-order.xlsx`.
- 동작: 렌더 직후를 본다. `useReconcileSession().addFiles([fmix-order.xlsx])` 를 부르고 끝나기를 기다린다.
- 관측 결과: 렌더 직후 `track` 호출이 0번이다. 파일을 받은 뒤 `앞:01.file_list` 에 「fmix-order.xlsx」 가 있고 `track` 이 정확히 한 번 불리며 인자가 `{ name: 'file_upload', params: { file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' } }` 다.

### TC-epic-20261119-010 동의 띠에서 수락하면 gtag 설정이 한 번 불려 page_view 가 나갈 수 있다
oracle: widget; baseline: green; observes: EVT-epic-20261119-03

- 전제: 실제 `@/lib/analytics` 모듈을 쓴다. 측정 ID 는 앞 에픽 TC-market-settlement-check-052 와 같은 방법으로 시험 값 `G-TESTEPIC01` 을 둔다. localStorage 는 비어 있다. `ConsentBanner` 를 렌더한다.
- 동작: 렌더 직후를 본다. `[data-sdlc-consent=accept]` 를 누른다.
- 관측 결과: 누르기 전 `[data-sdlc-consent=accept]` 와 `[data-sdlc-consent=reject]` 가 하나씩 있고 문서에 `googletagmanager` 를 src 로 가진 script 가 없으며 `window.dataLayer` 에 `config` 항목이 없다. 누른 뒤 `getConsent()` 가 `'granted'` 이고 localStorage `msc-consent` 가 `granted` 다. 그 script 가 하나 생기고 `window.dataLayer` 에 첫 두 값이 `'config'`, `'G-TESTEPIC01'` 인 항목이 하나 있으며 그 항목의 설정에 `send_page_view: false` 가 없다(GA4 가 `config` 때 `page_view` 를 자동으로 낸다). 두 버튼이 문서에서 사라진다.

### TC-epic-20261119-011 가격 안내가 열리면 pricing_view 가, 사전 등록 저장이 성공하면 preregister_submit 이 한 번씩 나간다
oracle: widget; baseline: green; observes: EVT-epic-20261119-04, EVT-epic-20261119-02

- 전제: `@/lib/analytics` 는 `track` 만 대역으로 바꾸고 나머지는 실제 함수다. `@/lib/preregister` 의 `submitPreregistration` 은 `{ ok: true }` 를 내는 대역이다. `PricingPage` 를 렌더한다.
- 동작: 렌더 직후를 본다. `앞:03.email_input` 에 `seller@example.com` 을 넣고 `앞:03.consent_check` 를 체크한 뒤 `앞:03.preregister_submit` 을 누른다.
- 관측 결과: 렌더 직후 `track` 이 `{ name: 'pricing_view', params: {} }` 로 한 번 불렸다. 누른 뒤 `submitPreregistration` 이 `seller@example.com` 으로 한 번 불리고 `track` 이 `{ name: 'preregister_submit', params: {} }` 로 한 번 더 불려 호출이 모두 두 번이다. 어느 호출의 `params` 에도 `seller@example.com` 이 없다.

## 6. 실행 환경과 회귀 보존(테스트 계획 4절·5절 원문)

테스트 루트:

- integration: `apps/web/e2e/epic-20261119/`(Playwright chromium). 설정은 앞 에픽이 둔 QA 소유 `apps/web/playwright.config.ts` 이고 `webServer` 가 정적 빌드 `out/` 을 띄운다. 뷰포트와 색 구성표는 시험마다 `test.use` 로 정한다. CI 는 ADR-0003 7절 CIC-0004(`npx playwright test e2e/epic-20261119`)가 돌린다. 사전 등록을 저장하지 않아 Firestore 에뮬레이터가 필요 없다.
- widget: `apps/web/test/regression/epic-20261119/`(vitest, 환경 jsdom). 설정은 앞 에픽의 QA 소유 `apps/web/vitest.config.ts`·`apps/web/vitest.setup.ts` 이고 하네스는 `apps/web/test/acceptance/harness.tsx` 를 가져다 쓴다(하네스 파일은 옮기지 않는다). CI 는 ADR-0003 7절이 그대로 둔 필수 체크 CIC-0002(`npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`)가 돌리고 로컬 게이트의 같은 명령도 돌린다. 경로에 `acceptance` 가 없어 그 제외에 걸리지 않는다. `vitest.config.ts` 의 `include` 가 `test/regression/**` 를 잡지 못하면 QA 가 그 설정에 더한다.

고정할 도구 판: Node 22, vitest·@testing-library/react·jsdom·@playwright/test 는 `apps/web/package-lock.json` 으로 고정하고 Playwright chromium 은 그 판이 받는 브라우저다.

widget 하네스(앞 에픽 테스트 계획 4절 그대로): `vi.mock('@/lib/reconcile/client')` 로 파일 읽기를 같은 스레드에서 돌리고 `vi.mock('next/navigation')` 으로 `useRouter` 대역을 둔다. 페이지는 `ReconcileSessionProvider` 안에서 렌더한다. TC-009·011 은 `vi.mock('@/lib/analytics')` 로 `track` 만 대역으로 바꾸고 TC-010 은 실제 모듈을 쓴다. `ResizeObserver` 가 jsdom 에 없으면 setup 에서 빈 대역을 전역에 둔다(구현 뒤 `ConsentBanner` 의 `useBottomFixedHeight` 가 쓴다. 대역이 있어도 구현 전 동작은 달라지지 않는다).

고정 파일: 앞 에픽 생성기(`apps/web/test/acceptance/fixtures/build-fixtures.ts`)가 만드는 F-MIX `fmix-order.xlsx`·`fmix-settle.csv` 만 쓴다. 새 고정 파일은 없다. F-MIX 는 스마트스토어 주문 8행이라 `order_rows_bucket` 이 `0-99` 다.

회귀 보존:

- 앞 에픽의 인수 테스트 전부(`TC-market-settlement-check-001`~`055` 의 자동 TC, CIC-0003)가 그대로 green 이어야 한다. 이 에픽은 대조 기능·지표 이벤트·문구를 바꾸지 않는다.
- 특히 볼 것: TC-market-settlement-check-001(끌어다 놓기 올리기. 끌어다 놓기 동작은 모든 폭에서 남는다), 041(375·1280 폭 가로 넘침 없음), 052(동의 전에는 GA4 를 넣지 않는다. 띠의 배치만 바뀌고 동작은 그대로다), 039(요청에 파일 내용 없음), 030·031(가격 안내와 사전 등록).
- 앞 에픽 통합 TC 는 `msc-consent` 를 `denied` 로 두고 돈다. 그 상태에서는 행동 바가 아래에 고정되므로(ADR-0003 2.1) 그 시험들의 전제가 바뀌지 않는다.
- 필수 체크 CIC-0001·CIC-0002 의 단위 시험도 그대로 green 이어야 한다.
- 이 계획의 TC-009~011(`baseline: green`)이 이 에픽 몫의 회귀 보존 시험이다. `UploadPage`·`ConsentBanner`·`PricingPage` 를 고치는 task 는 CIC-0002 와 로컬 게이트에서 이 셋이 green 인 채로 끝나야 한다.

## 7. UX Key 레지스트리(ux/keys.md 2절 원문)

| UXKEY | 화면 UX ID | 설명 |
|---|---|---|
| uxkey:ux.epic_20261119.01.service_title | UX-epic-20261119-01 | 서비스 이름 머리줄. 경로 `/` 의 하나뿐인 h1 |
| uxkey:ux.epic_20261119.01.lead | UX-epic-20261119-01 | 무엇을 얻는지 알리는 설명 한 문장(파일이 없을 때) |
| uxkey:ux.epic_20261119.01.drop_hint | UX-epic-20261119-01 | 끌어다 놓기 안내 문구. 폭 1024px 이상에서만 보인다 |
| uxkey:ux.epic_20261119.01.sample | UX-epic-20261119-01 | 결과 예시 구획(제목·「예시」 이름표·예시 표를 품는 묶음) |
| uxkey:ux.epic_20261119.01.sample_label | UX-epic-20261119-01 | 결과 예시의 「예시」 이름표 |
| uxkey:ux.epic_20261119.01.sample_unsettled | UX-epic-20261119-01 | 결과 예시 표의 분류 이름: 미정산 |
| uxkey:ux.epic_20261119.01.sample_deduction | UX-epic-20261119-01 | 결과 예시 표의 분류 이름: 공제액 차이 |
| uxkey:ux.epic_20261119.01.sample_duplicate | UX-epic-20261119-01 | 결과 예시 표의 분류 이름: 중복 정산 |
| uxkey:ux.epic_20261119.01.sample_orphan | UX-epic-20261119-01 | 결과 예시 표의 분류 이름: 주문 없는 정산 |
| uxkey:ux.epic_20261119.01.consent_band | UX-epic-20261119-01 | 동의 띠 묶음(아래 고정). 세 화면에서 같은 Key |
| uxkey:ux.epic_20261119.01.consent_accept | UX-epic-20261119-01 | 동의 띠의 수락 버튼(`data-sdlc-consent="accept"` 와 함께) |
| uxkey:ux.epic_20261119.01.consent_reject | UX-epic-20261119-01 | 동의 띠의 거절 버튼(`data-sdlc-consent="reject"` 와 함께) |

## 8. 원문과 Source 현황이 어긋나는 곳

- 테스트 계획 4절은 도구 판을 「Node 22」 로 적었지만 저장소 `.tool-versions` 는 `nodejs 24.22.2` 다. 저장소 값을 따른다.
- TC-004 는 `앞:01.start_button` 을 품은 `footer` 를 찾는다. 지금 행동 바의 바깥 요소는 `div` 라서 그 단언은 구현(TASK-1 의 `ActionBar`) 전에는 실패한다. red-first 에 맞는다.
- TC-009 의 `UploadPage` 는 `apps/web/app/page.tsx` 의 default 다(하네스 `renderApp('upload')`).
