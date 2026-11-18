<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-2
kind: impl
owner_function: engineer
risk: medium
deps: [TASK-0m, TASK-1]
implements: [REQ-epic-20261119-001, REQ-epic-20261119-002, REQ-epic-20261119-003, REQ-epic-20261119-006, REQ-epic-20261119-007, UX-epic-20261119-01]
tested-by: [TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-003, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 첫 화면에 서비스 이름 머리 바·설명 문장·결과 예시를 두고 좁은 폭 안내와 넓은 폭 2단을 맞춘다(통합 확인 포함)

## 1. 목적

첫 화면(`/`, 파일 0개)에 서비스 이름 「정산 맞춤표」 머리 바(h1), 설명 한 문장, 「예시」 이름표를 붙인 결과 예시 표를 두고, 1024px 미만에서는 끌어다 놓기 안내를 감추며, 1024px 부터 머리 바와 본문이 같은 960px 틀을 쓰고 올리기 구획과 결과 예시를 2단으로 놓는다(ADR-0003 2.2). 다크 구분선은 `--border` 하나로 머리 바 아래 선까지 그린다(2.3). 구현 task 의 마지막이라 운영 빌드에 대한 SEO 정적 검사와 `ui_lint` 통합 확인도 여기서 한다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261119-001·002·003·006·007, AC-epic-20261119-001·002·003·007·008. 웹 venture 기본 task 가운데 「SEO 파일」·「바닥 법적 링크」 몫의 확인(이 에픽은 그 파일들을 바꾸지 않고 `/` 의 h1 과 정적 본문만 더한다)과 이벤트 보존 TC-009.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 처음 온 셀러가 폭 375 스크롤 전 화면에서 서비스 이름·설명·「파일 선택」 을 보고 그 아래에서 결과가 어떤 열로 나오는지 예시 표로 본다. 폭 1280 에서는 올리기 구획과 결과 예시를 한 화면에서 함께 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/site-header.tsx`, `apps/web/components/sample-result.tsx`, `apps/web/lib/sample-result.ts`(TASK-0a 스텁을 본체로)
  - `apps/web/app/_upload/upload-screen.tsx`(머리 바·설명 문장·결과 예시·2단·제목 단계), `apps/web/app/_upload/drop-zone.tsx`(안내 문구·점선·아이콘을 `lg` 미만에서 감춤, `drop_hint` Key), `apps/web/app/_upload/keys.ts` 나 이 에픽 Key 상수 파일, `apps/web/app/_upload/progress-panel.tsx`(제목 단계)
  - `apps/web/app/result/_result/result-view.tsx`(머리줄을 `SiteHeader` 로 바꾸고 「새로 대조」 를 `action` 으로 넘긴다. `02.diff_count` 는 h2 로 내린다)
  - 이 변경으로 깨지는 엔지니어 단위 시험: `apps/web/app/__tests__/upload-page.test.tsx`(h1 글자·옛 설명 문장·끌어다 놓기 문구를 단언한다), `apps/web/app/result/__tests__/*`(머리줄). 새 단위 시험은 `apps/web/components/__tests__/`·`apps/web/app/__tests__/` 에 둔다.
- 명시적 제외 (non-goals): 아래 고정 요소(`components/consent-banner.tsx`·`components/action-bar.tsx`·`app/_upload/start-bar.tsx`·`lib/use-consent.ts`·`lib/bottom-fixed.ts`·`app/layout.tsx`·`app/globals.css`)는 TASK-1 이 끝낸 그대로 쓴다. `/pricing` 의 머리줄과 넓은 폭 구성을 바꾸지 않는다. 대조 결과 화면의 넓은 폭 구성(요약 칸·결과 표)을 바꾸지 않는다. 경로·제목 태그·설명 태그·sitemap·robots·llms.txt·JSON-LD(`lib/seo.ts`·`app/sitemap.ts`·`app/robots.ts`)를 바꾸지 않는다. 끌어다 놓기 동작(drop 이벤트)은 모든 폭에서 그대로 둔다. `SAMPLE_ROWS` 를 `lib/reconcile/**`·결과 표·CSV 에서 가져오지 않는다. QA 소유 시험과 시험 설정을 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 TC-001(끌어다 놓기로 올리기, 본문에 「주문 파일과 정산 파일을 올려 주세요」 가 있다), TC-041(375·1280 가로 넘침 없음), 결과 화면 TC 들이 찾는 `02.diff_count` Key 와 글자 「차이 N건」(요소 단계만 h2 로 바뀐다). `file_upload` 이벤트(TC-009). 운영 빌드 `out/index.html` 의 title·description·Open Graph·JSON-LD·바닥 법적 링크.

Source 현황(2026-11-19 확인): 화면 본체는 ADR 6절이 적은 `app/page.tsx` 가 아니라 `app/_upload/upload-screen.tsx` 에 있다(`page.tsx` 는 그것을 감싸고 JSON-LD 를 넣는다. 시그니처는 그대로다). 지금 빈 화면의 h1 은 「주문 파일과 정산 파일을 올려 주세요」, 파일이 있을 때의 h1 은 「올린 파일」, 처리 중 화면(`progress-panel.tsx`)과 결과 화면(`02.diff_count`)도 h1 이다. `/` 와 `/result` 의 h1 이 서비스 이름 하나가 되게 이들을 h2 로 내린다. 지금 설명 문장 「두 파일을 주문 건별로 맞춰…」 는 context/TASK-2.md 2절의 문구로 바꾼다. `--container-frame`(960px)은 TASK-0a 가 `globals.css` 에 둔 토큰이다(Tailwind `max-w-frame`). ADR 2.2 가 말한 `CATEGORY_LABELS` 라는 이름은 Source 의 `app`·`lib`·`components` 에서 찾지 못했다. 결과 화면이 쓰는 분류 이름 지도를 찾아 그 이름으로 쓰고, 내보낸 지도가 없으면 그 지도를 `lib/` 에 새로 내보내 결과 화면과 결과 예시가 함께 읽게 한다(이 task 가 새로 만드는 심볼이다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1. TC-epic-20261119-008 이 TASK-1 이 다는 `consent_band` Key 의 위 구분선 색과 이 task 의 머리 바 아래 구분선 색을 함께 단언한다. TC-001·007 의 「고정 요소에 가리지 않는다」 도 TASK-1 뒤의 고정 요소(띠 하나) 기준으로 잰다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: [integration] TC-epic-20261119-001 이 green 이다(context/TASK-2.md 3절 원문). 375×667 동의 전 `/` 에서 `service_title` 이 문서의 하나뿐인 `h1`(「정산 맞춤표」)이고 `lead` 글자가 명세 문구와 같으며 `service_title`·`lead`·`ux.market_settlement_check.01.file_pick` 이 스크롤 전 화면 안에서 고정 요소에 가리지 않는다.
- [ ] V2: [integration] TC-epic-20261119-002 가 green 이다. `sample` 하나 안에 「대조하면 이렇게 나옵니다」, `sample_label`(「예시」), 네 분류 `th scope="row"`(`sample_unsettled`·`sample_deduction`·`sample_duplicate`·`sample_orphan`)와 예시 값 「23,000」·「17,500」·「40,000」·「12,000」 이 보인다.
- [ ] V3: [integration] TC-epic-20261119-003 이 green 이다. 375×667 에서 `document.body.innerText` 에 「끌어다」 가 파일을 고르기 전에도 뒤에도 없고 `drop_hint` 가 보이지 않으며, 파일을 고른 뒤 `01.file_list` 에 「fmix-order.xlsx」 가 보이고 `lead`·`sample` 이 문서에 없다.
- [ ] V4: [integration] TC-epic-20261119-007 이 green 이다. 1280×800 동의 전 `/` 에서 `01.drop_zone` 과 `sample` 이 스크롤 전 화면 안에 통째로 있고 아래 끝 가운데 큰 값이 480 보다 크며 `service_title` 과 `lead` 의 왼쪽 끝 차가 1 이하이고 `drop_hint` 가 「파일을 여기로 끌어다 놓으세요」 로 보인다.
- [ ] V5: [integration] TC-epic-20261119-008 이 green 이다. 다크 색 구성표에서 `consent_band` 의 계산된 `border-top-color` 와 `service_title` 을 품은 `header` 의 `border-bottom-color` 가 `rgb(44, 57, 53)` 이고 선 두께가 0 이 아니다.
- [ ] V6: [widget] TC-epic-20261119-009 가 green 인 채로 끝난다(`baseline: green`. 첫 화면에서 파일을 받으면 `file_upload` 가 파일마다 한 번). `cd apps/web && npx vitest run test/regression/epic-20261119` 가 0 으로 끝난다(TC-010·011 포함 세 TC 모두).
- [ ] V7: [unit] 새·고친 단위 시험이 통과한다: `SAMPLE_ROWS` 가 네 줄이고 값이 context/TASK-2.md 2절 「예시」 줄과 글자 그대로 같음, `SampleResult`·`lead` 가 파일 0개일 때만 그려짐, `/` 의 빈 화면·파일 있는 화면·처리 중 화면과 `/result` 에서 `h1` 이 하나이고 글자가 「정산 맞춤표」 임. `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 0 으로 끝난다.
- [ ] V8: [static] 예시 금액이 다른 모듈로 새지 않는다: `grep -rln "SAMPLE_ROWS" apps/web/app apps/web/components apps/web/lib` 가 `lib/sample-result.ts`·`components/sample-result.tsx` 와 그 단위 시험만 낸다. `apps/web/lib/reconcile` 아래에는 한 줄도 없다.
- [ ] V9: [static] 통합 확인(운영 빌드): 게이트(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`)가 green 이고 그 게이트의 운영 빌드가 만든 `apps/web/out` 에 대해 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://ci.invalid` 의 출력에 이 에픽이 건드리는 화면의 코드 `page_h1_not_one`·`static_text_empty`·`legal_link_missing`·`title_missing`·`description_missing`·`og_missing`·`jsonld_missing` 이 한 건도 없다(`/` 의 `h1` 이 하나이고 바닥의 `/privacy`·`/operator` 링크가 그대로다). 그 밖의 코드가 나오면 에픽 루트(`origin/epic/epic-20261119`)에서도 나오던 것인지 PR 본문에 적는다. 이 에픽이 새로 만든 것이면 고친다.
- [ ] V10: [static] `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 위반 0건이다(AC-epic-20261119-008 의 `design_color_drift` 0건 포함. 결과 예시와 머리 바에 `raw_color`·`caps_label`·임의 값 클래스가 없다). 960px 틀은 `max-w-frame` 토큰으로 쓰고 `max-w-[960px]` 꼴을 쓰지 않는다(`grep -rnE "\[9[0-9]{2}px\]|\[60rem\]" apps/web/app apps/web/components` 가 0줄).
- [ ] V11: [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/e2e`·`apps/web/test`·`apps/web/lib/seo.ts`·`apps/web/components/consent-banner.tsx` 는 나오지 않는다.

## N. Notes

- ADR-0003 2.2·2.3 원문, 보이는 문구 표, 화면 배치, 이 task 의 TC 원문은 context/TASK-2.md 에 옮겼다. 6절 시그니처는 context/TASK-0a.md 2절이다. 화면 요지와 DESIGN.md 사본은 brief.md 4절이다.
- 결과 예시 표: 표 머리 분류·기대 금액·정산 금액 합·차액, 줄마다 분류 이름(alert 색 글자, 굵게, `th scope="row"`)과 금액 셋(오른쪽 맞춤 tabular 숫자), 그 아래 뜻 한 문장. 위 ink 2px 선, 아래 ink 1px 선, 줄 사이 구분선(`border-border`). 카드 상자·그림자를 쓰지 않는다. 눌리지 않는다.
- 좁은 폭(`lg` 미만) 순서: 머리 바 → 설명 한 문장 → 올리기 구획(제목 h2, 「파일 선택」 이 구획 너비를 채움, 받는 것, 자물쇠 아이콘과 비전송 안내) → 결과 예시 → 「어떤 파일을 올리나요」 → 행동 바. 올리기 구획은 surface 면이고 점선·올리기 아이콘·끌어다 놓기 문구를 그리지 않는다. 파일이 있을 때의 「파일을 더 끌어다 놓거나」 도 `lg` 미만에서 `display: none` 이다(TC-003 이 `innerText` 로 본다). DOM 에는 두고 `hidden lg:block` 꼴로 감춘다.
- `lg` 부터: 머리 바와 본문이 같은 `max-w-frame`(가운데, 좌우 안쪽 여백 16px). 설명 문장(최대 폭 640px 는 토큰 단계 `max-w-2xl` 로 쓴다) 아래 2단(단 사이 32px). 왼쪽 단은 점선 올리기 구획과 「어떤 파일을 올리나요」, 오른쪽 단은 결과 예시. `h1` 과 `lead` 는 자기 좌우 여백을 두지 않는다.
- 머리 바(`SiteHeader`)는 `header` 요소이고 아래에 구분선 1px(`border-b border-border`)을 둔다. `/` 의 모든 상태(빈 화면·파일 있음·처리 중)와 `/result` 에서 보인다. `/pricing` 에는 두지 않는다.
- 자물쇠 아이콘은 20px, 선 1.75px 선 아이콘이고 `aria-hidden="true"` 다(DESIGN.md 4절).
- V9 의 `seo_static.py` 는 지금 `ultra.config.json` `allowlist` 에 없다(INDEX N절 열린 점). 거부되면 명령을 바꿔 돌리지 말고 PR 본문에 그 사실을 적는다. S6 가 같은 검사를 배포 전에 돈다.
- 남은 위험: 375×667 에서 설명 문장이 다섯 줄 이상으로 접히면 「파일 선택」 이 띠 위에 들지 못할 수 있다(화면 명세는 네 줄 기준 약 290px 로 셈했다). TC-001 이 잰다. 첫 화면에 다크 전용 시안이 없어 다크 배치는 구현 뒤 S5 화면 검토가 본다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
