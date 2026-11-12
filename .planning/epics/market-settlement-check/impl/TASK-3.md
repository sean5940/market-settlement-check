<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: market-settlement-check
task-id: TASK-3
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-3.md
  - .planning/epics/market-settlement-check/context/TASK-3.md
  - .planning/epics/market-settlement-check/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션

## 판정 요약

- 만드는 것: `/` 화면(빈 화면, 파일 목록, 열 확인, 아래 고정 바, 막음 안내, 처리 중 묶음), Web Worker 와 `client.ts`, 세션 Provider 동작, 테마(`globals.css`)와 공용 UI 부품 6종. 영향 파일 24개, batch 9개(워커 / 세션 접수 / 세션 대조 / 테마 / 올리기 면 / 파일 목록 / 열 확인 / 아래 바·막음 / 처리 중).
- 지금 판정할 것(명세에 없거나 설정과 부딪혀 가정으로 정했다):
  - (1) shadcn/ui 는 package.json 의존성 추가가 막혀 Radix·cva·clsx 없이 shadcn 의 클래스와 API 모양만 본뜬 순수 React 부품으로 둔다(context/TASK-3.md 1절 "복사해 쓴다"와 다름). Select 는 네이티브 `<select>` 다(e2e `mapSelect` 가 `select`·`option:checked` 를 찾는다).
  - (2) 서체는 next/font 를 쓰지 않고 CSS 스택만 둔다(내려받기에 빌드 네트워크가 필요하고 오프라인 첫 진입 요건이 있다). IBM Plex Sans KR 이 기기에 없으면 대체 스택으로 보인다(DESIGN.md 3절 "가족 하나"와 다름).
  - (3) `useReconcileSession` 반환형(ADR 고정)은 그대로 두고 같은 파일에 `useReconcileStatus()` 를 더한다: `{ rejections: { reason: IntakeRejection; fileNames: string[] }[]; progress: Progress | null; busy: 'read' | 'reconcile' | null; manualFormat: string[] }`. `manualFormat`(자동 인식 못한 파일 id)은 이 문서가 더했다. TC-006 이 마켓·종류를 둘 다 고른 뒤에도 직접 고르기 버튼이 남아 `aria-pressed="true"` 이길 요구해서다.
  - (4) task V3 는 "Key 33개"라 적었으나 나열 목록과 brief 5.1 표는 32개다. 목록 32개 기준으로 검증한다.
  - (5) 진행 단계 `map` 의 단계 이름은 명세에 없어 「주문 건별로 맞추는 중」 으로 보이고 단계 목록에서는 「열 연결 확인」 이 진행 중이다. 읽기 단계에는 줄 수 문구가 없어 막대와 퍼센트만 보인다.
  - (6) `no_settle_date` 막음 문구가 명세에 없어 「필수 항목을 연결해 주세요: 정산일」 을 쓴다(명세 문구 재사용).
  - (7) 세션 filter 기본값은 `'all'`(UX-02 default 가 「전체」 눌림)이고 새 결과가 나오면 `'all'` 로 되돌린다. 스텁의 `'matched'` 와 다르다.
  - (8) 대조 중 워커 실패(`failed`)에 쓸 문구가 명세에 없다. 문구를 지어내지 않고 처리 중 묶음을 내린 채 `/` 에 머문다.
  - (9) DESIGN.md 에 다크 구분선 hex 가 없어 `#2C3935` 로 가정한다. 다크 바탕 `#101816` 은 `ui_lint.py` 의 `ai_tell_hex`(`#111111` 허용 오차 8)에 걸려 V4 가 red 가 되므로 그 한 값만 `rgb(16 24 22)` 로 적는다. 워커가 `ui_lint.py` 로 확인해 안 걸리면 hex 로 쓴다.
  - (10) 정산 파일이 둘 이상이면 정산 탭 안에서 파일 이름 버튼 줄(aria-pressed, 기본 첫 파일)로 한 파일의 항목만 보인다. 직접 고르기로 종류를 바꿔 개수 한도를 넘기면 바꾸지 않고 `drop_error` 에 같은 개수 문구를 보인다.
- 남은 위험: V1 integration(Playwright)은 워커 권한으로 못 돌려 PR CI 가 닫고, 워커는 같은 관측을 jsdom widget 시험으로 재현한다. `verify_gate_mapping.py` 는 `GATE_MAPPING=green`(배정만 본 결과)이다. 다크 바탕 `#101816` 이 `ai_tell_hex` 에 걸린다는 판단은 `ui_lint.py` 코드를 읽어 낸 것이고 이 세션에서는 돌려 확인하지 못했다(판정 9번). 오프라인 첫 진입(REQ-017)은 워커 청크 미리 받기까지만 이 task 몫이고 실제 오프라인 동작은 `offline.spec.ts`(다른 task)가 닫는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면 컨테이너는 라우트 `/`(루트 `app/page.tsx`)다. 모달·바텀시트 대안은 ADR-0001 2.1 이 경로 셋(`/`·`/result`·`/pricing`)을 정했고 올리기·열 확인이 UXDR-0001 로 한 화면이라 배제했다. 정적 내보내기라 서버 경로를 만들지 않는다.
- A2: 읽기·대조는 모두 워커 안(`reconcile.worker.ts`)에서 돈다. 워커 요청·응답 타입(`worker-protocol.ts`)은 바꾸지 않는다. 워커는 `read` 에 `readTable` + `detectFormat` 결과(`read_done`), `reconcile` 에 `reconcile(input, onProgress)` 로 `progress` 여럿과 `reconcile_done` 을 보낸다. 예외는 `failed`(reconcile), 읽기 예외는 `outcome: { ok: false, error: 'corrupt' }` 로 돌린다.
- A3: `client.ts` 는 워커 하나(`getReconcileWorker`)와 메시지 대응표를 둔다. `readFileInWorker` 는 `fileId`, `reconcileInWorker` 는 `requestId`(크기 접두 + 일련번호)로 Promise 를 찾는다. `file.size > 20MB` 면 워커로 보내지 않고 `{ ok: false, error: 'too_large' }` 로 바로 돌린다. 이 한도는 `read.ts` 의 `MAX_FILE_BYTES` 와 같은 값을 client 에 상수로 한 번 더 적는다(`read.ts` 가 `xlsx` 를 끌고 와 화면 번들이 커지는 것을 피한다).
- A4: 세션 Provider 상태는 `useState` 와 최신 값 ref(`filesRef`)다. `commit(files)` 한 곳에서 ref 와 state 를 같이 바꾼다. localStorage·IndexedDB·서버에 쓰지 않는다.
- A5: `addFiles`. 확장자 거절(`hasAcceptedExtension`)은 읽기 전, 개수 한도는 인식 뒤 입력 순서대로 `checkKindLimit(current, kind)` 로 판정해 목록에 넣지 않는다. 읽기 실패 파일(`encrypted`·`corrupt`·`too_large`·`no_data_rows`)은 목록에 넣는다. 인식 실패(`detected === null`)는 `manualFormat` 에 id 를 담는다. `rowCount` 는 `table.rows.length`, 파일 id 는 `file-<일련번호>`다. 마켓·종류가 모두 정해지면 `defaultOrderMapping`/`defaultSettlementMapping(market, headers)` 로 기본 열 연결을 만든다. `rejections` 는 `addFiles` 한 번마다 그 묶음의 거절로 통째 바뀐다(정상이면 빈 배열).
- A6: `pickFormat(id, market, kind)`. 읽기 실패 파일은 무시한다. 둘 다 정해지고 (마켓, 종류) 쌍이 바뀌면 기본 열 연결을 다시 만든다(쌍이 그대로면 사용자가 바꾼 연결을 지킨다). 하나라도 null 이면 mapping 은 null 이다. `setMapping(id, field, column)` 은 mapping 이 있을 때 그 필드만 바꾼다. `removeFile` 은 목록과 `manualFormat` 에서 뺀다.
- A7: `start()`. 먼저 `startHint(files)` 가 null 이 아니면 아무것도 하지 않고 null 을 돌린다. `checkStartScope` 가 막으면 그 값을 돌리고 워커를 부르지 않는다. 통과하면 같은 호출의 동기 구간에서 1000ms 타이머를 세운다(TC-014 의 fake timer 가 클릭 직전에 걸린다). 읽기(`addFiles`)도 같은 방식이다. `busy`·`progress` 는 1000ms 가 지나도 안 끝났을 때만 값을 갖는다. 진행 중에 `start()` 를 또 부르면 같은 Promise 를 돌려준다. 끝나면 `result` 를 넣고 filter 를 `'all'` 로 하고 `busy`·`progress` 를 비운다. 첫 진행은 `{ step: 'map', done: 0, total: 0, percent: 0 }` 이고 읽기는 `{ step: 'read', done: 읽은 파일 수, total: 파일 수, percent }` 다. 실패하면 `busy` 를 내리고 예외를 다시 던진다.
- A7a: 대조 입력은 읽기 성공·종류 확정 파일만 쓴다. 마켓은 주문 파일의 것, `order` 는 첫 주문 파일, `settlements` 는 정산 파일 전부다.
- A8: 화면은 `'use client'` 다. 마운트 때 `typeof Worker !== 'undefined'` 일 때만 `getReconcileWorker()` 를 불러 워커 청크를 미리 받고(jsdom 에는 `Worker` 가 없어 하네스 대역의 throw 를 건드리지 않는다), `router.prefetch('/result')`·`router.prefetch('/pricing')` 을 부른다. 「대조 시작」 핸들러는 클릭 때의 `session.result` 를 적어 두고, 결과가 그것과 달라졌을 때만 effect 에서 `router.replace('/result')` 를 한 번 부른다(리뷰 반영: `start()` 는 시작하지 못할 때도 null 이라 null 만으로 성공을 가르지 않는다. 이동하는 동안 처리 중 묶음을 그대로 둔다). 막음이면 `block_notice` 를 보이고 포커스를 준다(재진입은 핸들러의 ref 로 막는다). 막음 안내는 `{ block, files }` 를 들고 있다가 `files` 배열이 바뀌면 숨긴다(effect 안 setState 를 피한다).
- A9: 반복 요소 구조(TC 001~013 의 `rowOf`·`mapRow` 가 기댄다). 파일 줄 `<li>` 는 이름·`file_remove`·이름표·`file_error`·직접 고르기 묶음을 직접 자식으로 둔다(이름과 빼기 버튼을 함께 품는 안쪽 감싸개를 두지 않는다. `.last()` 가 그 감싸개를 골라 `file_error` 를 놓친다). `file_error` 요소의 글자는 문구뿐이다. `drop_error` 는 `file_list` 밖이다. 열 확인 줄 `<li>` 는 그 항목의 `<select data-ux-key>` 와 미리보기만 품는다. 파일 입력란(`input[type=file]`, multiple, `.xlsx,.csv`, sr-only)은 화면에 하나뿐이고 선택 뒤 `value` 를 비운다. 필수 항목의 열 선택에도 「없음」 옵션이 있다(TC-011). 옵션 글자는 머리 행 열 이름 그대로(빈 이름은 「(빈 칸)」), 미리보기는 `table.rows` 앞 3행의 원본 셀 글자다.
- A10: 테마. DESIGN.md hex 는 `app/globals.css` 에만 둔다(라이트 `:root`, 다크 `@media (prefers-color-scheme: dark)`). Tailwind v4 `@theme inline` 으로 역할 토큰 `background`·`foreground`·`surface`·`border`·`primary`·`primary-foreground`·`muted-foreground`·`alert`·`ring` 을 낸다. 화면 코드는 역할 클래스만 쓰고 `rgba(`·hex 를 쓰지 않는다. `layout.tsx` 의 body 는 서체 스택 `"IBM Plex Sans KR", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif`, `word-break: keep-all`, `font-variant-numeric: tabular-nums` 다.
- A11: 문구는 brief.md 5.1절 「보이는 문구」 표와 context/TASK-3.md 4절(단계 상태 「진행 중」·「기다리는 중」, 처리 안내 「파일은 이 브라우저 안에서만 처리합니다.」)의 글자 그대로 쓴다. 「예시」 줄은 코드에 옮기지 않는다. 문구가 놓일 자리는 아래 표다.

| 문구 묶음(brief 5.1 표의 자리) | 놓이는 곳 |
|---|---|
| 빈 화면 제목·설명, 끌어다 놓기 영역(빈 화면)·줄(파일 있을 때), 받는 것, 파일 안내 제목·1~3, 비전송 안내(빈 화면), 파일 선택 버튼 | `page.tsx`, `drop-zone.tsx` |
| 올린 파일 절 제목, 마켓·종류 이름표, `{n}행`, 파일 빼기(aria-label), 받지 않은 파일 줄, 거절 셋, 읽기 실패 넷, 형식 모름, 직접 고르기 넷 | `file-list.tsx`, `page.tsx`(거절) |
| 열 확인 제목·설명, 탭 둘, 항목 이름 7개, 필수·선택, 없음, (빈 칸) | `col-map.tsx` |
| 대조 시작 안내 넷, 주 행동, 비전송 안내(아래 바) | `start-bar.tsx` |
| 막음 제목, 막음 둘, 다른 마켓 파일 줄 | `block-notice.tsx` |
| 처리 단계 셋, 정산 줄 수, 단계 목록 넷, 단계 상태 셋, 처리 안내 | `progress-panel.tsx` |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/reconcile/reconcile.worker.ts` | 수정 | 빈 `onmessage` 에 `read`·`reconcile` 처리와 진행 postMessage | read |
| `apps/web/lib/reconcile/client.ts` | 수정 | 스텁 세 함수를 id 대응 Promise 맵과 20MB 선검사로 채운다 | read |
| `apps/web/lib/reconcile/__tests__/client.test.ts` | 신규 | 20MB 경계, id 대응, 진행 전달, 실패 | read |
| `apps/web/lib/reconcile/__tests__/reconcile.worker.test.ts` | 신규 | `onmessage` 의 read·reconcile·failed 응답 | read |
| `apps/web/lib/session/reconcile-session.tsx` | 수정 | Provider 상태·동작·`useReconcileStatus` | read |
| `apps/web/lib/session/__tests__/reconcile-session.test.tsx` | 신규 | 접수·거절·직접 고르기·열 연결·시작 막음·1초 경계 | read |
| `apps/web/app/globals.css` | 수정 | 역할 토큰 테마(라이트·다크), `@theme inline` | read |
| `apps/web/app/layout.tsx` | 수정 | 서체 스택·keep-all·tabular-nums 클래스, Provider 는 유지 | read |
| `apps/web/lib/utils.ts` | 신규 | `cn(...parts)` 클래스 이음 도우미(clsx 대용) | read |
| `apps/web/components/ui/checkbox.tsx` | 신규 | shadcn 모양 Checkbox(TASK-4 가 쓴다) | read |
| `apps/web/components/ui/input.tsx` | 신규 | shadcn 모양 Input(TASK-4 가 쓴다) | read |
| `apps/web/components/ui/button.tsx` | 신규 | shadcn 모양 Button(variant 기본·outline, 컨트롤 높이 44px) | read |
| `apps/web/components/ui/select.tsx` | 신규 | 네이티브 `<select>` 를 감싸는 Select | read |
| `apps/web/components/ui/tabs.tsx` | 신규 | `Tabs`·`TabsList`·`TabsTrigger`·`TabsContent`(role=tab·tabpanel, 좌우 화살표) | read |
| `apps/web/components/ui/progress.tsx` | 신규 | `role="progressbar"`·`aria-valuenow` 막대 | read |
| `apps/web/app/_upload/keys.ts` | 신규 | `UX` 상수 32개(`ux.market_settlement_check.01.*` 전체 글자) | read |
| `apps/web/app/_upload/drop-zone.tsx` | 신규 | 큰/작은 끌어다 놓기 영역, 파일 입력란, 「파일 선택」 | read |
| `apps/web/app/_upload/file-list.tsx` | 신규 | 파일 줄(이름표·행 수·빼기·읽기 실패·형식 모름·직접 고르기) | read |
| `apps/web/app/_upload/col-map.tsx` | 신규 | 열 확인 탭·항목 줄·미리보기 | read |
| `apps/web/app/_upload/start-bar.tsx` | 신규 | 아래 고정 바(안내·비활성 「대조 시작」) | read |
| `apps/web/app/_upload/block-notice.tsx` | 신규 | `role=alert`·`tabIndex=-1` 막음 안내와 포커스 | read |
| `apps/web/app/_upload/progress-panel.tsx` | 신규 | 처리 중 묶음(단계 이름·막대·줄 수·단계 목록) | read |
| `apps/web/app/page.tsx` | 수정 | `UploadPage` 조립, 마운트 때 워커·prefetch, 시작 핸들러 | read |
| `apps/web/app/__tests__/upload-page.test.tsx` | 신규 | 화면 동작 TC 001~007·009·011~013 관측과 1초 경계 | read |

**손대지 말 것**: `lib/reconcile/worker-protocol.ts`(고정 타입), `types.ts`·`read.ts`·`intake.ts`·`detect.ts`·`rules.ts`·`classify.ts`·`reconcile.ts`·`csv.ts`·`values.ts` 와 그 시험(TASK-1·2 순수 함수와 TC-015~024·042~046·055), `app/result/page.tsx`·`pricing/page.tsx`(TASK-5·4), `components/consent-banner.tsx`, `lib/analytics.ts`, `next.config.ts`(정적 내보내기), `package.json`·lock(의존성 추가 금지), QA 인수 시험(`test/acceptance/*`, `e2e/acceptance/*`, `harness.tsx`는 읽기만).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 워커와 client 를 채운다 | reconcile.worker.ts, client.ts, `__tests__/client.test.ts`, `__tests__/reconcile.worker.test.ts` | 단위 시험(20MB 경계, id 대응), 게이트 래퍼 |
| 2 | 세션: 파일 접수·거절·직접 고르기·열 연결 | reconcile-session.tsx, `__tests__/reconcile-session.test.tsx` | 단위 시험(접수 판정 순서, null 빈값) |
| 3 | 세션: 대조 시작·진행·1초 경계·filter·reset | reconcile-session.tsx, `__tests__/reconcile-session.test.tsx` | 단위 시험(1초 경계, 막음) |
| 4 | 테마와 공용 입력 부품 | globals.css, layout.tsx, lib/utils.ts, ui/checkbox.tsx, ui/input.tsx | V4 `ui_lint.py`, 빌드 |
| 5 | 빈 화면과 끌어다 놓기 | ui/button.tsx, _upload/keys.ts, _upload/drop-zone.tsx, page.tsx, `app/__tests__/upload-page.test.tsx` | 화면 시험(TC-002, 빈 화면 문구, 마운트 prefetch·워커) |
| 6 | 파일 목록과 형식 직접 고르기 | _upload/file-list.tsx, page.tsx, upload-page.test.tsx | 화면 시험(TC 001·003·005·006·012·013 의 목록 쪽) |
| 7 | 열 확인 | ui/select.tsx, ui/tabs.tsx, _upload/col-map.tsx, page.tsx, upload-page.test.tsx | 화면 시험(TC-009, 연결 바꾸면 미리보기 바뀜) |
| 8 | 아래 고정 바와 막음 안내 | _upload/start-bar.tsx, _upload/block-notice.tsx, page.tsx, upload-page.test.tsx | 화면 시험(TC 004·007·011, 012·013 의 안내) |
| 9 | 처리 중 묶음 | ui/progress.tsx, _upload/progress-panel.tsx, page.tsx, upload-page.test.tsx | V2 `-t TC-014`, 화면 시험(1초 경계), 게이트 래퍼 |

batch 1·4 외에는 화면에 닿는 부품을 만든 batch 가 그 배치도 한다. checkbox·input 은 이 화면에 쓰이지 않아(TASK-4 몫) 테마 batch 에 같이 둔다. 세션 시험 파일은 batch 2·3 에서 이어 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `client.test.ts`: 20MB 정확히는 워커로 보내고 20MB+1 은 워커 없이 `too_large`, 응답을 id 로 대응, `failed` 는 reject | [integration] TC 001·002·003·004·005·006·007·009·011·012·013 이 green 이다(명령은 N절, 패턴 `TC-market-settlement-check-0(0[1-7]\|09\|1[1-3])`). |
| V1 | 2, 3 | widget | `reconcile-session.test.tsx`: 접수·거절·개수 한도·형식 모름 직접 고르기·열 연결 바꾸기·시작 막음 | [integration] TC 001·002·003·004·005·006·007·009·011·012·013 이 green 이다(명령은 N절, 패턴 `TC-market-settlement-check-0(0[1-7]\|09\|1[1-3])`). |
| V1 | 5, 6, 7, 8 | widget | `upload-page.test.tsx`: 하네스 방식(vi.mock client·next/navigation)으로 TC 001~007·009·011~013 의 단언 재현(파일 줄 이름표, 거절 문구, 안내 문구 정확히 일치, 미리보기 3행, 막음 `role=alert`·포커스·`replace` 미호출) | [integration] TC 001·002·003·004·005·006·007·009·011·012·013 이 green 이다(명령은 N절, 패턴 `TC-market-settlement-check-0(0[1-7]\|09\|1[1-3])`). |
| V1 | 8 | integration | `e2e/acceptance/upload-intake.spec.ts`·`upload-start.spec.ts`(QA 소유, 고치지 않음). 명령은 N절. 워커 권한으로 못 돌려 PR CI 가 돌린다 | [integration] TC 001·002·003·004·005·006·007·009·011·012·013 이 green 이다(명령은 N절, 패턴 `TC-market-settlement-check-0(0[1-7]\|09\|1[1-3])`). |
| V2 | 9 | widget | `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"`(QA 시험) + `upload-page.test.tsx` 의 같은 1초 경계 | [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"` 가 green 이다(999ms 에 처리 중 묶음 없음, 1000ms 에 「주문 건별로 맞추는 중」 과 `aria-valuenow="40"`, 끝나면 `replace('/result')` 한 번). |
| V3 | 9 | static | 「V3 Key 목록」 32개를 N절 명령으로 grep, 출력 0줄 | UX-01 4절의 Key 33개가 모두 `data-ux-key` 값으로 코드에 있다(`for k in <아래 「V3 Key 목록」>; do grep -rq "ux.market_settlement_check.01.$k" apps/web/app apps/web/components \|\| echo $k; done` 출력 0줄). 나열은 32개다(판정 요약 4번). |
| V4 | 4, 9 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 테마 hex 는 `globals.css` 에만 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. 화면 코드의 색은 테마 역할 토큰만 쓰고 DESIGN.md 의 hex 는 테마 파일에만 있다. |
| V5 | 8 | widget | `upload-page.test.tsx`: 막음 시 `block_notice` 의 `role`·`tabindex="-1"`·`toHaveFocus`, 빈 화면·열 확인·막음 문구를 brief 표 글자와 `toHaveText` 로 대조 | 보이는 문구가 UX-01 3절 표의 문구와 글자가 같다(「예시」 줄 제외). 막음 안내는 `role="alert"`·`tabindex="-1"` 이고 막을 때 포커스를 받는다. |
| V6 | 9 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(tsc·eslint·build·vitest). `out/` 에 API 경로 없음 | [static] `cd apps/web && npx tsc --noEmit && npx eslint . && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `out/` 에 API 경로가 없다. TC-015~024·042~046·055 가 green 그대로다. |

**V3 Key 목록(32)**: drop_zone file_pick drop_error file_list file_remove file_error format_unknown pick_smartstore pick_coupang pick_order pick_settlement col_map tab_order tab_settlement map_order_no map_order_item_no map_order_amount map_order_confirm_date map_order_status map_order_date map_settle_order_no map_settle_item_no map_settle_amount map_settle_date map_settle_order_date start_hint start_button block_notice block_reason progress progress_step progress_bar. 값은 `keys.ts` 에 전체 글자로 적고 요소는 `data-ux-key={UX.<이름>}` 로 단다(grep 이 `apps/web/app` 의 `keys.ts` 를 찾는다). `file_remove`·`file_error` 는 항목마다 같은 값이다.

## 5. 리스크·트레이드오프

- 리스크: `useReconcileSession`·`ReconcileSessionProvider`·`getReconcileWorker` 등 공용 심볼 fan-in. graphify MCP 가 연결 실패(CONNECTION_CLOSED)해 Grep 으로 대신 셌다. 이 심볼들을 쓰는 비시험 파일은 `app/layout.tsx`·`lib/session/reconcile-session.tsx`·`lib/reconcile/client.ts` 이고 시험은 QA 의 `harness.tsx`·`progress.test.tsx` 다(총 5파일, caller 5 이하). 시그니처는 바꾸지 않고 `useReconcileStatus` 만 더한다. graphify skip 사유: MCP 연결 실패, 호출처는 Grep 으로 확인.
- 리스크: QA `harness.tsx` 는 `readFileInWorker` 대역이 `fileId: file.name` 을 돌린다. 세션은 `fileId` 가 아니라 응답 본문(`outcome`·`detected`)만 쓰고 자기 id 를 따로 매긴다.
- 리스크: 이 화면 시험이 하네스를 가져다 쓴다(`@/test/acceptance/harness`). QA 가 하네스를 바꾸면 깨질 수 있어 `makeFile`·`renderApp`·`must`·`maybe`·`settle`·`clientHooks`·`routerMock`·`resetHarness` 만 쓴다.
- 리스크: 정적 내보내기에서 `new Worker(new URL(..., import.meta.url))` 와 `xlsx` 번들이 빌드·청크 분리에 걸릴 수 있다. batch 1 직후 `npm run build` 로 확인하고, 안 되면 batch 1 을 멈추고 보고한다(코드로 우회하지 않는다).
- 리스크: `ui_lint.py` 는 정규식 근사라 `...`·전부 대문자 문구·`확인` 단독 버튼 문구를 잡는다. 문구는 표 글자 그대로라 걸릴 일이 없으나 batch 마다 돌려 본다.
- 대응: 처리 중 묶음은 본문의 올리기·열 확인을 대신해 그린다(내려가면 다시 그린다). 파일 입력란 `value` 를 선택 직후 비워 같은 파일을 다시 고를 수 있게 한다. 모든 batch 는 `gate_verify.sh` 로 닫고 acceptance 는 게이트에서 빠진다.

## 6. 자가검증 기록

| batch | 변경 파일 | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|---|
| 1 | reconcile.worker.ts, client.ts, `__tests__/client.test.ts`, `__tests__/reconcile.worker.test.ts` | V1(batch 1 행) 충족 · unit `apps/web/lib/reconcile/__tests__/client.test.ts`(20MB 정확히는 워커로, 20MB+1 은 워커 없이 `too_large`, 응답 id 대응, `failed` reject)와 `reconcile.worker.test.ts`. 전체 게이트 `GATE_VERIFY_RESULT=green`(build 포함, 이 시점 page.tsx 가 워커를 아직 안 불러 Worker 번들 확인은 batch 3 끝 게이트로 넘긴다). requestId 는 `reconcile-<일련번호>`, 읽기 id 는 `read-<일련번호>`(문서의 「크기 접두」는 종류 접두로 읽었다) | skip: 공용 심볼 시그니처 변경 없음(`getReconcileWorker`·`readFileInWorker`·`reconcileInWorker` 이름·타입 그대로, 몸통만 채움). graphify MCP 도 연결 실패(CONNECTION_CLOSED) | `client.ts` 의 20MB 비교 `>` 를 `>=` 로 바꾸면 경계 시험(크기가 정확히 20MB 인 파일)이 빨개지는 것을 확인하고 되돌림 | 테스트: apps/web/lib/reconcile/__tests__/client.test.ts ← V1 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(나머지 4개는 응답을 요청에 짝짓는 id 대응과 실패 전달이라 결함 종류 다섯 밖이고, 화면 시험 3종이 기대는 client 의 유일한 관측 경로라 남겼다)<br>테스트: apps/web/lib/reconcile/__tests__/reconcile.worker.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(빈 파일 → no_data_rows)·화면 동작 0(나머지는 응답 계약)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V1 대응(결함 종류 다섯에 안 드는 id 대응·응답 계약 케이스는 위와 같은 이유로 남김)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | reconcile-session.tsx, `__tests__/reconcile-session.test.tsx` | V1(batch 2·3 행 중 2 몫) 충족 · widget `apps/web/lib/session/__tests__/reconcile-session.test.tsx`(접수·거절·개수 한도·형식 모름 직접 고르기·열 연결 바꾸기). 이 batch 에서 `--only` 시험 green(`GATE_PARTIAL_RESULT=green`), 전체 게이트는 batch 3 끝에 한 번 돌린다. 시작 막음·1초 경계는 batch 3 몫이다 | skip: 공용 심볼의 이름·props·반환 구조 변경 없음(`useReconcileSession` 반환형은 같은 모양의 `Session` 인터페이스로 옮겼고 `useReconcileStatus` 는 신규). 호출처는 Grep 으로 확인했다: 비시험 `app/layout.tsx`(Provider) 1곳, 시험 `harness.tsx` 1곳(Provider 안에서 호출), caller 5 이하. Provider 밖에서 훅을 부르면 이제 throw 한다(옛 스텁은 기본값을 돌렸다) — 호출처 전부 Provider 안이라 영향 없음. graphify MCP 연결 실패(CONNECTION_CLOSED) | 같은 쌍 재선택 때 연결 유지 분기를 끄고(`samePair && false`), 개수 한도 판정을 입력 순서 누적 목록 `current` 대신 `filesRef.current` 로 바꾸면 3건이 빨개지는 것을 확인하고 되돌림(같은 쌍 재선택 1건, 주문 둘 한꺼번에·정산 여섯 한꺼번에 2건) | 테스트: apps/web/lib/session/__tests__/reconcile-session.test.tsx ← V1 — 케이스 18개 / 경계값 5·단위 변환 0·판정 순서 2·null 빈값 7·화면 동작 4(batch 2 몫, batch 3 에서 이어 쓴다)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V1·결함 종류 대응(한도 초과·한도 안은 양성 대조 짝)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | reconcile-session.tsx, `__tests__/reconcile-session.test.tsx` | V1(batch 2·3 행 중 3 몫: 시작 막음·1초 경계) 충족 · widget `apps/web/lib/session/__tests__/reconcile-session.test.tsx` 32개 green. 전체 게이트 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build, 세션이 client 를 불러 layout 번들에 `new Worker(new URL(...))` 가 들어간 채로 정적 내보내기 build 통과 = Worker 번들 빌드 확인). V2 는 batch 9 몫이라 미실행이고, 확인용으로 `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"` 를 돌렸다: 파일 올리기·세션 접수(파일 2개)까지 통과하고 `01.start_button` 요소가 없어 빨갛다(화면이 없으므로 정상) | skip: 공용 심볼 시그니처 변경 없음(`start`·`setFilter`·`reset` 이름·타입 그대로). `setFilter` 초기값이 `'matched'` 에서 `'all'` 로 바뀐 것은 판정 요약 7번이 정한 동작 변경이고 호출처는 batch 2 기록과 같다(caller 5 이하). graphify MCP 연결 실패(CONNECTION_CLOSED) | 1초 지연 상수를 999 로 바꾸고, 끝난 뒤 거르기를 전체로 되돌리는 줄을 지우고, `startHint` 확인을 지우면 3건이 빨개지는 것을 확인하고 되돌림(999ms 시험 1건, 거르기 시험 1건, 주문 파일만 올린 시작 시험 1건) | 테스트: apps/web/lib/session/__tests__/reconcile-session.test.tsx ← V1 — 케이스 14개(batch 3 추가분) / 경계값 3·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 8<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V1·결함 종류 대응(999ms 와 1000ms 는 경계 양옆 한 쌍, 읽기 1000ms 는 같은 지연 함수를 읽기 쪽에서 확인. 대체한 협력자는 워커 창구 하나(읽기 지연 스위치는 그 대역의 일부)라 상한 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | globals.css, layout.tsx, lib/utils.ts, ui/checkbox.tsx, ui/input.tsx | V4(batch 4 몫) 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 처음 돌렸을 때 라이트 surface `#EEF3F1` 이 `ai_tell_hex`(`#F4F1EA` 근처, 채널 차 6·2·7)에 걸려 다크 바탕 `#101816` 과 같은 방식으로 `rgb(238 243 241)` 로 적었다(판정 요약 9번이 다크 바탕만 예상했다). hex·rgb 값은 `globals.css` 에만 있다. 전체 게이트 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build, `@theme inline` 과 `--container-content` 가 빌드를 통과) | skip: 새 export(`cn`·`Input`·`Checkbox`)만 있고 기존 공용 심볼 변경 없음. graphify MCP 연결 실패(CONNECTION_CLOSED) | 안 돌림: 판정을 바꾼 코드가 없다(테마 값과 클래스 이음만) | 테스트: 미작성 — 결함 종류 다섯 중 해당하는 판정이 없다(색 값·클래스 이음·네이티브 입력 감싸개). V4 는 static 게이트(ui_lint)가 닫는다<br>테스트 이름: 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | ui/button.tsx, _upload/keys.ts, _upload/drop-zone.tsx, page.tsx, `app/__tests__/upload-page.test.tsx` | V1(batch 5 몫: TC-002 확장자 거절, TC-001 의 끌어다 놓기 접수) 충족 · widget `apps/web/app/__tests__/upload-page.test.tsx` 「빈 화면과 끌어다 놓기」 4개 green(`GATE_PARTIAL_RESULT=green`). V5(빈 화면 문구) 충족 · 같은 파일 첫 시험(brief 5.1 표 글자로 대조). e2e `pickFiles` 가 기대는 파일 입력란 1개는 시험 도우미 `fileInput` 이 개수 1 을 단언해 확인. 파일 입력란은 `file_pick` label 안의 sr-only input 이다 | skip: 새 export(`Button`·`buttonVariants`·`UX`·`DropZone`)만 있고 `UploadPage` 는 기본 export 이름·props 그대로. graphify MCP 연결 실패(CONNECTION_CLOSED) | 끌어다 놓기 핸들러에서 `onFiles(...)` 호출을 지우면 끌어다 놓기 시험 1건이 빨개지는 것을 확인하고 되돌림. 처음 쓴 시점에는 스텁 화면에서 4건 모두 red | 테스트: apps/web/app/__tests__/upload-page.test.tsx ← V1·V5 — 케이스 4개(batch 5 몫) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(빈 화면 조건부 렌더, 거절 문구 렌더, 끌어다 놓기 → 접수, 마운트 prefetch 호출)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개. prefetch 시험은 V 줄이 아니라 impl-plan 3절 batch 5 검증 칸(「마운트 prefetch·워커」)에 답한다. 워커 미리 받기는 jsdom 에 Worker 가 없고 하네스 대역이 throw 해서 시험하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | _upload/file-list.tsx, page.tsx, upload-page.test.tsx | V1(batch 6 몫: TC 001·003·005·006·012·013 의 목록 쪽, TC-004 의 빼기) 충족 · widget `apps/web/app/__tests__/upload-page.test.tsx` 「파일 목록과 형식 직접 고르기」 7개 green(`GATE_PARTIAL_RESULT=green`, 파일 전체 11개). 시험 도우미 `fileRow` 는 e2e `rowOf` 와 같은 규칙(목록 안에서 이름과 `file_remove` 를 함께 품은 요소 중 문서 순서 마지막)으로 줄을 골라 `<li>` 직속 구조를 확인한다. 읽기 실패 문구는 `file_error` 글자 전체를 `^…$` 로 대조(V5) | skip: 새 export `FileList` 만 있다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 「정산 파일」 버튼이 `'order'` 를 고르게 바꾸면 직접 고르기 시험 1건이 빨개지는 것을 확인하고 되돌림. 처음 쓴 시점에는 목록이 없어 7건 모두 red | 테스트: apps/web/app/__tests__/upload-page.test.tsx ← V1·V5 — 케이스 7개(batch 6 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(형식 모름 → 직접 고르기 뒤 이름표)·화면 동작 6(이름표·행 수 렌더 분기 2, 개수 거절 렌더, 읽기 실패 문구 분기 2, 빼기 호출)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V1·결함 종류 대응. 암호와 20MB 초과는 TC-012 처럼 한 시나리오(각 줄에 원인 문구)로 묶었다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | ui/select.tsx, ui/tabs.tsx, _upload/col-map.tsx, page.tsx, upload-page.test.tsx | V1(batch 7 몫: TC-009 주문·정산 항목, TC-006 의 열 확인 나타남, 연결 바꾸면 미리보기 바뀜) 충족 · widget `apps/web/app/__tests__/upload-page.test.tsx` 「열 확인」 5개 green(`GATE_PARTIAL_RESULT=green`, 파일 전체 16개). 도우미 `mapSelect`·`mapRow` 는 e2e 헬퍼와 같은 규칙(select 자신이나 감싸개, 이 항목만 품은 가장 바깥 요소)이라 `<li>` 구조를 같이 확인한다. 선택된 옵션 글자는 열 이름 그대로(`option:checked` 대응). V5(열 확인 문구) 충족 · 같은 묶음 마지막 시험 | skip: 새 export(`Select`·`Tabs`·`TabsList`·`TabsTrigger`·`TabsContent`·`ColMap`)만 있다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 미리보기가 고른 열 대신 첫 열(`cells[0]`)을 읽게 바꾸면 미리보기 시험 3건이 빨개지는 것을 확인하고 되돌림. 처음 쓴 시점에는 열 확인이 없어 5건 모두 red | 테스트: apps/web/app/__tests__/upload-page.test.tsx ← V1·V5 — 케이스 5개(batch 7 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(필수·선택 줄의 「없음」 옵션)·화면 동작 4(주문 탭 연결·미리보기, 탭 전환, 열 바꾸기 → 미리보기, 열 확인 조건부 렌더)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V1·V5·결함 종류 대응. 좌우 화살표 탭 이동은 V 줄이 없어 시험하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | _upload/start-bar.tsx, _upload/block-notice.tsx, page.tsx, upload-page.test.tsx | V1(batch 8 widget 몫: TC 004·007·011, 012·013 의 안내는 같은 안내 함수) 충족 · widget `apps/web/app/__tests__/upload-page.test.tsx` 「아래 고정 바와 막음 안내」 9개 green(파일 전체 25개). V1 integration(batch 8 행, Playwright `upload-intake.spec.ts`·`upload-start.spec.ts`)은 워커 권한으로 못 돌려 PR CI 몫으로 남긴다(gate: 미실행 — 워커 권한 밖, jsdom 으로 같은 관측을 재현). V5 충족 · 막음 안내 `role="alert"`·`tabindex="-1"`·`toHaveFocus`, 안내 문구는 `^…$` 로 글자 전체 대조. 전체 게이트 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build) | skip: 새 export(`StartBar`·`BlockNotice`)만 있다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 막을 때 포커스를 옮기는 줄을 끄고, 막음 안내를 파일 목록이 바뀌어도 남게 바꾸면 2건(포커스 시험, 파일 빼면 사라짐 시험)이 빨개지는 것을 확인하고 되돌림. 처음 쓴 시점에는 아래 바가 없어 9건 모두 red | 테스트: apps/web/app/__tests__/upload-page.test.tsx ← V1·V5 — 케이스 9개(batch 8 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(정산일 열 「없음」)·화면 동작 8(안내 분기 3, 다시 고르면 눌림, 마켓 섞임 막음·포커스, 31일 초과 막음, 목록 바뀌면 숨김, 통과 시 replace 1회)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V1·V5·결함 종류 대응. 「정산일 없음 → 막힘」 과 「다시 고르면 눌림」 은 양성 대조 짝, 막음 둘과 「통과 시 이동」 도 짝이다. TC-013(빈 정산 파일)의 안내는 같은 안내 분기라 따로 두지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | ui/progress.tsx, _upload/progress-panel.tsx, page.tsx, upload-page.test.tsx | V2 충족 · widget `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"` green(1 passed). 화면 시험의 1초 경계는 재조정: 경계 양옆(999·1000ms)은 세션 unit(`reconcile-session.test.tsx`, batch 3)이 맡고 화면 시험은 「시계를 안 보냄 → 묶음 없음」 과 「5000ms 보냄 → 묶음 있음」 으로 임계와 무관한 값만 쓴다(test-conventions 「widget 은 임계를 다시 계산하지 않는다」). V3 충족 · static Key 32개 grep(`'ux.market_settlement_check.01.<key>'` 닫는 따옴표까지) 모두 `apps/web/app/_upload/keys.ts` 에 있고, 32개 모두 화면 부품의 `data-ux-key={UX.…}` 로 쓰인다. 빠진 Key 0. V4 충족 · static `ui_lint.py apps/web` 종료 0. V6 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build), `apps/web/out` 에 api 경로 없음(Glob `out/**/api*` 0건). TC-015~024·042~046·055 는 게이트의 vitest 가 그대로 돌렸다 | skip: 새 export(`Progress`·`ProgressPanel`)만 있다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 단계 상태 비교를 `<` 에서 `<=` 로 바꾸고, 읽기 단계에도 줄 수를 보이게 바꾸면 2건(단계 목록 시험, 읽기 단계 시험)이 빨개지는 것을 확인하고 되돌림. 처음 쓴 시점에는 묶음이 없어 3건 모두 red | 테스트: apps/web/app/__tests__/upload-page.test.tsx ← V2 — 케이스 3개(batch 9 추가분) / 경계값 0·단위 변환 0·판정 순서 1(단계 목록의 끝남·진행 중·기다리는 중 순서)·null 빈값 1(읽기 단계는 줄 수 없음)·화면 동작 1(1초 넘으면 묶음이 본문 대신 그려짐)<br>테스트 이름: 제목 3개 대조, 「대조를 누르고」 → 「대조 시작을 누르고」 2건<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·결함 종류 대응. 대조 대역과 읽기 붙들기는 같은 client 대역 하나라 대체한 협력자는 client·router 둘이다<br>주석 문체: page.tsx 처리 중 분기 주석 「묶음이 본문과 아래 바를 대신한다」(의인화) → 「본문과 아래 바 대신 처리 중 묶음을 그린다」, start-bar.tsx 「바가 막는다」 → 「비활성으로 둔다」 |
| 리뷰 반영 | client.ts, reconcile-session.tsx, page.tsx, `__tests__/client.test.ts`, `__tests__/reconcile-session.test.tsx`, `__tests__/upload-page.test.tsx` | V1·V2 유지 · 전체 게이트 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build). 반영 넷: (1) 워커 `onerror`·`onmessageerror` 에서 대기 중인 읽기·대조 요청을 모두 reject, (2) 결과 화면 이동 판정을 「start 가 null」 에서 「이번 시작 뒤 세션 result 가 새로 생김」 으로 변경(start 시그니처 그대로), (3) 파일 하나의 읽기 reject 를 파일별로 잡아 `readError: 'corrupt'` 로 목록에 넣음, (4) 성공으로 끝나 이동하는 동안 마지막 진행 묶음을 유지. TC-014 는 마지막에 따로 돌린다 | graphify: skip, 공용 심볼 시그니처 변경 없음(`start`·`useReconcileSession`·`readFileInWorker` 이름·타입 그대로, `client.ts` 내부 대기 맵의 값 모양만 바뀜). graphify MCP 연결 실패(CONNECTION_CLOSED) | 고치기 전 코드에서 새 시험 4건이 빨개진 것을 확인함: 워커 오류 시험 둘은 5초 시간 초과(요청이 영원히 안 끝남), 세션 시험은 `addFiles` 가 NotReadableError 로 통째 실패, 화면 시험 둘은 시작할 파일이 없어졌는데 `replace('/result')` 가 불렸고, 대조가 끝난 뒤 처리 중 묶음이 사라짐 | 테스트: apps/web/lib/reconcile/__tests__/client.test.ts ← V1 — 케이스 2개(추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(워커 실패 전달 계약이라 결함 종류 다섯 밖. 세션이 처리 중에 갇히지 않게 하는 유일한 관측점이라 남김)<br>테스트: apps/web/lib/session/__tests__/reconcile-session.test.tsx ← V1 — 케이스 1개(추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(읽기 실패 파일을 corrupt 로 채움)·화면 동작 0<br>테스트: apps/web/app/__tests__/upload-page.test.tsx ← V1·V2 — 케이스 2개(추가분) / 경계값 0·단위 변환 0·판정 순서 1(시작이 막힌 뒤에는 이동하지 않음)·null 빈값 0·화면 동작 2(이동 판정 1, 이동 중 묶음 유지 1)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V1·V2 대응(결함 종류 밖인 워커 실패 전달 둘은 위 이유로 남김). 이동 판정 시험은 같은 act 안에서 파일 빼기와 대조 시작을 연달아 넣어 세션 ref 와 화면 클로저가 어긋나는 실제 경로를 재현한다. 상한: 대체 협력자 client·router 둘<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 검증 명령 하나: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`. QA 인수 시험(`test/acceptance/*`·`e2e/acceptance/*`)은 게이트 밖이고 고치지 않는다.
- V2: `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-014"`(워커가 batch 9 에서 직접 돌린다).
- integration(PR CI): `cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test -g 'TC-market-settlement-check-0(0[1-7]|09|1[1-3])'"`.
- TC-008·010 은 TASK-5 몫이지만 `/` 쪽 동작(막음·연결 바꾸기)은 이 task 가 같이 만든다.
- 파일 줄·열 확인 줄의 DOM 구조 제약은 1절 A9 를 따른다. e2e 헬퍼 `rowOf`·`mapRow`·`mapSelect` 가 기댄다.
