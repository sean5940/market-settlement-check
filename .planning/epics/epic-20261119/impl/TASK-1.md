<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-1.md
  - .planning/epics/epic-20261119/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 아래 고정 요소를 동의 상태 하나로 고르고 높이만큼 본문 끝 여백을 둔다

## 판정 요약

- 만드는 것: `subscribeConsent` 본체, `useConsentState`·`isActionBarFixed`·`useBottomFixedHeight` 본체, `ActionBar` 본체, 동의 띠를 `unset` 일 때만 그리고 `data-bottom-fixed="consent"` 를 다는 변경, `StartBar` 를 `ActionBar` 로 감싸기, `layout.tsx`·`globals.css` 의 옛 두 변수를 `--bottom-fixed-h` 하나로 바꾸기. 작은 변경 예외가 아니다(파일 여덟 이상). 다만 한 batch 로 묶이는 한 덩어리라 이 세션이 직접 구현했다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다.
- 가정(관습적 선택):
  - (1) 높이는 `getBoundingClientRect().height` 를 올림해 쓴다(TC-004 의 「올림한 정수」).
  - (2) `active` 가 아닌 `useBottomFixedHeight` 인스턴스는 변수를 건드리지 않는다. 동의 띠와 행동 바가 한 화면에서 번갈아 마운트될 때 서로의 값을 덮지 않으려는 것이다.
  - (3) 동의 띠 문구 줄은 `text-sm`(14px), 줄 사이 간격은 10px 로 정했다. 375px 에서 문구 한 줄이면 약 98px 다.
- 남은 위험: 375×667 실제 높이(98px·133px 이하)와 TC-004·005·006 은 브라우저가 있어야 잰다. 이 세션에서는 못 돌렸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | `subscribeConsent` 본체. `setConsent` 가 저장·gtag 삽입 뒤 구독자에게 새 값을 알린다 |
| `apps/web/lib/use-consent.ts` | 수정 | `useSyncExternalStore` 로 `pending`(서버·hydration 전)·`unset`·`granted`·`denied` |
| `apps/web/lib/bottom-fixed.ts` | 수정 | `isActionBarFixed`·`useBottomFixedHeight` 본체 |
| `apps/web/components/action-bar.tsx` | 수정 | 고정이면 `fixed inset-x-0 bottom-0` 과 `data-bottom-fixed="action-bar"` |
| `apps/web/components/consent-banner.tsx` | 수정 | `unset` 일 때만 그림, `data-bottom-fixed="consent"`, 기준점 `lg`, 두 버튼을 같은 outline 꼴로 |
| `apps/web/app/_upload/start-bar.tsx` | 수정 | 바깥 묶음을 `ActionBar` 로 바꾼다. 안쪽 안내·버튼·Key 는 그대로 |
| `apps/web/app/layout.tsx` | 수정 | body 아래 여백 클래스를 지운다 |
| `apps/web/app/globals.css` | 수정 | `body` 의 `padding-bottom`·`html` 의 `scroll-padding-bottom` 이 `--bottom-fixed-h` 를 읽고 다크 `--border` 주석을 DESIGN.md `dark-rule` 로 바로잡는다 |
| `apps/web/components/__tests__/consent-banner.test.tsx`, `apps/web/app/__tests__/start-bar.test.tsx` | 수정 | 옛 변수 기준을 새 변수 기준으로 |
| `apps/web/lib/__tests__/bottom-fixed.test.tsx` | 신규 | ADR-0003 2.1 약속 단언 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 아래 고정 요소를 동의 상태 하나로 고른다 | 위 2절 전부 | 래퍼 `gate_verify.sh --base origin/epic/epic-20261119` green, `npx vitest run test/regression/epic-20261119` 0, ui_lint 0건, 옛 변수 Grep 0줄 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미확인 · integration TC-004 는 브라우저 시험이라 이 세션에서 못 돌렸다(오케스트레이터의 tc_runners 가 판정). 구현은 TC 원문과 맞대어 읽었다<br>V2 미확인 · integration TC-005 같은 사유. 단위 시험이 두 버튼이 같은 variant 이고 `h-11`(44px)임을 본다<br>V3 미확인 · integration TC-006 같은 사유<br>V4 충족 · widget `apps/web/test/regression/epic-20261119` 3 파일 3 건 통과<br>V5 충족 · unit `apps/web/lib/__tests__/bottom-fixed.test.tsx`·`consent-banner.test.tsx`·`start-bar.test.tsx`. 래퍼 끝 줄 `GATE_VERIFY_RESULT=green checks=5 sha=156c077`<br>V6 충족 · static Grep 으로 옛 두 변수 이름이 `app`·`components`·`lib` 에서 0건<br>V7 충족 · static `ui_lint.py apps/web` 출력 없음, tsc·eslint 는 래퍼 게이트 green<br>V8 충족 · static 바꾼 경로가 2절 안이다(`e2e`·`test`·`upload-screen.tsx` 는 안 건드림) | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 내보내는 이름은 모두 TASK-0a 스텁에 있던 것이라 시그니처가 바뀌지 않는다 | 해당 없음(브라우저 시험이 구현 전 red 를 맡는다. 단위 시험은 스텁이 `false`·빈 함수를 내던 때 같은 단언이 깨지는 설계다) | 테스트: `apps/web/lib/__tests__/bottom-fixed.test.tsx` ← V5 — 케이스 6개 / 경계값 1(올림 98.2→99)·단위 변환 0·판정 순서 1(`active` 가 아닌 인스턴스는 변수 유지)·null 빈값 0·화면 동작 4<br>테스트 이름: 제목을 ADR-0003 2.1 문장과 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V5 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 156c077
- 리뷰 반영: 동의 띠 바탕을 task Notes 대로 `bg-surface` 로 바꿨고, 띠와 행동 바를 함께 그려 「거절」 뒤 고정 요소가 하나인지 보는 단위 시험을 `start-bar.test.tsx` 에 더했다. 반영 뒤 래퍼 `GATE_VERIFY_RESULT=green`.
- TC 재작업(tc_mismatch): TC-004·005 가 red 였다. 두 시험은 `ux.epic_20261119.01.consent_band`·`consent_accept`·`consent_reject` 속성으로 띠와 버튼을 찾는데 `consent-banner.tsx` 에 그 Key 가 없었다. 세 Key 를 달고 `consent-banner.test.tsx` 에 속성 단언을 더했다. 브라우저 시험은 이 세션에서 돌릴 수 없어(Playwright 는 허용 목록 밖) 원인은 시험과 구현을 읽어 추정했고 재판정은 오케스트레이터의 tc_runners 가 한다. 반영 뒤 래퍼 `GATE_VERIFY_RESULT=green`, `ui_lint.py` 출력 없음.
- 알려진 빈 곳: `localStorage.setItem` 만 실패하고 `getItem` 은 되는 드문 브라우저에서는 `getConsent()` 가 계속 `unset` 이라 띠가 남는다. 옛 코드는 `answered` 상태로 숨겼다. `getConsent` 를 바꾸지 않는 비목표 때문에 이 PR 은 손대지 않았다.
- `use-consent.ts` 는 `./analytics` 를 상대 경로로 가져온다(스텁 때 그대로).
