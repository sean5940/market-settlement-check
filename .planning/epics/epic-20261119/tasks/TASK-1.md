<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-1
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m]
implements: [REQ-epic-20261119-004, REQ-epic-20261119-005, UX-epic-20261119-02, UX-epic-20261119-03]
tested-by: [TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-010, TC-epic-20261119-011]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 아래 고정 요소를 동의 상태 하나로 고르고 높이만큼 본문 끝 여백을 둔다(동의 띠·행동 바)

## 1. 목적

동의 띠와 고정 행동 바가 위아래로 쌓이는 결함과 가격 안내의 「사전 등록」 버튼이 띠에 잘리는 결함을 고친다. 동의 상태 하나(`pending`·`unset`·`granted`·`denied`)로 아래에 고정할 요소를 하나만 고르고, 고정된 요소의 높이를 재서 `--bottom-fixed-h` 에 쓰고 본문 끝 여백과 스크롤 여백이 그 변수를 읽게 한다(ADR-0003 2.1). 동의 띠 문구와 수락 전에는 이벤트를 보내지 않는 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261119-004(고정 요소가 덮는 높이), REQ-epic-20261119-005(사전 등록 버튼), AC-epic-20261119-004·005·006. 웹 venture 기본 task 가운데 「지표 이벤트·동의 배너」 몫이다(이벤트 보존 TC-010·011).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 폭 375 에서 동의를 고르기 전에 세 화면 어디서도 아래에 동의 띠 하나만 보이고(133px 이하) 「동의」·「거절」 을 44px 이상 버튼으로 누를 수 있으며, 가격 안내의 「사전 등록」 버튼이 띠 위로 스크롤돼 통째로 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics.ts`(`subscribeConsent` 본체. `setConsent` 가 구독자에게 새 값을 알린다), `apps/web/lib/use-consent.ts`, `apps/web/lib/bottom-fixed.ts`
  - `apps/web/components/consent-banner.tsx`(Key 셋·`data-bottom-fixed="consent"`·좁은 폭 배치·같은 보조 버튼 꼴), `apps/web/components/action-bar.tsx`
  - `apps/web/app/_upload/start-bar.tsx`(바깥 묶음을 `ActionBar` 로 바꾼다. 안의 안내·버튼·Key 는 그대로), `apps/web/app/layout.tsx`(body 아래 여백 클래스를 지우고 `globals.css` 규칙에 맡긴다), `apps/web/app/globals.css`(`body`·`html` 의 `--bottom-fixed-h` 규칙, 다크 `--border` 줄의 주석)
  - 이 변경으로 깨지는 엔지니어 단위 시험: `apps/web/components/__tests__/consent-banner.test.tsx`, `apps/web/app/__tests__/start-bar.test.tsx`(옛 변수 `--consent-banner-height`·`--start-bar-height` 를 본다). 새 단위 시험은 `apps/web/lib/__tests__/`·`apps/web/components/__tests__/` 에 둔다.
- 명시적 제외 (non-goals): 서비스 이름 머리 바·설명 문장·결과 예시·끌어다 놓기 안내·넓은 폭 2단은 TASK-2 몫이다(`app/_upload/upload-screen.tsx`·`drop-zone.tsx`·`components/site-header.tsx`·`components/sample-result.tsx`·`app/result/**` 를 고치지 않는다). `/result`·`/pricing` 에 `ActionBar` 를 두지 않는다. 동의 띠 문구(「분석 쿠키 사용에 동의하시겠어요?」·「동의」·「거절」)와 `aria-label`·`data-sdlc-consent` 값을 바꾸지 않는다. `track()`·`AnalyticsEvent`·`getConsent`·`loadGtag` 동작을 바꾸지 않는다. QA 소유 시험(`apps/web/e2e/**`·`apps/web/test/**`)과 시험 설정을 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 통합 TC 는 `msc-consent` 를 `denied` 로 두고 돈다. 그 상태에서 행동 바가 아래에 고정이고 「대조 시작」 이 눌려야 한다(context/TASK-1.md 5절). 앞 에픽 TC-052(동의 전에는 `gtag.js` 를 넣지 않는다), TC-041(375·1280 가로 넘침 없음). 앞선 방문에서 동의한 사람에게 `gtag.js` 를 다시 넣는 동작(`consent-banner.tsx` 의 effect). `detail-sheet.tsx` 의 아래 시트(z-10)는 손대지 않는다.

Source 현황(2026-11-19 확인): 지금은 `ConsentBanner` 가 `--consent-banner-height`, `StartBar` 가 `--start-bar-height` 를 따로 쓰고 `StartBar` 가 `bottom-[var(--consent-banner-height,0px)]` 로 띠 위에 쌓인다. `layout.tsx` 의 body 와 `globals.css` 의 `html` 이 두 변수의 합을 읽는다. 이 두 변수와 그것을 읽는 자리를 `--bottom-fixed-h` 하나로 바꾼다. 다크 `--border` 는 이미 `#2C3935` 라 값은 바뀌지 않는다.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: [integration] TC-epic-20261119-004 가 green 이다(context/TASK-1.md 3절 원문). 375×667 동의 전 네 지점(`/` 빈 화면, 두 파일을 올린 `/`, `/result`, `/pricing`)에서 고정 요소가 동의 띠 하나이고 133px 이하이며, `denied`·`granted` 에서는 `[data-bottom-fixed="action-bar"]` 하나만 고정이고 `--bottom-fixed-h` 가 그 높이를 올림한 정수다.
- [ ] V2: [integration] TC-epic-20261119-005 가 green 이다. 동의 띠 안에 `consent_accept`·`consent_reject` 가 하나씩 보이고 높이가 각각 44 이상이며 서로 겹치지 않는다.
- [ ] V3: [integration] TC-epic-20261119-006 가 green 이다. `/pricing` 에서 `ux.market_settlement_check.03.preregister_submit` 이 화면에 들인 뒤와 문서 끝까지 내린 뒤 모두 뷰포트 안에 통째로 있고 고정 요소와 겹치지 않으며 `body` 의 계산된 `padding-bottom` 이 `--bottom-fixed-h` 값이다.
- [ ] V4: [widget] TC-epic-20261119-010·011 이 green 인 채로 끝난다(`baseline: green`. 동의 띠 수락 뒤 gtag `config` 한 번, `pricing_view`·`preregister_submit` 한 번씩). `cd apps/web && npx vitest run test/regression/epic-20261119` 가 0 으로 끝난다.
- [ ] V5: [unit] 새 단위 시험이 ADR-0003 2.1 의 약속을 단언하고 통과한다: `isActionBarFixed` 가 `granted`·`denied` 에만 참, `subscribeConsent` 구독자가 `setConsent` 직후 새 값을 받고 해제 뒤에는 받지 않음, `useBottomFixedHeight` 가 active 일 때 올림한 정수 px 를 `--bottom-fixed-h` 에 쓰고 풀리면 `0px` 로 되돌림, `ConsentBanner` 가 `unset` 일 때만 그려지고 두 버튼이 같은 보조 버튼 꼴(같은 variant)임. 옛 변수를 보던 두 단위 시험은 새 변수 기준으로 고쳐 통과한다. `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 0 으로 끝난다.
- [ ] V6: [static] 옛 높이 변수가 남지 않는다: `grep -rnE "consent-banner-height|start-bar-height" apps/web/app apps/web/components apps/web/lib` 가 0줄이다. `[data-bottom-fixed]` 를 다는 곳은 `consent-banner.tsx` 와 `action-bar.tsx` 둘뿐이다(`grep -rln "BOTTOM_FIXED_ATTR\|data-bottom-fixed" apps/web/app apps/web/components` 가 그 둘과 그 단위 시험만 낸다).
- [ ] V7: [static] `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 위반 0건이다(`design_color_drift`·`raw_color` 포함. 동의 띠 버튼에 `vague_cta` 가 없다). `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다.
- [ ] V8: [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/e2e`·`apps/web/test`·`apps/web/app/_upload/upload-screen.tsx` 는 나오지 않는다.

## N. Notes

- ADR-0003 2.1·2.3·2.4 원문, 이 task 의 TC 원문, 화면 명세의 띠·행동 바 치수는 context/TASK-1.md 에 옮겼다. 6절 시그니처는 context/TASK-0a.md 2절이다.
- hydration 전(`pending`)과 `unset` 에는 행동 바가 본문 흐름 끝의 보통 블록이다. 빌드된 HTML 에는 `[data-bottom-fixed]` 가 없다. `granted`·`denied` 가 된 뒤에만 고정한다.
- 동의 띠 배치: 바탕 surface, 위 가장자리 구분선 1px, 안쪽 여백 12px 16px. `lg`(1024px) 미만은 문구 줄(14px) 아래에 44px 버튼 둘을 같은 너비로 한 줄, `lg` 부터 문구 왼쪽·버튼 오른쪽 한 줄이다. 지금 코드의 `sm:` 기준점을 `lg` 로 바꾼다. 기준점은 `lg` 하나만 쓴다. 지금은 「동의」 가 primary 꼴인데 두 버튼을 같은 보조 버튼 꼴로 둔다(UXDR-0002).
- `ResizeObserver` 대역은 TASK-0d 가 `vitest.setup.ts` 에 둔다. 브라우저에 없을 때를 대비한 `typeof` 가드는 지금 코드처럼 남겨도 된다.
- `globals.css` 다크 `--border` 줄 위의 주석 「DESIGN.md 에 다크 구분선 값이 없어…」 는 이제 틀린 말이다. DESIGN.md `dark-rule`(#2C3935)을 가리키게 고친다. 값은 바꾸지 않는다. `--surface`·다크 `--background` 를 `rgb()` 로 적은 줄은 값이 DESIGN.md 와 같으므로 그대로 둬도 `design_color_drift` 에 걸리지 않는다.
- TC-004 의 `/` 지점은 TASK-2 의 머리 바·결과 예시 없이도 판정된다(고정 요소와 `consent_band` Key 만 본다). 다크 구분선 TC-008 은 머리 바까지 봐서 TASK-2 에 배정했다.
- 남은 위험: 띠 문구가 세 줄 이상으로 접히면 133px 를 넘는다(ADR-0003 3절 Risks). 375×667 인수 시험이 잰다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
