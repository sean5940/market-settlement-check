<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-5
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m, TASK-3, TASK-4]
implements: [REQ-market-settlement-check-010, REQ-market-settlement-check-011, REQ-market-settlement-check-012, REQ-market-settlement-check-013, UX-market-settlement-check-02]
tested-by: [TC-market-settlement-check-008, TC-market-settlement-check-010, TC-market-settlement-check-025, TC-market-settlement-check-026, TC-market-settlement-check-027, TC-market-settlement-check-028, TC-market-settlement-check-029, TC-market-settlement-check-053]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-5-5a53412f3ba4
---

# TASK-5: 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내

## 1. 목적

`/result` 에 차이 건수, 요약 칸 여덟(곧 거르기), 결과 표, 근거 줄 시트, 결과 CSV 내려받기, 유료 기능 안내를 보인다. 결과는 세션 메모리에서만 읽고 결과 없이 열면 `/` 로 바꿔 보낸다.

- 연결되는 brief 능력 (Capability): UX-market-settlement-check-02, REQ-market-settlement-check-010~013
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 셀러가 분류별로 결과를 걸러 보고 행마다 원본 근거 줄을 확인하고 CSV 로 내려받고 가격 안내로 갈 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/app/result/page.tsx` 와 그 부품(요약 칸·결과 표·근거 줄 시트·유료 안내), 금액 표시 형식 함수(`Intl.NumberFormat('ko-KR')` + 「원」)
- 명시적 제외 (non-goals): `reconcile_complete`·`upsell_impression` 이벤트(TASK-6). `/result` 의 `noindex` 메타(TASK-7). 대조 규칙(TASK-2).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-3 세션 Provider 의 결과·거르기 상태, TASK-4 의 `/pricing` 과 「결과로 돌아가기」(`router.back()`). 그 TC(001~007·009·011~014·030~033·045)가 green 그대로여야 한다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(세션·레이아웃·UI 부품), TASK-4(TC-029 가 `/pricing` 과 돌아가기를 끝까지 본다)
- 외부 자원·결정: UX-02 화면 명세(brief.md 5.2절), UXDR-0001(brief.md 5.4절)

## 4. 검증 기준

- [ ] V1: [integration] TC 008·010·025·026·027·028·029·053 이 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-0(08|10|2[5-9]|53)`).
- [ ] V2: 요약 칸 금액 셈법이 UX-02 1절과 같다(차이 넷은 차액 합, 일치는 정산 금액 합, 정산 대기는 남은 금액 합, 대조 기간 밖은 기대 금액 합, 전체는 건수만). F-MIX 에서 TC-025 기대값(미정산 1건 -41,000원 … 대조 기간 밖 2건 12,000원, 전체 10건, 차이 4건)으로 확인한다.
- [ ] V3: 근거 줄 시트가 `role="dialog"`·`aria-modal="true"` 이고 포커스를 안에 가두며 「닫기」·ESC·덮개 누름으로 닫히고 포커스가 연 「근거 보기」 로 돌아온다. 결과 없이 `/result` 를 열면 `router.replace('/')` 다.
- [ ] V4: UX-02 4절 Key 21개가 모두 `data-ux-key` 로 있고 보이는 문구가 UX-02 3절과 같다(「예시」 줄 제외). 숫자 칸은 `tabular-nums`·오른쪽 맞춤이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다.
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 TASK-1~4 가 받은 TC 가 green 그대로다.

## N. Notes

- 결과 표 정렬(차이 먼저, 차액 절댓값 큰 순)은 디자이너가 정한 표시 순서다. 시험은 정렬에 기대지 않는다.
- CSV 는 거르기와 상관없이 결과 전체다(UX-02 4절, TC-028).
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
