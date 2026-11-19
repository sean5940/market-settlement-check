<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-2.md
  - .planning/epics/epic-20261119/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 첫 화면에 서비스 이름 머리 바·설명 문장·결과 예시를 두고 좁은 폭 안내와 넓은 폭 2단을 맞춘다

## 판정 요약

- 만드는 것: `SiteHeader`·`SampleResult` 본체, `SAMPLE_ROWS` 네 줄, 첫 화면의 설명 문장·2단 배치, 끌어다 놓기 안내·점선·아이콘을 `lg` 미만에서 감추기, `/`·`/result` 의 h1 을 머리 바 하나로 모으기. 작은 변경 예외가 아니다(파일 열 개 안팎). 한 덩어리로 묶여 이 세션이 한 batch 로 직접 구현했다(subagent 위임 생략).
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다.
- 가정(관습적 선택):
  - (1) `CATEGORY_LABELS` 는 이미 `lib/reconcile/types.ts` 가 내보낸다. 새로 만들지 않고 `SampleResult` 가 그대로 읽는다. `SAMPLE_ROWS` 를 가져오는 쪽이 아니라 분류 이름만 읽는 방향이라 V8 을 어기지 않는다.
  - (2) 올리기 구획 제목 h2 와 비전송 안내(자물쇠 아이콘 포함)는 `DropZone` 큰 꼴 안에 둔다. 좁은 폭에서 한 면(surface)으로 읽히게 하려는 것이다.
  - (3) `lg` 2단은 grid 로 하고 DOM 순서를 좁은 폭 순서(올리기 → 예시 → 파일 안내)로 둔다. `lg` 에서만 예시를 오른쪽 단에 두 행에 걸쳐 놓는다.
  - (4) 처리 중 화면에도 머리 바를 그리고 `min-h-dvh` 를 뺐다(머리 바와 합쳐 화면을 넘기지 않으려는 것이다).
- 남은 위험: 375×667 스크롤 전 배치(TC-001)·1280 배치(TC-007)·다크 선 색(TC-008)은 브라우저 시험이라 이 세션에서 못 돌렸다. 설명 문장이 다섯 줄 이상으로 접히면 「파일 선택」 이 띠 위에 들지 못할 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/components/site-header.tsx` | 수정 | 머리 바 본체. h1 과 `border-b border-border`, `action` 자리 |
| `apps/web/components/sample-result.tsx` | 수정 | 결과 예시 표 본체와 이 에픽 Key |
| `apps/web/lib/sample-result.ts` | 수정 | `SAMPLE_ROWS` 네 줄 |
| `apps/web/app/_upload/upload-screen.tsx` | 수정 | 머리 바·설명 문장·2단, 제목 단계 |
| `apps/web/app/_upload/drop-zone.tsx` | 수정 | `lg` 미만에서 안내·점선·아이콘 감춤, `drop_hint` Key, 비전송 안내 |
| `apps/web/app/_upload/progress-panel.tsx` | 수정 | 제목을 h2 로 |
| `apps/web/app/result/_result/result-view.tsx` | 수정 | 머리줄을 `SiteHeader` 로, `02.diff_count` 를 h2 로 |
| `apps/web/app/__tests__/upload-page.test.tsx` | 수정 | h1·설명 문장 단언을 새 명세로 |
| `apps/web/app/__tests__/first-screen.test.tsx` | 신규 | `SAMPLE_ROWS`·`SampleResult`·머리 바·h1 하나 단언 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 첫 화면에 머리 바·설명 문장·결과 예시를 두고 폭별 배치를 맞춘다 | 위 2절 전부 | 래퍼 `gate_verify.sh --base origin/epic/epic-20261119` green, `npx vitest run test/regression/epic-20261119` 0, ui_lint 0건 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미확인 · integration TC-001 은 브라우저 시험이라 이 세션에서 못 돌렸다(오케스트레이터의 tc_runners 가 판정)<br>V2 미확인 · integration TC-002 같은 사유. 단위 시험이 Key·th scope·예시 값을 본다<br>V3 미확인 · integration TC-003 같은 사유. 단위 시험이 파일을 받은 뒤 `lead`·`sample` 이 없고 안내 문구가 `hidden lg:block` 임을 본다<br>V4 미확인 · integration TC-007 같은 사유<br>V5 미확인 · integration TC-008 같은 사유. 머리 바 아래 선은 `border-b border-border` 하나다<br>V6 충족 · widget `apps/web/test/regression/epic-20261119` 3 파일 3 건 통과<br>V7 충족 · unit `apps/web/app/__tests__/first-screen.test.tsx`·`upload-page.test.tsx`. 래퍼 끝 줄 `GATE_VERIFY_RESULT=green checks=5 sha=93da0cd`<br>V8 충족 · static Grep 으로 `SAMPLE_ROWS` 가 `lib/sample-result.ts`·`components/sample-result.tsx`·단위 시험 세 파일에만 있고 `lib/reconcile` 에는 없다<br>V9 부분 충족 · 게이트 운영 빌드 green. `seo_static.py` 는 allowlist 밖이라 거부됐다. 대신 `apps/web/out/index.html` 을 Grep 해 h1 하나(「정산 맞춤표」)·title·description·og·JSON-LD·`/privacy`·`/operator` 링크·「대조하면 이렇게 나옵니다」 가 있음을 확인했다<br>V10 충족 · static `ui_lint.py apps/web` 출력 없음, `[9xxpx]`·`[60rem]` Grep 0줄<br>V11 충족 · 바꾼 경로가 2절 안이다 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 내보내는 이름은 모두 TASK-0a 스텁에 있던 것이라 시그니처가 바뀌지 않는다 | 해당 없음(브라우저 시험이 구현 전 red 를 맡는다. 단위 시험은 스텁이 빈 값을 내던 때 같은 단언이 깨지는 설계다) | 테스트: `apps/web/app/__tests__/first-screen.test.tsx` ← V7 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1(파일을 받은 뒤 설명·예시가 사라짐)·null 빈값 0·화면 동작 5<br>테스트 이름: 문장 그대로 명세 문구와 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V7 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 93da0cd
- 시험 수정: `upload-page.test.tsx` 의 빈 화면 시험이 옛 h1 글자·옛 설명 문장을 단언해 새 명세 문구로 바꿨다. 엔지니어 소유 시험이다.
