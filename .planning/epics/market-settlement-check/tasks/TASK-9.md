<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-9
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m, TASK-8]
implements: [REQ-market-settlement-check-017, NFR-market-settlement-check-01, NFR-market-settlement-check-02, NFR-market-settlement-check-03, NFR-market-settlement-check-04]
tested-by: [TC-market-settlement-check-037, TC-market-settlement-check-038, TC-market-settlement-check-039, TC-market-settlement-check-040, TC-market-settlement-check-054]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-9.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-9-77196ac679dc
---

# TASK-9: 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간)

## 1. 목적

세 화면을 잇는 흐름 전체에서 비기능 요구를 맞춘다. 페이지를 연 뒤 연결이 끊겨도 대조·결과·CSV·가격 안내가 돌고, 파일 내용이 어떤 요청에도 실리지 않으며, 1280·375px 에서 넘침이 없고, 접근성·처리 시간 기준을 지킨다. 어긋나는 곳을 고치는 마지막 통합 task 다.

- 연결되는 brief 능력 (Capability): REQ-market-settlement-check-017, NFR-market-settlement-check-01~04
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 셀러가 연결이 끊긴 채로도 파일 올리기부터 CSV 내려받기까지 끝낼 수 있고, 파일이 밖으로 나가지 않는다는 안내가 사실이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 세 화면과 레이아웃의 넘침·대비·라벨 수정, 첫 진입 뒤 prefetch·워커 미리 띄우기 확인, 필요하면 `lib/reconcile/**` 성능 수정
- 명시적 제외 (non-goals): 새 기능·새 화면. 서비스 워커(ADR-0001 2.3, 첫 진입 전 오프라인은 범위 밖).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1~8 이 받은 모든 TC.

## 3. 의존성

- 선행 task: TASK-0m, TASK-8(세 화면·이벤트·SEO·바닥 링크가 모두 들어간 뒤의 흐름을 본다)
- 외부 자원·결정: 기준 PC·Lighthouse·실제 판매자센터·WING 파일은 S5 서명이 맡는다.

## 4. 검증 기준

- [ ] V1: [integration] TC 037·039 가 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-0(37|39)`). TC-041(화면 폭)은 TASK-7·8 이 받았고 여기서는 V2 전체 실행에 든다. TC-039 는 동의 수락 상태로 돌고 POST·PUT 요청이 Firestore 에뮬레이터 주소뿐이다.
- [ ] V2: [integration] 인수 스위트 전체가 green 이다: `cd apps/web && npx vitest run test/acceptance` 실패 0, 그리고 TASK-3 N절 명령으로 `npx playwright test`(패턴 없이) 실패 0.
- [ ] V3: [device] TC 038(기준 PC 10초)·040(Lighthouse 접근성 90)·054(실제 마켓 파일)는 device_manual 이라 이 task 검증의 실행 수에서 빠지고 S5 서명으로 판정한다. 이 task 는 서명이 가능한 상태를 확인한다: 고정 파일 생성기의 F-BIG(주문 3,000행·정산 10,000행)로 로컬 운영 빌드에서 「대조 시작」 부터 결과 표까지 1회 잰 값과, 세 화면의 axe 또는 Lighthouse CLI 접근성 결과를 구현 문서 6절에 적는다.
- [ ] V4: `references/ui-quality.md` 5절 출시 전 확인 아홉 줄을 세 화면에 대해 한 줄씩 확인하고 결과를 구현 문서 6절에 적는다(375·1280 넘침, 첫 로드 `scrollY` 0·콘솔 오류 0, 다크 대비, 키보드만으로 주 흐름, 동작 줄이기, ui_lint 0, 빈·로딩·오류 상태, Title Case 없음).
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다.

## N. Notes

- TC-054 가 형식 모름이나 틀린 기본 연결을 내면 ADR-0002 2.1·2.2 표를 고칠 결함이다. 이 task 에서 표를 바꾸지 않고 S5 결함으로 남긴다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
