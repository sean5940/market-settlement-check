<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: market-settlement-check
task-id: TASK-4
kind: impl
owner_function: engineer
risk: high
deps: [TASK-0m, TASK-3]
implements: [REQ-market-settlement-check-014, REQ-market-settlement-check-015, UX-market-settlement-check-03]
tested-by: [TC-market-settlement-check-030, TC-market-settlement-check-031, TC-market-settlement-check-032, TC-market-settlement-check-033, TC-market-settlement-check-045]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 가격 안내·사전 등록 화면(UX-03)과 Firestore 규칙

## 1. 목적

`/pricing` 에 월 9,900원과 출시 전·결제 없음 문장을 보이고, 이메일과 수집 동의를 검사한 뒤 Firestore `preregistrations` 에 문서 하나를 만든다. 보안 규칙은 만들기만 허용한다.

- 연결되는 brief 능력 (Capability): UX-market-settlement-check-03, REQ-market-settlement-check-014(가격 안내), 015(사전 등록)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 셀러가 가격을 보고 이메일을 사전 등록하며, 실패하면 같은 이메일로 다시 시도할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/app/pricing/page.tsx` 와 그 부품, `apps/web/lib/preregister.ts`(`validatePreregistration`·`submitPreregistration`, `firebase/firestore/lite` `addDoc`, `/__/firebase/init.json` 에서 설정 받기, `PREREGISTER_EMULATOR_HOST` 면 에뮬레이터), 저장소 루트 `firestore.rules`
- 명시적 제외 (non-goals): 결과 화면과 「가격 보기」 링크(TASK-5). `pricing_view`·`preregister_submit` 이벤트(TASK-6). 운영 프로젝트 규칙 배포(S6 또는 사람, ADR-0001 N절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-3 의 레이아웃·테마·`components/ui/`. TC-001~007·009·011~014 가 green 그대로여야 한다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(공용 UI 부품·테마·레이아웃을 함께 쓴다)
- 외부 자원·결정: ADR-0001 2.3·2.4(context/TASK-4.md), UX-03 화면 명세(brief.md 5.3절)

## 4. 검증 기준

- [ ] V1: [integration] TC 030·031·032·033 이 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-03[0-3]`). 에뮬레이터 `preregistrations` 에 성공 때만 1건이 생기고 입력 오류 때는 0건이다.
- [ ] V2: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"` 가 green 이다.
- [ ] V3: `firestore.rules` 가 `match /preregistrations/{id}` 에서 `create` 만 허용하고 필드가 `email`·`consent`·`createdAt`·`source` 넷뿐이며 `email` 이 254자 이하이고 `@` 와 도메인을 가진 문자열, `consent == true` 일 때만 받는다. `allow read, update, delete: if false;` 줄이 있고 다른 경로는 모두 거부한다(`grep -c "allow read, update, delete: if false" firestore.rules` 가 1, `grep -c "keys().hasOnly" firestore.rules` 가 1 이상). 에뮬레이터에 필드 다섯인 문서와 `consent: false` 문서를 REST 로 만들면 둘 다 403 이다(명령과 응답 코드를 구현 문서 6절에 남긴다).
- [ ] V4: Firebase 웹 설정과 측정 ID 가 코드에 적혀 있지 않다(`grep -rnE "apiKey|projectId:\s*'|G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components` 0건). 오프라인이면 바로, 아니면 `PREREGISTER_TIMEOUT_MS` 10초 안에 응답이 없을 때 `{ ok: false, error: 'network' }` 다.
- [ ] V5: UX-03 4절 Key 11개가 모두 `data-ux-key` 로 있고 보이는 문구가 UX-03 3절과 같다. `input` 은 이메일(`type=email`·`autocomplete=email`)과 동의 체크 둘뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다.
- [ ] V6: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공한다.

## N. Notes

- 이메일은 앞뒤 공백을 지우고 소문자로 저장한다(ADR-0001 2.4). 이메일은 이벤트·로그에 싣지 않는다.
- 동의 라벨 옆 처리방침 링크는 S6 문서가 생긴 뒤 더한다(UX-03 N절). 이 task 는 넣지 않는다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
