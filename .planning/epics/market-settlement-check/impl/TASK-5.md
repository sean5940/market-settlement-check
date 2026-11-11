<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-11
last-reviewed: 2026-11-11
status: active
epic-key: market-settlement-check
task-id: TASK-5
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-5.md
  - .planning/epics/market-settlement-check/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내

## 판정 요약

- 만드는 것: `/result` 화면. 결과가 없으면 `router.replace('/')`, 있으면 머리(서비스 이름·새로 대조), 범위 줄, 차이 건수와 시차 설명(0건이면 차이 없음 문구), 요약 칸 여덟(거르기 버튼), 결과 표, 근거 줄 시트, 결과 CSV 내려받기, 유료 안내. 영향 파일 14개, batch 5개(표시 규칙 / 머리·요약 칸 / 결과 표 / 근거 줄 시트 / CSV·유료 안내). 요약 금액은 TASK-2 의 `result.summary` 를 그대로 보이고 다시 셈하지 않는다.
- 지금 판정할 것(task V·brief 와 다르게 가거나 명세에 없어 정한 것):
  - (1) task V4 는 "UX-02 4절 Key 21개"라 했으나 brief 5.2 의 Key 표는 20개다(new_reconcile, diff_count, no_diff, summary, filter 여덟, csv_download, result_table, row_open, empty_filtered, detail_panel, detail_close, upsell, upsell_pricing). 20개를 모두 달고 시험도 20개를 단언한다. 21번째는 brief 로 알 수 없다.
  - (2) 화면 명세 default 문장에 머리 배치가 없다. 보이는 문구 표의 「정산 맞춤표」 와 「새로 대조」 를 맨 위 한 줄(왼쪽 이름, 오른쪽 버튼)에 둔다. V4 가 3절 문구 일치를 요구해 두 문구는 반드시 보여야 한다.
  - (3) 시차 설명은 차이 1건 이상일 때만 보인다. 차이 0건이면 시차 설명 대신 확인 아이콘, 「차이가 없습니다.」, 정산 대기 줄을 보인다(empty 상태 설명에 시차 줄이 없다). 정산 대기가 0건이면 그 줄은 뺀다(「정산 대기 0건은 …」 이 어색하다).
  - (4) 정산 대기 행의 시트 요약은 「차액 {금액}원」 대신 「남은 금액 {n}원」 으로 쓴다(표 차액 칸과 맞춤). 명세 문구는 차액 하나뿐이다.
  - (5) 표 정렬은 요약 칸 순서의 분류(차이 넷, 일치, 정산 대기, 대조 기간 밖)를 먼저 가르고 같은 분류 안에서 차액 절댓값이 큰 순이다. context 의 "같은 분류 안에서" 를 그렇게 읽었다. 시험은 정렬에 기대지 않는다.
  - (6) 눌린 요약 칸을 다시 눌러도 풀리지 않는다. 전체로 돌아가는 길은 「전체」 칸이다.
- 남은 위험: V1 integration(Playwright)은 워커가 chromium 을 못 쓰면 task 검증·PR CI 몫이다. 375·1280 폭의 넘침과 "1280px 에서 요약 칸 넷씩 두 줄, 표 가로 스크롤 없음"은 jsdom 이 못 재고(지난 task 에서 `web_shot.py` 가 playwright 를 못 찾아 실패) 메인·사람이 본다. 결과 4000행을 DOM 에 다 그린다. `GATE_MAPPING=green` 은 배정만 본 결과다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| task V4 의 Key 21개 중 brief 5.2 에 없는 1개 | 사람(S3 `ux/keys.md` 원문) | keys.md 에서 21번째 Key 와 그 요소를 확인해 알려 준다. 없으면 task V4 를 20개로 고친다. |

## 1. 가정·전제

- A1: 컨테이너는 라우트 `/result`(ADR-0001 2.1)이고 근거 줄 시트는 같은 화면 안 요소(`role=dialog`)다. 시트를 별도 라우트나 병렬 라우트로 두는 안은 뺀다. 결과가 세션 메모리에만 있어 직접 열면 비어 있고, 정적 내보내기라 서버 경로도 없으며, UXDR-0001 이 "표 행을 펼치는 대신 시트"로 정했다.
- A2: 이 화면은 `next/navigation` 에서 `useRouter` 만 쓴다(QA 하네스 대역이 그것 하나만 낸다). `page.tsx` 는 게이트(결과가 `null` 이면 effect 에서 `replace('/')`, 그 사이 `<main />`)이고 본문은 `ResultView({ result })` 다. 훅은 `ResultView` 안에 둬 조건부 호출을 피한다. 거르기는 세션의 `filter`·`setFilter` 를 쓴다(`/pricing` 에서 돌아와도 같은 거르기). 시트 열림은 지역 상태다.
- A3: 새로 대조는 `leaving` ref 를 세워 `reset()` 과 `router.replace('/')` 를 한 번씩만 부른다. `reset()` 으로 결과가 `null` 이 되면 게이트 effect 도 `replace('/')` 를 부르므로 ref 로 건너뛴다.
- A4: `_result/format.ts` 의 순수 함수: `formatWon`(`Intl.NumberFormat('ko-KR')`, 음수는 앞에 `-`, 0 은 `0원`), `rangeText`(`{마켓}, 정산일 2026.10.01 ~ 2026.10.31`, IsoDate 의 `-` 를 `.` 로), `sortResultRows`, `expectedText`(`expected` 가 `null` 이면 `-`), `diffText`(정산 대기이고 `remaining` 이 있으면 `남은 금액 {n}원`, 아니면 `formatWon(diff)`), `SUMMARY_ORDER`. 마켓 이름 상수는 `csv.ts` 가 내보내지 않아 여기에 둔다(TASK-2 소유 파일은 고치지 않는다).
- A5: 시트는 `role="dialog" aria-modal="true"`, `aria-labelledby` 는 제목 「근거 줄」, `tabIndex={-1}` 이다. 열 때 시트로 포커스를 옮기고, 열려 있는 동안 `document` keydown 하나로 Escape 는 닫기, Tab·Shift+Tab 은 시트 안 포커스 가능 요소로 순환시킨다. 덮개는 시트 바로 앞 형제 요소이고 누르면 닫는다. 닫을 때 연 「근거 보기」 요소를 `focus()` 한다(행 `key` 가 `row.id` 라 닫는 동안 버튼이 사라지지 않는다). 시트 본문은 파일 이름·행 번호·원래 열 이름·값을 `dl` 로 낸다. 값은 원본 문자열 그대로이고 빈 셀은 빈 글자다.
- A6: 문구는 brief 5.2 의 「보이는 문구」 표 글자 그대로 쓰고 「예시」 줄은 옮기지 않는다. 표 머리는 3절 글자(분류·묶음 키·기대 금액·정산 금액 합·차액·정산 줄·근거)다(context 의 「정산 줄 수」 는 요약이다). 「근거 보기」 버튼의 `aria-label` 은 `근거 보기, 묶음 키 {키}` 로 보이는 글자를 앞에 둔다(같은 이름 버튼이 행 수만큼 생겨서).
- A7: 「가격 보기」 는 `next/link` `<Link href="/pricing">` 에 `buttonVariants('outline')` 를 입힌다. 「결과 CSV 내려받기」 는 이 화면의 주 행동이라 기본(primary) 버튼이고, CSV 는 거르기와 무관하게 `downloadResultCsv(result)` 로 결과 전체를 낸다.
- A8: 모양. 테마 역할 토큰만 쓰고 hex·`rgb(` 를 화면 코드에 쓰지 않는다. 글자 굵기는 400·600 둘뿐이다. 요약 칸은 같은 카드 격자가 아니라 모바일 1열 구분선 목록, `md` 이상 4열(`md:grid-cols-4`)이고 칸은 `bg-surface`·`border-2 border-transparent`, 눌리면 `aria-pressed:border-primary` 다. 금액은 24px 600, 분류 이름은 12px 600(차이 넷만 `text-alert`), 표 본문은 14px 이다. 시트 위 모서리 12px 와 그림자는 DESIGN.md 4절 값이다. 그림자 값은 `globals.css` 의 `@theme inline` 에 `--shadow-sheet` 한 줄로 더하고 `shadow-sheet` 로 쓴다(`rgba(` 가 화면 코드에 안 들어가게). 시트 높이는 `max-h-5/6 overflow-y-auto` 로 단계 밖 값을 피한다.

## 2. 영향 파일

qmd 색인이 0건이라 Glob·Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/result/page.tsx` | 수정 | 스텁 `<main />` 을 게이트(`replace('/')`)와 `ResultView` 렌더로 바꾼다 | read |
| `apps/web/app/result/_result/keys.ts` | 신규 | `UX2` 상수 20개(전체 글자, `_upload/keys.ts` 와 같은 방식) | read |
| `apps/web/app/result/_result/format.ts` | 신규 | 금액·범위 문구·정렬·칸 문구 순수 함수 | read |
| `apps/web/app/result/_result/result-view.tsx` | 신규 | 머리·차이 건수·요약·표·CSV·유료 안내 조립, 시트 열림 상태 | read |
| `apps/web/app/result/_result/summary-filter.tsx` | 신규 | 요약 칸 여덟(거르기 버튼, `role=group`) | read |
| `apps/web/app/result/_result/result-table.tsx` | 신규 | 결과 표, 거른 결과 없음 문구, 「근거 보기」 버튼 | read |
| `apps/web/app/result/_result/detail-sheet.tsx` | 신규 | 근거 줄 시트(dialog, 포커스 가두기, 닫기 셋) | read |
| `apps/web/app/result/_result/upsell-notice.tsx` | 신규 | 유료 기능 안내와 「가격 보기」 | read |
| `apps/web/app/globals.css` | 수정 | `--shadow-sheet` 토큰 한 줄 추가(기존 값 그대로) | read |
| `apps/web/app/result/__tests__/format.test.ts` | 신규 | 금액·정렬·칸 문구 경계 | read |
| `apps/web/app/result/__tests__/result-summary.test.tsx` | 신규 | 게이트·머리·차이 건수·요약 칸·거르기 | read |
| `apps/web/app/result/__tests__/result-table.test.tsx` | 신규 | 표 행·정산 대기·빈 분류·숫자 칸 | read |
| `apps/web/app/result/__tests__/detail-sheet.test.tsx` | 신규 | 시트 열기·닫기·포커스·주문 없음 | read |
| `apps/web/app/result/__tests__/result-actions.test.tsx` | 신규 | CSV 인자·가격 보기·Key 20개 | read |

**손대지 말 것**: TASK-3 세션 Provider 의 결과·거르기 상태(`lib/session/*`), `lib/reconcile/*`(TASK-2 의 `summarize`·`csv.ts` 포함), `components/ui/*`, `app/layout.tsx`, `app/page.tsx`·`app/_upload/*`, TASK-4 의 `app/pricing/*`(「결과로 돌아가기」 는 `router.back()` 그대로), `lib/analytics.ts`·`components/consent-banner.tsx`(TASK-6), `package.json`·lock(의존성 추가 금지), QA 시험(`test/acceptance/*`·`e2e/acceptance/*`, 읽기만). TC 001~007·009·011~014·030~033·045 가 green 그대로여야 한다.

## 3. Commit 로드맵

게이트 명령 줄임말 G: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check --only <시험 파일>`. 화면 batch 는 2~5 이고 batch 마다 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0 을 더한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표시 규칙(금액·범위·정렬·칸 문구) | `app/result/_result/keys.ts`, `app/result/_result/format.ts`, `app/result/__tests__/format.test.ts` | G `apps/web/app/result/__tests__/format.test.ts` |
| 2 | 화면 머리·차이 건수·요약 칸 (화면) | `app/result/page.tsx`, `app/result/_result/result-view.tsx`, `app/result/_result/summary-filter.tsx`, `app/result/__tests__/result-summary.test.tsx` | G `apps/web/app/result/__tests__/result-summary.test.tsx`, ui_lint |
| 3 | 결과 표 (화면) | `app/result/_result/result-table.tsx`, `app/result/_result/result-view.tsx`, `app/result/__tests__/result-table.test.tsx` | G `apps/web/app/result/__tests__/result-table.test.tsx`, ui_lint |
| 4 | 근거 줄 시트 (화면) | `app/result/_result/detail-sheet.tsx`, `app/result/_result/result-table.tsx`, `app/result/_result/result-view.tsx`, `app/globals.css`, `app/result/__tests__/detail-sheet.test.tsx` | G `apps/web/app/result/__tests__/detail-sheet.test.tsx`, ui_lint |
| 5 | CSV 내려받기·유료 안내 (화면) | `app/result/_result/upsell-notice.tsx`, `app/result/_result/result-view.tsx`, `app/result/__tests__/result-actions.test.tsx` | G `apps/web/app/result/__tests__/result-actions.test.tsx`, ui_lint, 전체 게이트(`--only` 없이), N절 Playwright |

- batch 1 은 단위 변환(금액·날짜 점 표기)·판정 순서(정렬)·null 빈값(`expected` null, `remaining`)을, batch 2~5 는 화면 동작 판정(게이트·거르기·조건부 렌더·시트 열고 닫기·CSV 인자)을 새로 쓰고 시험 파일이 같은 batch 에 있다.
- 시트 신설과 그 배치(표의 「근거 보기」 연결)는 batch 4 한 번에 한다. batch 3 의 표는 「근거 보기」 열 없이 그린다(죽은 버튼을 두지 않는다).
- 줄 수는 시험을 뺀 변경 기준이다(batch 1 약 70, 2 약 170, 3 약 100, 4 약 140, 5 약 60). batch 4 가 200 을 넘으면 시트 포커스 순환(Tab 가두기)을 따로 batch 로 나눈다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3, 4, 5 | widget | 네 시험 파일이 TC 시나리오를 컴포넌트·하네스로 재현한다. 025: 요약 문구·거르기·`aria-pressed`·새로 대조가 `replace('/')`+`reset()`·빈 분류 문구. 026: 차이 0건 문구와 정산 대기 줄. 027: 시트 내용. 028: CSV 에 결과 전체. 029: 가격 보기 `href`. 053: 정산 대기 행 「남은 금액 3,000원」. 008·010: 표가 보이고 행에 기대 금액 칸이 있다 | [integration] TC 008·010·025·026·027·028·029·053 이 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-0(08\|10\|2[5-9]\|53)`). |
| V1 | 5 | integration | QA `e2e/acceptance/result.spec.ts`(025~029·053)와 `upload-start.spec.ts`(008·010)를 고치지 않고 돌린다. 명령 N절. 워커가 chromium 을 못 쓰면 task 검증·PR CI 가 돌리고 6절에 not-yet 로 적는다 | 위 V1 과 같다 |
| V2 | 1 | unit | `formatWon`: -41000→`-41,000원`, 0→`0원`, 20000→`20,000원`, 1234567→`1,234,567원` | 요약 칸 금액 셈법이 UX-02 1절과 같다(차이 넷은 차액 합, 일치는 정산 금액 합, 정산 대기는 남은 금액 합, 대조 기간 밖은 기대 금액 합, 전체는 건수만). F-MIX 에서 TC-025 기대값(미정산 1건 -41,000원 … 대조 기간 밖 2건 12,000원, 전체 10건, 차이 4건)으로 확인한다. |
| V2 | 2 | widget | `reconcile(fmixInput())` 로 화면을 그려 여덟 칸 글자가 QA `FMIX_SUMMARY` 와 같고(예: `미정산 1건 -41,000원`, `전체 10건`) `diff_count` 가 `차이 4건` | 위 V2 와 같다 |
| V3 | 4 | widget | `detail-sheet.test.tsx`: 열면 `role=dialog`·`aria-modal=true`, 포커스가 시트 안, Tab 을 시트 끝에서 누르면 첫 요소로 돌아옴(Shift+Tab 은 반대), 「닫기」·Escape·덮개 클릭이 각각 닫고 포커스가 연 「근거 보기」, 주문 없는 정산이면 「주문 파일에 이 묶음 키가 없습니다.」 | 근거 줄 시트가 role="dialog"·aria-modal="true" 이고 포커스를 안에 가두며 「닫기」·ESC·덮개 누름으로 닫히고 포커스가 연 「근거 보기」 로 돌아온다. 결과 없이 /result 를 열면 router.replace('/') 다. |
| V3 | 2 | widget | `result-summary.test.tsx`: 결과 없이 `renderApp('result')` 하면 `replace` 가 `'/'` 로 1회, 결과가 있으면 0회 | 위 V3 와 같다 |
| V4 | 2, 3, 4, 5 | widget | 각 batch 가 단 Key 를 `data-ux-key` 로 찾고 문구를 3절 글자와 정확히 대조한다. batch 5 는 brief 5.2 의 Key 20개를 시험 안 글자 목록으로 한 번에 확인한다(시트는 연 상태). batch 3 은 금액 칸 `td` 가 `text-right`·`tabular-nums` 를 갖는지 본다 | UX-02 4절 Key 21개가 모두 data-ux-key 로 있고 보이는 문구가 UX-02 3절과 같다(「예시」 줄 제외). 숫자 칸은 tabular-nums·오른쪽 맞춤이다. python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web 가 종료 0 이다. |
| V4 | 2, 3, 4, 5 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 화면 코드에 hex·`rgba(` 없음 | 위 V4 와 같다 |
| V5 | 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(npm ci·tsc·eslint·vitest(acceptance·e2e 제외)·build)를 `--only` 없이. TASK-1~4 시험이 그대로 green | [static] cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build 가 성공하고 TASK-1~4 가 받은 TC 가 green 그대로다. |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 수정 없음. 신규 파일뿐이고 `globals.css` 는 토큰 한 줄을 더할 뿐 기존 값을 안 바꾼다. 이 화면은 `useReconcileSession`·`downloadResultCsv`·`CATEGORY_LABELS`·`DIFF_CATEGORIES` 를 읽기만 한다. graphify skip 사유: MCP 연결 실패(CONNECTION_CLOSED)와 신규 파일 위주 변경이다.
- 리스크: `next/link` 가 QA 하네스의 `next/navigation` 대역(`useRouter` 만) 아래서 렌더되는지 이 환경에서 못 돌려 확인하지 못했다. batch 5 시험이 같은 대역으로 그려 바로 드러난다. 깨지면 `<a href="/pricing">` 에 `onClick` 으로 `preventDefault` 후 `router.push('/pricing')` 로 바꾼다.
- 리스크: 결과 4000행(`reconcile-scale` 규모)을 가상화 없이 그린다(의존성 추가 금지). 정렬·거르기는 `useMemo` 로 묶어 거르기를 누를 때만 다시 센다. 느리면 뒤 task 로 둔다.
- 리스크: 시트가 열려도 뒤 화면 스크롤은 잠그지 않고 뒤 요소에 `inert` 도 걸지 않는다. 포커스는 Tab 순환으로 가둔다. 거르기 상태는 URL 이 아니라 세션에 둔다(ADR-0001·UXDR-0001 결정).
- 대응: batch 마다 `--only` 로 닫고 batch 5 끝에 전체 게이트를 돌린다. 375·1280 폭과 다크는 `web_shot.py --out <dir> /result` 를 시도하고, 못 돌리면 사유를 6절에 적어 메인·사람에게 넘긴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit apps/web/app/result/__tests__/format.test.ts (formatWon -41000→`-41,000원`·0→`0원`·1234567→`1,234,567원`). V2 widget 칸 문구·V3·V4 는 batch 2 이후 몫. Key 는 brief 5.2 표의 20개를 전체 글자로 `UX2` 에 둠 (task V4 의 21개는 미결 사안으로 올라 있음) | skip: 신규 파일뿐이라 기존 export 심볼 변경 없음. graphify MCP 도 worktree 에서 막혀 있음 | 정렬 비교를 `Math.abs(b.diff) - Math.abs(a.diff)` 에서 `b.diff - a.diff` 로 바꾸면 정렬 시험 2건이 빨간불(`GATE_PARTIAL_RESULT=red`), 되돌리고 green 재확인 | 테스트: apps/web/app/result/__tests__/format.test.ts ← V2 — 케이스 11개 / 경계값 1·단위 변환 4·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · widget apps/web/app/result/__tests__/result-summary.test.tsx (TC-025 의 요약 문구·거르기·`aria-pressed`·새로 대조 `replace('/')` 1회+`reset()`, TC-026 의 「차이 0건」·「차이가 없습니다.」·정산 대기 줄). 빈 분류 문구·CSV·유료 안내는 batch 3·5, V1 integration 은 batch 5 몫. V2 충족 · widget 같은 파일 (F-MIX 여덟 칸 글자가 `FMIX_SUMMARY` 와 같고 `차이 4건`). V3 충족(batch 2 몫) · widget 같은 파일 (결과 없이 열면 `replace('/')` 1회, 결과가 있으면 0회). V4 충족(batch 2 몫) · widget 같은 파일 (Key 12개 new_reconcile·diff_count·no_diff·summary·filter 여덟을 `data-ux-key` 로 찾아 3절 글자와 대조) + static `ui_lint.py apps/web` 종료 0. 전체 게이트(`--only` 없이)도 green(`GATE_VERIFY_RESULT=green checks=5`) | skip: 신규 파일과 라우트 `page.tsx` 기본 내보내기 본문만 바뀜. 기존 export 심볼 시그니처 변경 없음. graphify MCP 도 worktree 에서 막혀 있음 | 세 판별자를 한 번에 틀리게 바꿈: 게이트 effect 의 `!leaving.current` 제거, 시차 설명 조건 `diffCount > 0` → `> 1`, 요약 칸 누름을 토글(`filter === category ? 'all' : category`)로. 시험 3건이 각각 빨간불(`3 failed \| 8 passed`, `GATE_PARTIAL_RESULT=red`), 되돌리고 green 재확인 | 테스트: apps/web/app/result/__tests__/result-summary.test.tsx ← V1·V2·V3·V4 — 케이스 11개 / 경계값 2·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 7<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응. 차이 1건(F-CP)과 0건(F-NODIFF)을 경계 쌍으로 둠. 머리·범위 줄 글자 대조 1건은 V4 가 3절 글자 대조를 widget 으로 요구해 남김. 대역은 `next/navigation`·`@/lib/reconcile/client` 둘(상한 미만)<br>주석 문체: 직역·의인화·자리 0건 (연결어미 뒤 쉼표 3곳은 문장을 나눠 고침) |
| 3 | V1 충족(batch 3 몫) · widget apps/web/app/result/__tests__/result-table.test.tsx (TC-008·010 의 `02.result_table` 과 행의 기대 금액 칸, TC-025 의 공제액 차이 칸 거르기 뒤 1행·빈 분류에서 「고른 분류의 건이 없습니다.」, TC-053 의 정산 대기 행 「남은 금액 3,000원」). 「근거 보기」(`02.row_open`)가 없어 e2e `rowOf` 가 행을 못 찾으므로 V1 integration 은 batch 4·5 뒤 몫. V4 충족(batch 3 몫) · widget 같은 파일 (`02.result_table`·`02.empty_filtered` 를 `data-ux-key` 로 찾아 3절 글자와 대조, 「결과 표」 제목·표 머리 여섯 글자 대조, 금액·정산 줄 `td` 가 `text-right`·`tabular-nums`) + static `ui_lint.py apps/web` 종료 0. 표 머리 「근거」 는 batch 4 몫. 전체 게이트(`--only` 없이)도 green(`GATE_VERIFY_RESULT=green checks=5`). 375·1280 폭 넘침은 jsdom 이 못 재고 `/result` 는 결과 없이 열면 `/` 로 돌아가 `web_shot.py` 로 찍지 못함(메인·사람 몫) | skip: 신규 `ResultTable` 과 `ResultView` 본문만 바뀜. 기존 export 심볼 시그니처 변경 없음. graphify MCP 도 worktree 에서 막혀 있음 | 판별자 넷을 한 번에 틀리게 바꿈: 거르기 조건 `row.category === filter` → `!==`, 차액 칸을 `formatWon(row.diff)` 로, 기대 금액·정산 금액 합 칸 값 맞바꿈, 숫자 칸 `text-right` → `text-left`. 시험 5건이 빨간불(`5 failed \| 1 passed`, `GATE_PARTIAL_RESULT=red`), 되돌리고 batch 1~3 시험 green 재확인 | 테스트: apps/web/app/result/__tests__/result-table.test.tsx ← V1·V4 — 케이스 6개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 2 (나머지 2개는 V4 글자·숫자 칸 맞춤)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개. 결함 종류 대응 4개(칸 금액 배치, 정산 대기 남은 금액, 거르기 뒤 행, 빈 분류 조건부 렌더), V4 가 widget 으로 요구한 글자 대조·`text-right`·`tabular-nums` 단언 2개. 정렬은 구현 문서 판정 요약 (5)대로 시험하지 않음. 대역 0개(`vi.mock` 없음)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족(batch 4 몫) · widget apps/web/app/result/__tests__/detail-sheet.test.tsx (「근거 보기」 를 누르면 `role=dialog`·`aria-modal=true`·이름 「근거 줄」 시트가 열리고 포커스가 시트 안, 시트에서 Shift+Tab 이면 「닫기」, 「닫기」 에서 Tab 이면 기본 이동을 막고 첫 요소, 「닫기」·ESC·덮개 누름이 각각 시트를 닫고 포커스가 연 「근거 보기」, 주문 없는 정산이면 「주문 파일에 이 묶음 키가 없습니다.」). V1 충족(batch 4 몫) · widget 같은 파일 (TC-027 의 시트 내용: 「주문 줄」·`fmix-order.xlsx, 5행`·원래 열 이름과 값 쌍 전부·「정산 줄 1개」·`fmix-settle.csv, 5행`). V1 integration 은 batch 5 몫. V4 충족(batch 4 몫) · widget 같은 두 파일 (`02.row_open`·`02.detail_panel`·`02.detail_close` 를 `data-ux-key` 로 찾고 「근거 보기」·「닫기」·시트 요약·「정산 줄 0개」·「이 주문의 정산 줄이 없습니다.」·원본 안내 글자 대조, result-table.test.tsx 표 머리에 「근거」) + static `ui_lint.py apps/web` 종료 0. 전체 게이트(`--only` 없이)도 green(`GATE_VERIFY_RESULT=green checks=5`). 새 클래스 8개(`max-h-5/6`·`shadow-sheet`·`rounded-t-xl` 등)가 빌드 CSS 에 생긴 것과 `shadow-sheet` 값이 DESIGN.md 4절 그림자와 같은 것을 확인. 375·1280 폭·다크 화면은 `/result` 가 결과 없이 열면 `/` 로 돌아가 `web_shot.py` 로 찍지 못함(메인·사람 몫) | 판정 불가: `ResultTable` props 에 `onOpenDetail` 을 더함(export 컴포넌트 props 변경). graphify MCP 는 worktree 에서 막혀 CLI `graphify explain` 을 돌렸으나 `ResultTable` 과 대조군 `ResultView` 모두 노드 없음(그래프가 batch 2 이전에 만들어짐). Grep 으로 caller 1곳(`result-view.tsx`, 같은 batch 에서 함께 고침) | 두 회차로 나눔. 1회차: ESC 키 이름·Tab 키 이름·정산 대기 조건·덮개 `onClick`·정산 줄 없음 조건(`=== 0` → `< 0`)·표 머리 「근거」 를 한 번에 틀리게 바꿈 → 7건 빨간불(`7 failed \| 9 passed`). 2회차: 닫을 때 `opener.focus()` 와 `aria-modal` 을 지움 → 4건 빨간불(`4 failed \| 12 passed`). 각각 되돌리고 green 재확인 | 테스트: apps/web/app/result/__tests__/detail-sheet.test.tsx ← V1·V3·V4 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 8<br>테스트: apps/web/app/result/__tests__/result-table.test.tsx ← V4 — 기존 케이스 1개의 표 머리 단언에 「근거」 를 더함(새 케이스 없음)<br>테스트 이름: 제목 8개(그중 하나는 닫는 길 셋을 `it.each` 로 돎) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응. 닫는 길 셋은 동작이 달라 나눈 채 둠. Tab·Shift+Tab 은 방향이 반대인 쌍. 시트 안 포커스 가능 요소가 「닫기」 하나라 Tab 케이스는 `fireEvent` 반환값(기본 동작 막힘)으로 판별. 대역 0개(`vi.mock` 없음)<br>주석 문체: detail-sheet.tsx 연결어미 뒤 쉼표 1곳·「덮는다」 1곳·「쪽이 맡는다」 의인화 1곳, result-table.tsx 「버튼 높이가 행 높이를 정해」 의인화 1곳을 고침. 고친 뒤 직역·의인화·자리 0건 |
| 5 | V1 충족(batch 5 widget 몫) · widget apps/web/app/result/__tests__/result-actions.test.tsx (TC-028: 공제액 차이로 거른 뒤 「결과 CSV 내려받기」 를 누르면 `downloadResultCsv` 가 1회, 인자가 거르기 전 결과 객체 그대로(행 10개). TC-029: 「가격 보기」 가 `02.upsell_pricing` 이고 `href="/pricing"`). V1 not-yet · integration 미실행 — `apps/web/package.json` scripts 에 인수 시험용 script 가 없어(dev·build·lint·typecheck·test 뿐) 시도하지 않음. 구현 문서 4절대로 task 검증·PR CI 몫. 대신 `result.spec.ts` TC-025~029·053 과 `upload-start.spec.ts` TC-008·010 단언을 코드와 하나씩 대조해 어긋남 없음. V4 충족(batch 5 몫) · widget 같은 파일 (`02.csv_download`·`02.upsell`·`02.upsell_pricing` 글자를 3절과 대조, brief 5.2 Key 20개를 시험 안 글자 목록으로 적고 시트를 연 채 거르기 앞뒤 화면에서 모은 Key 집합이 정확히 그 20개) + static `ui_lint.py apps/web` 종료 0. V5 충족 · static `gate_verify.sh --base origin/epic/market-settlement-check`(`--only` 없이) `GATE_VERIFY_RESULT=green checks=5`(npm ci·tsc·eslint·vitest·build, 시험 수는 래퍼가 `tests=unset` 로 세지 않음). 375·1280 폭·다크 화면은 `/result` 가 결과 없이 열면 `/` 로 돌아가 찍지 못함(메인·사람 몫) | skip: 신규 `UpsellNotice` 와 `ResultView` 본문만 바뀜. 기존 export 심볼의 시그니처·props 변경 없음. graphify MCP 도 worktree 에서 막혀 있음 | 판별자 셋을 한 번에 틀리게 바꿈: CSV 인자를 `{ ...result, rows }`(거른 행)로, 「가격 보기」 `href` 를 `/` 로, 유료 안내 묶음의 `data-ux-key` 제거 → 4건 모두 빨간불(`4 failed`, `GATE_PARTIAL_RESULT=red`), 되돌리고 green 재확인 | 테스트: apps/web/app/result/__tests__/result-actions.test.tsx ← V1·V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (나머지 1개는 V4 가 widget 으로 요구한 글자 대조)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개. 화면 동작 3개(CSV 내려받기 인자, 가격 보기 이동 주소, 조건부 렌더를 지난 Key 전체), V4 글자 대조 1개. 결과 표와 「고른 분류의 건이 없습니다.」 는 한 화면에 함께 나오지 않아 Key 시험은 거르기 앞뒤 두 화면에서 모은 집합으로 판정. 대역 1개(`@/lib/reconcile/csv` 의 `downloadResultCsv`)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 1701010

- 검증 명령: batch 마다 3절 G, 마지막은 `--only` 없이. 화면: `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /result`, 문구·색: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`.
- V1 integration(워커 또는 PR CI): `cd apps/web && SDLC_SITE_URL=http://127.0.0.1:3000 npm run build && npx playwright test -g 'TC-market-settlement-check-0(08|10|2[5-9]|53)'`.
- 시험 윤곽(워커가 정한다). `format.test.ts`: 금액 부호·0·천 단위, 날짜 점 표기, 정렬(분류 순서 뒤 차액 절댓값, 같으면 입력 순서), 칸 문구(`expected` null 의 `-`, 정산 대기 남은 금액). 컴포넌트 시험은 `reconcile(fmixInput())`·`fnodiffInput()`·`fcpInput()` 결과를 props 로 직접 그리고(협력자 0), 게이트·새로 대조·CSV 는 `renderApp`+`reachResult` 하네스를 쓴다(워커 창구·라우터 대역은 한 벌, `downloadResultCsv` 대역을 더해 둘). 덮개는 시트 바로 앞 형제 요소로 찾는다.
- TASK-6 이 꽂을 자리: `reconcile_complete` 는 `ResultView` 의 `result.resultId` 기준 effect, `upsell_impression` 은 `UpsellNotice` 의 `02.upsell` 요소 관찰이다. 이 task 는 `@/lib/analytics` 를 import 하지 않는다. `noindex` 메타는 TASK-7 이 `page.tsx` 에 더한다.
