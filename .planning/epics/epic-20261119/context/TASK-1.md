# TASK-1 작업 맥락

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 상류 문서에서 글자 그대로 옮긴 사본이다. 6절 시그니처와 「시험이 관측하는 약속」 은 `context/TASK-0a.md` 2절, 화면 요지와 DESIGN.md 사본은 `brief.md` 4절에 있다.

| 사본 | 원본(Product 경로) | git_blob |
|---|---|---|
| 1절 결정 | `decisions/adr/0003-bottom-fixed-slot-and-first-screen.md` 2절 머리·2.1·2.3·2.4 | `d70e84a48da6ff9d4eeeb4f59ba1fa15cfcb492e` |
| 2절 화면 명세 | `epics/epic-20261119/ux/screens/UX-epic-20261119-01.md` 1절, `UX-epic-20261119-02.md` 1절, `UX-epic-20261119-03.md` 1절 | `a5868cfad0360097975b8233923117f0290cc5ed`, `8ff80e3daabe002118325469261c3edc08e3b845`, `f4d238ab97e384f75a471c29033a6574b469e2af` |
| 3~4절 TC | `epics/epic-20261119/test-plan.md` 1절·2절·3절 | `50ef4dac0c615649a5a7fa76ac217b99feecbdf3` |
| 5절 회귀 보존 | 같은 문서 5절 | `50ef4dac0c615649a5a7fa76ac217b99feecbdf3` |
| 6절 동의 규칙 | `epics/epic-20261119/analytics-spec.md` 2절 | `1506d94a0246db37977635748d88a9904141f835` |

## 1. 결정(ADR-0003 2절 원문 발췌)

**결정**: 루트 레이아웃에서 동의 상태 하나(`pending`·`unset`·`granted`·`denied`)로 아래에 고정할 요소를 하나만 고르고(`unset` 이면 동의 띠, `granted`·`denied` 면 행동 바, `pending` 이면 없음), 고정된 요소의 높이를 `ResizeObserver` 로 재서 CSS 변수 `--bottom-fixed-h` 에 쓰고 본문 끝 여백과 스크롤 여백이 그 변수를 읽게 한다.

### 2.1 아래 고정 요소

- 동의 상태는 `useConsentState()` 한 곳에서 읽는다. 빌드된 HTML 과 hydration 전에는 `pending` 이고 localStorage 를 읽은 뒤 `unset`·`granted`·`denied` 가 된다. `setConsent` 가 불리면 `subscribeConsent` 구독자가 바로 새 값을 받는다.
- `ConsentBanner` 는 `unset` 일 때만 그린다. `position: fixed; bottom: 0` 이고 `data-bottom-fixed="consent"` 를 단다.
- 행동 바는 `ActionBar` 한 컴포넌트로 옮긴다. `isActionBarFixed(state)` 가 참(`granted`·`denied`)일 때만 `position: fixed; bottom: 0` 과 `data-bottom-fixed="action-bar"` 를 달고, 그 밖(`pending`·`unset`)에는 본문 흐름 끝의 보통 블록이며 그 속성을 달지 않는다. 그래서 `[data-bottom-fixed]` 요소는 어느 순간에도 문서에 하나 이하다.
- 고정된 요소는 `useBottomFixedHeight` 로 자기 높이(px, 올림한 정수)를 `document.documentElement` 의 `--bottom-fixed-h` 에 쓴다. 고정이 풀리거나 사라지면 `0px` 로 되돌린다. `globals.css` 가 `body { padding-bottom: var(--bottom-fixed-h, 0px) }` 와 `html { scroll-padding-bottom: var(--bottom-fixed-h, 0px) }` 를 둔다. 세 화면이 같은 규칙을 쓴다.
- 대조 결과(`/result`)와 가격 안내(`/pricing`)에는 `ActionBar` 를 두지 않는다. 「사전 등록」 버튼은 양식 끝 본문 흐름에 있다(UX-epic-20261119-03 1절).
- 동의 띠 배치: 1024px 미만은 문구 줄 아래에 높이 44px 버튼 둘을 같은 너비로 한 줄, `lg` 부터 문구 왼쪽·버튼 오른쪽 한 줄이다. 두 버튼은 같은 보조 버튼 꼴이다. 문구·`data-sdlc-consent` 속성·수락 전에는 `gtag.js` 를 넣지 않는 동작은 ADR-0001 2.5 그대로다.

### 2.3 다크 구분선

- 구분선 테마 변수(`--border`)의 다크 값을 DESIGN.md `dark-rule`(#2C3935) 하나로 둔다. 머리 바 아래 선·결과 예시 표의 줄 사이 선·동의 띠 위 선·행동 바 위 선·요금 상자 테두리가 이 변수만 쓴다. `globals.css` 와 테마 파일에 DESIGN.md 에 없는 색을 두지 않는다(`ui_lint` `design_color_drift` 0건).
- 다크 전환 방식(배포본의 방식)은 바꾸지 않는다.

### 2.4 지표와 배포

- 지표 이벤트는 새로 만들지 않고 `track()`·`AnalyticsEvent` 를 바꾸지 않는다. 명세는 `epics/epic-20261119/analytics-spec.md` 다. 측정 ID 는 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`) 환경 변수로 빌드 때 받고 값을 코드에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다(`gtag.js` 를 넣지 않고 이벤트를 버린다).
- 응답·저장 타입에 필수 칸을 더하지 않는다. `UploadedFile`·`ReconcileResult`·`AnalyticsEvent`·사전 등록 문서는 그대로라 앞 에픽 인수 테스트의 통째 비교에 영향이 없다.

Consequences 의 Negative(원문):

- hydration 전(`pending`)에는 고정 요소가 없다가 동의한 방문자에게는 행동 바가 아래로 옮겨 가 화면이 한 번 움직인다.
- 높이 재기가 스크립트에 기대므로 스크립트가 꺼진 브라우저에서는 본문 끝 여백이 0 이다(그때는 띠도 뜨지 않는다).

## 2. 화면 명세의 아래 고정 요소 규칙(원문 발췌)

UX-epic-20261119-01 1절:

- 아래 고정 요소 규칙(UXDR-0002): 동의를 고르기 전에는 동의 띠만 아래에 고정되고 행동 바는 고정을 풀어 본문 흐름 끝에 놓인다. 동의를 고른 뒤에는 띠가 사라지고 행동 바가 아래에 고정된다. 둘이 위아래로 함께 고정되는 때는 없다. 고정 요소가 떠 있으면 본문 끝에 그 높이만큼 여백을 둔다.
- 동의 띠 높이: 폭 375 에서 98px(문구 한 줄), 문구가 두 줄이면 119px. 어느 쪽이든 133px 이하다. 수락·거절 버튼은 각각 높이 44px, 같은 너비, 같은 보조 버튼 꼴이다. 폭 1024px 이상에서는 문구 왼쪽·버튼 오른쪽 한 줄(69px)이다.
- 고정된 행동 바 높이: 폭 375 에서 안내 문구 한 줄이면 102px, 두 줄이면 123px 로 133px 이하다.

UX-epic-20261119-02 1절:

- 아래 고정 요소 규칙(UXDR-0002): 동의를 고르기 전에는 동의 띠 하나만 아래에 고정된다(폭 375 에서 98px, 문구 두 줄이면 119px, 133px 이하). 이 화면에는 고정 행동 바를 두지 않는다. 구현에 아래 고정 바가 있으면 띠가 떠 있는 동안 고정을 풀어 본문 흐름에 둔다.
- 띠가 떠 있으면 본문 끝에 띠 높이만큼 여백을 둬 결과 표의 마지막 줄과 유료 기능 안내의 「가격 보기」 가 띠 위로 스크롤된다.
- 폭 1280: 이 증분은 넓은 폭 구성을 바꾸지 않는다. 동의 띠는 문구 왼쪽·버튼 오른쪽의 한 줄(69px)이고 안쪽 틀이 같은 960px 라 본문과 왼쪽 기준선이 같다.

UX-epic-20261119-03 1절:

- 아래 고정 요소 규칙(UXDR-0002): 동의를 고르기 전에는 동의 띠 하나만 아래에 고정된다(폭 375 에서 98px, 문구 두 줄이면 119px, 133px 이하). 이 화면에는 고정 행동 바를 두지 않는다. 「사전 등록」 버튼은 양식 끝의 본문 흐름에 있고 고정하지 않는다.
- 띠가 떠 있으면 본문 끝에 띠 높이만큼 여백을 둔다. 그래서 375×667 에서 「사전 등록」 버튼이 보이는 곳까지 스크롤하면 버튼 전체가 띠 위에 놓인다. 입력란에 포커스가 가거나 오류로 포커스를 옮길 때도 포커스 받은 요소가 띠에 가려지지 않게 스크롤 여백(`scroll-padding-bottom`)을 띠 높이로 둔다.

동의 띠 문구(UX-epic-20261119-01 3절. 배포본과 같다): 문구 「분석 쿠키 사용에 동의하시겠어요?」, 수락 버튼 「동의」, 거절 버튼 「거절」, 묶음 이름(aria-label) 「분석 쿠키 동의」.

## 3. integration 공통 절차와 TC-004·005·006(테스트 계획 원문)

integration 공통 절차:

- 동의 상태는 `addInitScript` 로 localStorage `msc-consent` 를 정한다. 「동의 전」 은 그 키를 두지 않는 것이다.
- hydration 을 기다린다. 동의 전이면 `[data-sdlc-consent=accept]` 가 보일 때까지, 동의 뒤면 `앞:01.start_button` 이 보일 때까지다.
- 「보인다」 는 Playwright 의 visible(계산된 `display`·`visibility`, 크기 0 아님)이고 「스크롤 전 화면 안」 은 `window.scrollY` 가 0 일 때 사각형이 뷰포트(0~너비, 0~높이) 안에 통째로 든 것이다.
- 고정 요소 집합 F 는 속성이 아니라 동작으로 구한다. 계산된 `position` 이 `fixed` 나 `sticky` 이고 보이는 요소 가운데 문서를 100px 스크롤해도 `getBoundingClientRect()` 가 그대로인 것이고, 그런 조상이 있는 요소는 뺀다. 문서가 스크롤되지 않으면 `fixed` 인 것만 든다. 덮는 높이는 F 의 사각형 가운데 뷰포트 안에 든 부분의 높이 합이다. 이렇게 하면 구현이 `data-bottom-fixed` 를 빠뜨려도 PRD 1절의 고정 요소 뜻대로 잰다.
- 「가리지 않는다」 는 대상 요소의 사각형이 F 의 어느 사각형과도 겹치는 넓이가 0 인 것이다.

`앞:NN.<element>` 는 앞 에픽 Key `ux.market_settlement_check.NN.<element>`, 접두 없는 이름은 이 에픽 Key `ux.epic_20261119.01.<element>` 다.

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

## 4. 회귀 보존 TC-010·011(테스트 계획 3절 원문)

셋 모두 지금 배포본에서 green 인 동작만 관측하므로 `baseline: green` 이다. 이 셋은 앞 에픽의 Key·속성(`ux.market_settlement_check.NN.*`, `data-sdlc-consent`)과 ADR-0001 6절 함수만 쓴다.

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

TC-010 은 `ConsentBanner` 만 따로 렌더한다(루트 레이아웃 없이). 그 시험이 구현 뒤에도 green 이려면 `ConsentBanner` 가 혼자 렌더돼도 `unset` 에서 그려지고 수락을 누르면 그 자리에서 사라져야 한다.

## 5. 회귀 보존(테스트 계획 5절 원문 발췌)

- 앞 에픽의 인수 테스트 전부(`TC-market-settlement-check-001`~`055` 의 자동 TC, CIC-0003)가 그대로 green 이어야 한다. 이 에픽은 대조 기능·지표 이벤트·문구를 바꾸지 않는다.
- 특히 볼 것: TC-market-settlement-check-001(끌어다 놓기 올리기. 끌어다 놓기 동작은 모든 폭에서 남는다), 041(375·1280 폭 가로 넘침 없음), 052(동의 전에는 GA4 를 넣지 않는다. 띠의 배치만 바뀌고 동작은 그대로다), 039(요청에 파일 내용 없음), 030·031(가격 안내와 사전 등록).
- 앞 에픽 통합 TC 는 `msc-consent` 를 `denied` 로 두고 돈다. 그 상태에서는 행동 바가 아래에 고정되므로(ADR-0003 2.1) 그 시험들의 전제가 바뀌지 않는다.
- 이 계획의 TC-009~011(`baseline: green`)이 이 에픽 몫의 회귀 보존 시험이다. `UploadPage`·`ConsentBanner`·`PricingPage` 를 고치는 task 는 CIC-0002 와 로컬 게이트에서 이 셋이 green 인 채로 끝나야 한다.

## 6. 동의 전에는 보내지 않는다(analytics-spec 2절 원문)

- 동의 띠의 수락 버튼은 `[data-sdlc-consent=accept]`, 거절 버튼은 `[data-sdlc-consent=reject]` 다. 이 에픽은 띠의 높이와 배치만 바꾸고 문구와 동작은 바꾸지 않는다(ADR-0003 2.1).
- 수락하기 전에는 `gtag.js` 를 넣지 않고 어떤 이벤트도 보내지 않는다. 수락 전에 일어난 일은 쌓아 두지 않고 버린다. 거절하면 끝까지 보내지 않는다.
- 모든 지표는 동의한 사용자만 센다. 동의 전에 나야 하는 지표는 없다.

## 7. Source 현황(2026-11-19 에픽 루트에서 확인)

- `apps/web/components/consent-banner.tsx`: `useSyncExternalStore` 로 `getConsent` 를 읽고(서버 스냅숏은 null) `--consent-banner-height` 를 `<html>` 에 쓴다. 바탕은 `bg-background`, 배치 기준점은 `sm:`, 「동의」 는 기본(primary) 버튼이고 「거절」 은 outline 이다. 앞선 방문에서 `granted` 면 effect 가 `setConsent('granted')` 로 `gtag.js` 를 다시 넣는다. 이 동작은 남긴다.
- `apps/web/app/_upload/start-bar.tsx`: 바깥 `div` 가 `fixed inset-x-0 bottom-[var(--consent-banner-height,0px)]` 이고 `--start-bar-height` 를 쓴다. 안에 `ux.market_settlement_check.01.start_hint`·`01.start_button` 이 있다. `app/_upload/upload-screen.tsx` 가 `<main>` 끝에서 `StartBar` 를 그린다(그 파일은 고치지 않는다).
- `apps/web/app/layout.tsx`: body 에 `pb-[calc(var(--consent-banner-height,0px)_+_var(--start-bar-height,0px))]`, 끝에 `<SiteFooter />`·`<ConsentBanner />`.
- `apps/web/app/globals.css`: `html { scroll-padding-bottom: calc(var(--consent-banner-height, 0px) + var(--start-bar-height, 0px)) }`. 다크는 `@media (prefers-color-scheme: dark)` 로 전환하고 `--border: #2C3935` 다. `--container-frame` 은 TASK-0a 가 더한다.
- `apps/web/lib/analytics.ts`: `getConsent`·`setConsent`·`track` 과 `CONSENT_STORAGE_KEY = 'msc-consent'`. localStorage 를 못 쓰면 `memoryConsent` 가 대신한다.
- 옛 변수를 보는 단위 시험: `apps/web/components/__tests__/consent-banner.test.tsx`(`--consent-banner-height`), `apps/web/app/__tests__/start-bar.test.tsx`(`--start-bar-height`·`--consent-banner-height`).
