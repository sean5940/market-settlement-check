# TASK-6 작업 맥락

- 시그니처(`lib/analytics.ts`·`components/consent-banner.tsx`): `context/TASK-0a.md`. TC 원문: `context/TASK-0b.md`(TC-034~036·047~052, 4절 widget 하네스).
- analytics-spec 은 이 입력 사본에 없었다. 이벤트 이름·매개변수는 ADR-0001 6절 `AnalyticsEvent` 타입과 PRD REQ-016 이 같은 값을 적었으므로 그 타입을 정본으로 쓴다.

## 1. 지표 이벤트와 동의(ADR-0001 2.5 원문)

- 코드에서는 `track()` 한 함수만 이벤트를 보낸다.
- 측정 ID 는 `release.json` 의 `analytics.measurement_env` 가 가리키는 환경 변수(`GA4_MEASUREMENT_ID`)로 빌드 때 받는다. `next.config.ts` 의 `env` 로 빌드에 넣고 값을 코드에 적지 않는다. 비어 있으면 `track()` 은 아무것도 보내지 않는다.
- 동의 전에는 GA4 를 부르지 않는다. 첫 방문에 화면 아래 동의 배너를 띄우고 수락 버튼에 `data-sdlc-consent="accept"`, 거절 버튼에 `data-sdlc-consent="reject"` 를 단다. 수락하면 그때 처음 `gtag.js` 를 넣고 `gtag('config', <ID>)` 를 부른다. 거절하거나 아직 고르지 않았으면 `gtag.js` 를 넣지 않고 `track()` 은 이벤트를 버린다(쌓아 두었다가 나중에 보내지 않는다). 선택은 localStorage `msc-consent` 에 `granted`·`denied` 로 남는다.
- 매개변수에는 마켓 이름·파일 종류·읽기 성공 여부·건수 구간만 싣는다. 파일 이름·행 값·주문번호·금액·이메일은 싣지 않는다. `track()` 의 매개변수 타입이 이 값들만 받게 좁힌다.
- `reconcile_complete` 와 `upsell_impression` 은 대조 결과 하나(결과 id)마다 한 번이다. `/pricing` 에서 돌아와 결과 화면이 다시 보여도 다시 보내지 않는다. `upsell_impression` 은 유료 기능 안내 묶음의 50% 이상이 화면에 들어올 때 `IntersectionObserver` 로 센다. `pricing_view` 는 `/pricing` 이 열릴 때마다 한 번이다.

## 2. 시점(PRD REQ-016)

- `file_upload`: 파일 하나를 받아 인식을 마칠 때마다 한 번. 확장자·개수 한도로 받지 않은 파일은 보내지 않는다.
- `reconcile_complete`: 결과 화면을 보일 때 한 번.
- `upsell_impression`: 결과 화면 하나에서 유료 기능 안내가 처음 화면에 들어올 때 한 번.
- `pricing_view`: 가격 안내 화면이 열릴 때마다 한 번.
- `preregister_submit`: 사전 등록 저장이 성공했을 때 한 번.

## 3. 배너 문구(ADR-0001 N절)

동의 배너는 승인된 화면 명세에 없다. 시각은 DESIGN.md 토큰을 따르고 문구는 「분석 쿠키 사용에 동의하시겠어요?」·「동의」·「거절」 로 둔다. 배너는 아래 고정 바(「대조 시작」)를 가리지 않는다.
