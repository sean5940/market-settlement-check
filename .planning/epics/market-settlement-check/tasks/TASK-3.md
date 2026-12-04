<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-3
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m, TASK-2]
implements: [REQ-market-settlement-check-001, REQ-market-settlement-check-002, REQ-market-settlement-check-003, REQ-market-settlement-check-004, REQ-market-settlement-check-005, REQ-market-settlement-check-006, REQ-market-settlement-check-017, UX-market-settlement-check-01]
tested-by: [TC-market-settlement-check-001, TC-market-settlement-check-002, TC-market-settlement-check-003, TC-market-settlement-check-004, TC-market-settlement-check-005, TC-market-settlement-check-006, TC-market-settlement-check-007, TC-market-settlement-check-009, TC-market-settlement-check-011, TC-market-settlement-check-012, TC-market-settlement-check-013, TC-market-settlement-check-014]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
evidence: noop-market-settlement-check-TASK-3-1
---

# TASK-3: 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션

## 1. 목적

`/` 화면에서 파일을 받고 거절하고 인식 결과와 열 연결을 보인 뒤 「대조 시작」 으로 Web Worker 대조를 돌려 `/result` 로 넘긴다. 시각 토큰과 공용 UI 부품도 이 task 에서 처음 깐다.

- 연결되는 brief 능력 (Capability): UX-market-settlement-check-01 전체, REQ-market-settlement-check-001~006, 017(첫 진입 뒤 오프라인)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 셀러가 주문 파일 1개와 정산 파일 1~5개를 올리고 열 연결을 확인·수정한 뒤 대조를 시작할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/reconcile/worker-protocol.ts`·`reconcile.worker.ts`·`client.ts`(첫 진입 때 워커 하나)
  - `apps/web/lib/session/reconcile-session.tsx`(파일·연결·결과·거르기를 메모리에만), `apps/web/app/layout.tsx`(Provider, 서체, 테마), `apps/web/app/page.tsx` 와 그 부품
  - `apps/web/app/globals.css`·Tailwind 테마(Product DESIGN.md 사본 = brief.md 5.5절 토큰), `apps/web/components/ui/`(shadcn/ui Button·Checkbox·Input·Select·Tabs·Progress)
  - 첫 진입 뒤 `router.prefetch('/result')`·`router.prefetch('/pricing')`
- 명시적 제외 (non-goals): 결과 화면(TASK-5), 가격 화면(TASK-4), 지표 이벤트 `track()` 호출(TASK-6), SEO 메타(TASK-7), 바닥 법적 링크(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1·2 의 순수 함수와 그 TC(015~024·042~046·055). CIC-0001 의 정적 내보내기(서버 경로를 만들지 않는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(대조 함수. TASK-1 은 TASK-2 를 거쳐 기댄다)
- 외부 자원·결정: UX-01 화면 명세(brief.md 5.1절), UXDR-0001(brief.md 5.4절), DESIGN.md(brief.md 5.5절)

## 4. 검증 기준

- [ ] V1: [integration] TC 001·002·003·004·005·006·007·009·011·012·013 이 green 이다(명령은 N절, 패턴 `TC-market-settlement-check-0(0[1-7]|09|1[1-3])`).
- [ ] V2: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"` 가 green 이다(999ms 에 처리 중 묶음 없음, 1000ms 에 「주문 건별로 맞추는 중」 과 `aria-valuenow="40"`, 끝나면 `replace('/result')` 한 번).
- [ ] V3: UX-01 4절의 Key 33개가 모두 `data-ux-key` 값으로 코드에 있다(`for k in drop_zone file_pick drop_error file_list file_remove file_error format_unknown pick_smartstore pick_coupang pick_order pick_settlement col_map tab_order tab_settlement map_order_no map_order_item_no map_order_amount map_order_confirm_date map_order_status map_order_date map_settle_order_no map_settle_item_no map_settle_amount map_settle_date map_settle_order_date start_hint start_button block_notice block_reason progress progress_step progress_bar; do grep -rq "ux.market_settlement_check.01.$k" apps/web/app apps/web/components || echo $k; done` 출력 0줄).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. 화면 코드의 색은 테마 역할 토큰만 쓰고 DESIGN.md 의 hex 는 테마 파일에만 있다.
- [ ] V5: 보이는 문구가 UX-01 3절 표의 문구와 글자가 같다(「예시」 줄 제외). 막음 안내는 `role="alert"`·`tabindex="-1"` 이고 막을 때 포커스를 받는다.
- [ ] V6: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `out/` 에 API 경로가 없다. TC-015~024·042~046·055 가 green 그대로다.

## N. Notes

- integration 명령: `cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test -g '<패턴>'"`.
- TC-008(31일 막음 뒤 `/result` 로 감)과 TC-010(결과 화면 기대 금액)은 결과 화면이 있어야 끝까지 돌아 TASK-5 에 배정했다. 이 task 는 그 두 TC 의 `/` 쪽 동작(막음·연결 변경)을 함께 만든다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md

### S6 되돌림 1회차 (2026-11-12)

다시 연 이유: S6 운영 감시가 이 task 의 TC 경로에서 나빠졌다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S6 빌드 SEO 검사: seo_static 1건(faq_missing 1), S6 빌드 SEO 검사: seo_static faq_missing
고칠 것: 실패 TC TC-market-settlement-check-001 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S6.back-edge.json` · sha256 앞 12자 16d57abfe1e9

### blocked 사유 (2026-11-12)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: S6 SEO 검사(`s6.py:958`)가 ADR-0001 2.6(FAQPage를 두지 않음)과 달리 `faq_required` 기본값 True로 `faq_missing`을 내는데, ADR을 지키면서 task 범위 안에서 풀 방법이 없음 · 세션 a421e39c-9609-43ce-8518-7456fc52d1fb · 기록: ultra_run_one (2026-11-12)
