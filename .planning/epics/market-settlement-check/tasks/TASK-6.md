<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-6
kind: impl
owner_function: engineer
risk: high
deps: [TASK-0m, TASK-5]
implements: [REQ-market-settlement-check-016]
tested-by: [TC-market-settlement-check-034, TC-market-settlement-check-035, TC-market-settlement-check-036, TC-market-settlement-check-047, TC-market-settlement-check-048, TC-market-settlement-check-049, TC-market-settlement-check-050, TC-market-settlement-check-051, TC-market-settlement-check-052]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-6-b65a1fd7a15d
---

# TASK-6: 지표 이벤트 다섯과 동의 배너

## 1. 목적

analytics-spec 의 EVT 다섯(`file_upload`·`reconcile_complete`·`upsell_impression`·`pricing_view`·`preregister_submit`)을 `track()` 한 함수로 보낸다. 동의 전에는 GA4 를 부르지 않고, 수락하면 그때 처음 `gtag.js` 를 넣는다. 매개변수에는 마켓·파일 종류·읽기 성공 여부·건수 구간만 싣는다.

- 연결되는 brief 능력 (Capability): REQ-market-settlement-check-016, hypothesis 지표 MET 를 재는 이벤트(ADR-0001 2.5)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 동의한 방문자의 다섯 이벤트를 GA4 에서 볼 수 있고, 방문자는 동의를 거절할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/analytics.ts`(전부), `apps/web/components/consent-banner.tsx`, `app/layout.tsx`(배너 넣기), 세션 `addFiles`(인식 끝마다 `file_upload`), `app/result/page.tsx`(결과 id 마다 `reconcile_complete` 한 번, `IntersectionObserver` 50% 로 `upsell_impression` 한 번), `app/pricing/page.tsx`(열릴 때마다 `pricing_view`, 저장 성공 때 `preregister_submit`)
- 명시적 제외 (non-goals): GA4 속성·전환 설정(S6). 측정 ID 값(빌드 환경 변수 `GA4_MEASUREMENT_ID`). 개인정보처리방침 문서(S6).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-3~5 의 화면 TC. 배너가 아래 고정 바와 「대조 시작」 을 가리지 않아야 한다(integration TC 는 `msc-consent=denied` 로 돈다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-5(이벤트를 거는 세 화면이 모두 있어야 한다)
- 외부 자원·결정: analytics-spec EVT 다섯(context/TASK-6.md), ADR-0001 2.5

## 4. 검증 기준

- [ ] V1: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-0(3[56]|4[7-9]|5[0-2])"` 로 TC 035·036·047·048·049·050·051·052 여덟이 green 이다.
- [ ] V2: [device] TC-market-settlement-check-034 는 device_manual 이라 이 task 검증의 실행 수에서 빠지고 S5 서명(GA4 DebugView 다섯 이벤트 횟수와 매개변수에 개인·거래 값 없음)으로 판정한다. 이 task 는 그 서명이 가능한 빌드를 확인한다: `GA4_MEASUREMENT_ID=G-TEST000000 SDLC_SITE_URL=https://ci.invalid npm run build` 뒤 `grep -rl "G-TEST000000" apps/web/out/_next` 가 1건 이상이다(측정 ID 가 환경 변수로만 들어간다).
- [ ] V3: `GA4_MEASUREMENT_ID` 없이 빌드한 `out/` 의 HTML·JS 에 `googletagmanager` 문자열이 없고(`grep -rl googletagmanager apps/web/out` 0건), 측정 ID 가 코드에 적혀 있지 않다(`grep -rnE "G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components` 0건).
- [ ] V4: `AnalyticsEvent` 의 `params` 타입이 ADR-0001 6절 그대로라 파일 이름·행 값·주문번호·금액·이메일을 실을 자리가 없다. 동의 배너 수락 버튼에 `data-sdlc-consent="accept"`, 거절 버튼에 `data-sdlc-consent="reject"` 가 있다.
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. TASK-1~5 가 받은 TC 가 green 그대로다.

## N. Notes

- 동의 배너 문구는 승인된 화면 명세에 없다. ADR-0001 N절대로 「분석 쿠키 사용에 동의하시겠어요?」·「동의」·「거절」 로 둔다. 「확인」 단독 버튼은 쓰지 않는다(ui_lint `vague_cta`).
- `file_upload` 는 받은 파일의 인식이 끝날 때마다 보낸다. 확장자·개수로 받지 않은 파일은 보내지 않는다(ADR-0001 N절).
- 동의 전 이벤트는 버리고 나중에 보내지 않는다(TC-052).
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
