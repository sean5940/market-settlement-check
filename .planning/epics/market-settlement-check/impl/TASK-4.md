<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: market-settlement-check
task-id: TASK-4
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-4.md
  - .planning/epics/market-settlement-check/context/TASK-4.md
  - .planning/epics/market-settlement-check/context/TASK-0a.md
  - .planning/epics/market-settlement-check/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 가격 안내·사전 등록 화면(UX-03)과 Firestore 규칙

## 판정 요약

- 만드는 것: `/pricing` 화면(돌아가기, 제목, 기능 둘, 요금 상자, 사전 등록 양식과 입력 오류·저장 실패·완료 상태), `lib/preregister.ts` 의 검사와 Firestore 저장(`firebase/firestore/lite` `addDoc` 하나), 루트 `firestore.rules` 의 `preregistrations` 만들기 규칙. 영향 파일 9개, batch 4개(저장소 검사·저장 / 보안 규칙 / 가격 안내 면 / 사전 등록 양식).
- 지금 판정할 것(명세에 없어 가정으로 정했다):
  - (1) 「결과로 돌아가기」 는 `router.back()` 하나다(context/TASK-4.md 5절). 주소창으로 직접 열면 돌아갈 앞 화면이 없을 수 있는데 대체 이동을 두지 않는다.
  - (2) 저장 요청 중 두 번 누름은 ref 로 막고 버튼에 `disabled` 를 걸지 않는다(`disabled` 는 비활성 색이 되어 context 2절 "보이는 상태를 따로 두지 않는다"에 어긋난다).
  - (3) 이메일 254자 초과는 `validatePreregistration` 이 `email: 'format'` 으로 막는다(`FieldErrors` 에 길이 값이 없고 규칙이 254자를 거절하므로 서버 오류 문구로 새지 않게 한다).
  - (4) 저장 실패 분류: `network` 는 오프라인·10초 초과·fetch 거절·Firestore `unavailable`/`deadline-exceeded`, `store` 는 그 밖의 전부(init.json 비정상 응답, `permission-denied` 포함). 화면 문구는 같다(UX-03 error 절).
  - (5) 「다시 시도」 는 그 순간 입력값으로 같은 화면 검사를 다시 거친다(고친 값이 틀리면 입력 오류로 돌아간다).
  - (6) 규칙은 V3 조건에 `hasAll`(필드가 정확히 넷), `createdAt == request.time`, `source == 'pricing'` 을 더한다(ADR-0001 2.3 의 필드 정의이고 V3 와 충돌하지 않는다).
  - (7) 완료 때의 등록 이메일 한 줄은 입력값의 앞뒤 공백만 지운 글자다(저장값은 소문자). `done_message`(`role=status`)와 이메일 줄은 형제 요소다.
  - (8) 에뮬레이터 프로젝트 ID 는 상수를 변수로 넘겨 `projectId: '…'` 리터럴을 피한다(V4 grep).
- 남은 위험: V1 의 integration(Playwright+에뮬레이터)은 워커 권한으로 못 돌려 task 검증·PR CI 몫이고, 워커는 같은 관측을 jsdom 시험(SDK 대역)으로 재현한다. V3 의 REST 확인은 2026-11-11 에 에뮬레이터에서 돌려 200·403·403 을 받았다(6절 「검토 지적 재작업」 행). 이 worktree 에 `node_modules` 가 없어 firebase 13 의 `getApps`·`initializeApp`·`getFirestore`·`connectFirestoreEmulator`·`collection`·`addDoc`·`serverTimestamp` 이름을 타입으로 확인하지 못했다(기억에 의존, batch 1 의 `tsc` 가 닫는다). jsdom 이 submit 버튼 클릭을 form submit 으로 넘기는지는 batch 4 시험이 확인한다. `GATE_MAPPING=green` 은 배정만 본 결과다.
- 구현하며 정한 것(batch 3·4 워커, 2026-11-10):
  - 저장 실패 상자는 `data-ux-key=save_error` 와 `role="alert"` 를 상자 하나에 함께 달았다. 화면 명세가 "실패 상자(role=alert)" 라 했고 TC-033 이 `save_error` 요소의 `role` 을 보므로 둘이 같은 요소여야 한다. 그래서 알림 읽기에 상자 안 「다시 시도」 버튼 이름도 함께 들어간다.
  - `type=email` 입력은 브라우저가 값의 앞뒤 공백을 지워 넘긴다. A8 대로 `submitPreregistration(email.trim())` 를 남겼지만 화면에서 공백이 들어올 길이 없어 화면 시험으로는 확인하지 못한다(공백 정규화는 batch 1 unit 이 확인한다).
  - 요금 「월 9,900원」 은 제목과 같은 20px 600 으로 썼다. DESIGN.md 의 24px 「요약 숫자」 는 결과 요약 칸의 역할이고 큰 숫자 히어로를 피하려고 키우지 않았다.
  - 화면 캡처(`web_shot.py`)는 돌리지 못했다. 래퍼가 저장소 루트에서 playwright 를 찾는데 이 저장소는 `apps/web/node_modules` 에만 있어 `WEB_SHOT_RESULT=fail shots=0`(rc 3) 이 났다. 375·1280·다크 넘침과 모양 확인은 메인·사람이 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 컨테이너는 라우트 `/pricing`(`app/pricing/page.tsx`)이다. 결과 위에 시트·모달로 얹는 안은 쓰지 않는다. ADR-0001 2.1 이 경로 셋을 정했고, S6 스모크와 TC-030 이 `/pricing` 을 직접 열며, UX-03 이 브라우저 뒤로 가기를 UX-02 로 pop 하는 흐름으로 못 박았다. 정적 내보내기라 서버 경로는 없다.
- A2: 화면은 `'use client'` 다. `next/navigation` 은 `useRouter` 만 쓴다. QA `analytics-pricing.test.tsx` 의 대역(`harness.tsx` `navigationMockFactory`)이 `useRouter` 하나만 내서 `usePathname`·`useSearchParams` 를 쓰면 그 시험의 렌더가 깨진다.
- A3: 이 화면이 부르는 `@/lib/preregister` 이름은 `validatePreregistration`·`submitPreregistration` 둘이다(하네스 대역은 `submitPreregistration` 만 바꾸고 나머지는 실제 모듈이다). `@/lib/analytics` 는 import 하지 않는다(지표 이벤트는 TASK-6 몫). TASK-6 이 `track` 을 꽂을 자리(저장 성공 분기, 화면 마운트 effect)가 보이게 성공 분기와 화면 본문을 나눠 둔다.
- A4: `lib/preregister.ts` 는 Firebase 를 정적 import 하지 않고 `submitPreregistration` 안에서 `await import('firebase/app')`·`await import('firebase/firestore/lite')` 로 부른다. 하네스가 `vi.importActual('@/lib/preregister')` 로 이 모듈을 jsdom 에서 읽으므로 읽는 것만으로 SDK 가 올라오면 안 되고, 저장 전에는 SDK 를 받을 이유도 없다. 내보내는 이름은 TASK-0a 6절 일곱 개 그대로다(내부 함수는 export 하지 않는다). 세션 Provider 는 이 화면이 쓰지 않는다.
- A5: `submitPreregistration(email)` 흐름(ADR-0001 2.3·2.4). (1) `navigator.onLine === false` 면 SDK·fetch 를 부르지 않고 `{ ok: false, error: 'network' }`. (2) 나머지는 `Promise.race` 로 `PREREGISTER_TIMEOUT_MS` 와 겨룬다(init.json 받기와 `addDoc` 합쳐 10초, 끝나면 `clearTimeout`). 시간이 먼저면 `network`. (3) 저장값은 `email.trim().toLowerCase()`, 문서는 `{ email, consent: true, createdAt: serverTimestamp(), source: 'pricing' }` 넷뿐이고 `addDoc(collection(db, PREREGISTER_COLLECTION), data)` 를 한 번 부른다. (4) Firestore 인스턴스는 모듈 변수에 Promise 로 캐시한다(에뮬레이터 연결은 한 번만 가능). 준비가 실패하면 캐시를 비워 「다시 시도」 가 init.json 을 다시 받는다. Firebase 앱은 이름 `preregister` 로 만들고 `getApps()` 에 있으면 쓴다. (5) 오류 분류는 판정 요약 4번.
- A6: Firebase 웹 설정. `process.env.PREREGISTER_EMULATOR_HOST`(빈 문자열 아님)가 있으면 init.json 을 받지 않고 모듈 상수 `EMULATOR_PROJECT_ID`(`demo-market-settlement-check`)로 `initializeApp` 한 뒤 `connectFirestoreEmulator(db, host, port)`(`host:port` 를 마지막 `:` 로 가른다). 없으면 `fetch('/__/firebase/init.json')` 본문을 `FirebaseOptions`(`import type`)로 받아 그대로 `initializeApp` 에 넘긴다. 설정 필드 이름은 코드 어디에도 적지 않는다(V4). 변수는 `process.env.PREREGISTER_EMULATOR_HOST` 한 줄로 읽는다(구조분해·동적 키는 Next 가 치환하지 못한다).
- A7: 빌드 변수를 브라우저 번들에 넣는 길은 이미 있다. `apps/web/next.config.ts` 의 `env` 에 `PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? ''` 가 있어(Read 로 확인) Next 가 `process.env.PREREGISTER_EMULATOR_HOST` 참조를 빌드 때 문자열로 바꾼다. 이 task 는 `next.config.ts` 를 고치지 않으므로 회귀 위험이 없다. 운영 빌드는 변수가 없어 빈 문자열이고 init.json 경로로 간다. 시험은 `vi.stubEnv` 로 바꾼다.
- A8: 양식 상태는 `phase: 'form' | 'failed' | 'done'`, `errors: FieldErrors`, 입력값 둘(이메일, 동의)이다. 저장 중 중복은 `submitting` ref 로 막는다. 한 핸들러가 「사전 등록」(form submit)과 「다시 시도」(onClick)를 받는다: 검사 → 오류면 `phase='form'`·오류 설정·첫 오류 필드(이메일, 그다음 동의)에 `focus()` → 통과면 오류를 비우고 `submitPreregistration(email.trim())`, `ok` 면 `done`, 아니면 `failed`(입력·체크는 상태에 남는다).
- A9: 문구는 brief.md 5.3절 「보이는 문구」 표 글자 그대로 쓰고 「예시: 등록한 이메일」 줄은 옮기지 않는다. 놓이는 곳: `page.tsx` 에 돌아가기(`back_to_result`)·제목·제목 아래·기능 둘·「월 9,900원」(`price`)·출시 전 문장(`prelaunch_note`), `preregister-form.tsx` 에 이메일(`email_input`)·동의 체크(`consent_check`)·이메일 오류(`email_error`)·동의 오류(`consent_error`)·「사전 등록」(`preregister_submit`)·저장 실패 상자(`save_error`)·「다시 시도」(`retry`)·완료 문구(`done_message`). Key 값은 `ux.market_settlement_check.03.<이름>` 전체 글자로 `app/pricing/_pricing/keys.ts` 에 적고 요소에 `data-ux-key={UX3.<이름>}` 로 단다(TASK-3 `_upload/keys.ts` 와 같은 방식).
- A10: 구조 제약(TC-030·QA 시험이 기댄다). 페이지의 `<input>` 은 이메일(`type=email`, `autoComplete="email"`)과 동의 체크 둘뿐이다. 오류면 입력란에 `aria-invalid` 를 달고 오류 문구 `id` 를 `aria-describedby` 로 잇는다(동의 체크도 같다). 양식은 `<form noValidate>` 라 브라우저 기본 검증 말풍선이 우리 문구를 가리지 않는다. 완료 상태는 양식 입력을 그리지 않고 완료 문구가 그 자리를 대신한다(요금 상자와 돌아가기는 그대로).
- A11: 모양. 테마 역할 토큰만 쓰고 hex·`rgba(` 는 쓰지 않는다(TASK-3 A10). `Button`·`Input`·`Checkbox` 는 고치지 않고 쓰며 오류 테두리 2px 는 사용처에서 `className="aria-invalid:border-2"` 로 준다(부품의 `aria-invalid:border-alert` 위에 굵기만 더한다). 요금 상자는 `rounded-lg bg-surface p-4`, 기능 둘은 카드 격자가 아니라 이름·설명 목록이다(DESIGN.md 1절). 완료 아이콘은 `aria-hidden` 인라인 SVG, 등록 이메일 줄은 `break-all`. loading·empty 상태는 만들지 않는다(UX-03 `na:`).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/preregister.ts` | 수정 | 스텁 `validatePreregistration`·`submitPreregistration` 을 검사와 Firestore 저장으로 채운다(상수·타입은 그대로) | read |
| `apps/web/lib/__tests__/preregister.test.ts` | 신규 | 검사 경계, 오프라인·10초, 저장 문서·정규화, 에뮬레이터 분기, 오류 분류 | read |
| `firestore.rules` | 수정 | 전부 거부 규칙 앞에 `preregistrations` 만들기 허용 규칙을 더한다 | read |
| `apps/web/lib/__tests__/firestore-rules.test.ts` | 신규 | 규칙 허용 필드 = 클라이언트가 보내는 필드, `create` 외 허용 없음 | read |
| `apps/web/app/pricing/_pricing/keys.ts` | 신규 | `UX3` 상수 열한 개(전체 글자) | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 빈 `<main />` 을 돌아가기·제목·기능·요금 상자·양식 조립으로 채운다 | read |
| `apps/web/app/pricing/__tests__/pricing-page.test.tsx` | 신규 | 가격 안내 면의 문구·Key·돌아가기 | read |
| `apps/web/app/pricing/_pricing/preregister-form.tsx` | 신규 | 양식과 입력 오류·저장 실패·완료 상태 | read |
| `apps/web/app/pricing/__tests__/preregister-form.test.tsx` | 신규 | 양식 동작(검사·포커스·저장·실패·다시 시도·중복 누름) | read |

**손대지 말 것**: `apps/web/next.config.ts`(`env` 이미 있음), `package.json`·lock(의존성 추가 금지), `firebase.json`(인프라 소유), `components/ui/*`·`app/layout.tsx`·`globals.css`·`app/page.tsx`·`app/_upload/*`·`lib/session/*`·`lib/reconcile/*`(TASK-3), `app/result/page.tsx`(TASK-5), `lib/analytics.ts`·`components/consent-banner.tsx`(TASK-6), QA 시험(`test/acceptance/*`·`e2e/acceptance/*`, 읽기만). TC-001~007·009·011~014 가 green 그대로여야 한다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 저장소 검사와 Firestore 저장 | `lib/preregister.ts`, `lib/__tests__/preregister.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check --only apps/web/lib/__tests__/preregister.test.ts`, V2 `-t TC-045`, V4 grep |
| 2 | 보안 규칙 | `firestore.rules`, `lib/__tests__/firestore-rules.test.ts` | 같은 래퍼에 `--only apps/web/lib/__tests__/firestore-rules.test.ts`, V3 grep 둘 |
| 3 | 가격 안내 면 | `app/pricing/_pricing/keys.ts`, `app/pricing/page.tsx`, `app/pricing/__tests__/pricing-page.test.tsx` | `--only apps/web/app/pricing/__tests__/pricing-page.test.tsx`, `web_shot.py` 로 `/pricing` 확인, V4 grep |
| 4 | 사전 등록 양식 | `app/pricing/_pricing/preregister-form.tsx`, `app/pricing/page.tsx`, `app/pricing/__tests__/preregister-form.test.tsx` | `--only apps/web/app/pricing/__tests__/preregister-form.test.tsx`, V5 `ui_lint.py`, V6 래퍼 전체(`--only` 없이) |

- batch 1 은 경계값(254자, 9999·10000ms)·null 빈값(공백만)·판정 순서(오프라인이 SDK 보다 먼저)·단위 변환(소문자·공백 정규화)을, batch 4 는 화면 동작 판정(오류 분기·포커스·성공·실패 전환)을 새로 쓰고 시험 파일이 같은 batch 에 있다. batch 2 의 시험은 클라이언트 필드 집합과 규칙의 어긋남을 지킨다.
- 양식 부품은 batch 4 에서 만들고 같은 batch 에서 `page.tsx` 에 놓는다. batch 3 은 양식 없이도 화면에 보이는 가격 안내 면이다.
- 줄 수는 시험을 뺀 변경 기준이다(batch 1 약 90, batch 4 약 150). batch 4 가 더 커지면 그 시험을 입력 오류 쪽과 저장 결과 쪽 파일로 나눈다.
- 모든 batch 는 끝에 V4 grep(N절)을 돌린다. 시험 파일도 `apps/web/app`·`apps/web/lib` 아래라 `apiKey`·`projectId: '`·측정 ID 꼴 글자가 없어야 한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `preregister.test.ts`: 올바른 입력에서 `addDoc` 정확히 1회, 데이터 키가 `consent`·`createdAt`·`email`·`source` 넷, `email` 은 소문자·공백 제거, `source` 는 `pricing`, 컬렉션은 `preregistrations` | [integration] TC 030·031·032·033 이 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-03[0-3]`). 에뮬레이터 `preregistrations` 에 성공 때만 1건이 생기고 입력 오류 때는 0건이다. |
| V1 | 3, 4 | widget | `pricing-page.test.tsx`·`preregister-form.test.tsx`: 입력 오류(빈칸·꼴·동의 누락)에서 `submitPreregistration` 대역 0회와 필드 옆 문구, 올바른 입력에서 1회와 완료 문구(`role=status`), 실패 대역에서 `role=alert` 와 입력 유지, 「다시 시도」 뒤 완료 | 위 V1 과 같다 |
| V1 | 4 | integration | `e2e/acceptance/pricing.spec.ts`(QA 소유, 고치지 않음)가 에뮬레이터에서 TC 030~033 을 돈다. 워커 권한으로 못 돌려 PR CI 가 돌린다. 명령은 N절 | 위 V1 과 같다 |
| V2 | 1 | widget | `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"`(QA `signatures.test.ts`). 같은 batch 의 `preregister.test.ts` 가 공백만·254자 경계를 더한다 | [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"` 가 green 이다. |
| V3 | 2 | static | N절 grep 두 줄(1, 1 이상)과 규칙 본문 줄 대조 | `firestore.rules` 가 `match /preregistrations/{id}` 에서 `create` 만 허용하고 필드가 `email`·`consent`·`createdAt`·`source` 넷뿐이며 `email` 이 254자 이하이고 `@` 와 도메인을 가진 문자열, `consent == true` 일 때만 받는다. `allow read, update, delete: if false;` 줄이 있고 다른 경로는 모두 거부한다(`grep -c "allow read, update, delete: if false" firestore.rules` 가 1, `grep -c "keys().hasOnly" firestore.rules` 가 1 이상). 에뮬레이터에 필드 다섯인 문서와 `consent: false` 문서를 REST 로 만들면 둘 다 403 이다(명령과 응답 코드를 구현 문서 6절에 남긴다). |
| V3 | 2 | unit | `firestore-rules.test.ts`: 규칙 `hasOnly` 목록 = SDK 대역이 받은 `addDoc` 데이터 키 집합. `allow` 줄 중 `create` 는 `preregistrations` 블록의 하나이고 나머지는 모두 `if false` | 위 V3 와 같다 |
| V3 | 2 | integration | 에뮬레이터 REST 로 필드 다섯 문서와 `consent: false` 문서가 둘 다 403(명령 N절, `Bearer owner` 헤더는 규칙을 건너뛰므로 뺀다). 워커 권한으로 못 돌려 PR CI·사람이 돌리고 명령과 응답 코드를 6절에 적는다 | 위 V3 와 같다 |
| V4 | 1 | unit | `preregister.test.ts`: `navigator.onLine` 거짓이면 SDK·fetch 없이 `network`, 10초 경계(9999ms 에는 대기, 10000ms 에 `network`), `PREREGISTER_TIMEOUT_MS` 와 같은 값 | Firebase 웹 설정과 측정 ID 가 코드에 적혀 있지 않다(`grep -rnE "apiKey|projectId:\s*'|G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components` 0건). 오프라인이면 바로, 아니면 `PREREGISTER_TIMEOUT_MS` 10초 안에 응답이 없을 때 `{ ok: false, error: 'network' }` 다. |
| V4 | 1, 2, 3, 4 | static | N절 grep 명령을 batch 마다 돌려 0건(시험 파일 포함) | 위 V4 와 같다 |
| V5 | 3, 4 | widget | `pricing-page.test.tsx`·`preregister-form.test.tsx`: 상태별로 Key 11개를 찾고(빈 양식·오류·실패·완료) 문구를 UX-03 3절 글자와 정확히 대조, `input` 은 둘(`type=email`·`autocomplete=email`, 체크박스), `cc-` 로 시작하는 `autocomplete` 없음 | UX-03 4절 Key 11개가 모두 `data-ux-key` 로 있고 보이는 문구가 UX-03 3절과 같다. `input` 은 이메일(`type=email`·`autocomplete=email`)과 동의 체크 둘뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다. |
| V5 | 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0. 화면 코드에 hex·`rgba(` 없음 | 위 V5 와 같다 |
| V6 | 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`(npm ci·tsc·eslint·vitest(acceptance·e2e 제외)·build). TC-001~007·009·011~014 의 TASK-3 시험이 게이트 vitest 에서 그대로 green | [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공한다. |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. `validatePreregistration`·`submitPreregistration`·`PREREGISTER_*`·`EMAIL_PATTERN`(내보내는 이름 일곱)의 시그니처는 바꾸지 않고 스텁 몸통만 채운다. graphify MCP 가 연결 실패(CONNECTION_CLOSED)해 Grep 으로 셌다: 호출처는 시험 3파일(QA `signatures.test.ts`, `harness.tsx`, `analytics-pricing.test.tsx`)과 `next.config.ts`(환경 변수 이름만)뿐이고 비시험 호출처는 이 task 가 새로 만드는 `preregister-form.tsx` 하나다(caller 5 이하). graphify skip 사유: MCP 연결 실패, 호출처는 Grep 으로 확인.
- 리스크: 공용 심볼 fan-in. `validatePreregistration`·`submitPreregistration`·`PREREGISTER_*`·`EMAIL_PATTERN` 의 시그니처는 그대로고 스텁 몸통만 채운다. graphify MCP 가 연결 실패(CONNECTION_CLOSED)해 Grep 으로 셌다: 호출처는 QA 시험 3파일(`signatures.test.ts`, `harness.tsx`, `analytics-pricing.test.tsx`)과 `next.config.ts`(변수 이름만)이고 비시험 호출처는 새로 만드는 `preregister-form.tsx` 하나다(caller 5 이하). 254자 판정을 더해도 TC-045 의 입력 넷과 `EMAIL_PATTERN` 은 영향이 없다. graphify skip 사유: MCP 연결 실패, 호출처는 Grep 으로 확인.
- 리스크: 하네스 `analytics-pricing.test.tsx` 가 이 화면을 `@/lib/preregister`(실제 모듈 + `submitPreregistration` 대역)·`next/navigation`(`useRouter` 만) 대역으로 렌더한다. A2·A3·A4 가 그 전제를 지킨다. TC-050·051 은 `pricing_view`·`preregister_submit` 이벤트(TASK-6 몫) 단언에서 이 task 로는 green 이 안 되지만 그 앞의 `03.*` 요소 조회와 `submitMock` 호출 단언까지는 통과해야 한다.
- 리스크: 에뮬레이터 연결. `emulators:exec` 가 상위 디렉토리의 루트 `firebase.json` 을 찾는다는 점과, 브라우저(127.0.0.1:3000)에서 에뮬레이터(127.0.0.1:8080)로 가는 교차 출처 요청을 에뮬레이터가 CORS 로 허용한다는 점에 기댄다. 안 되면 PR CI 가 TC-031 에서 빨개지고 코드 우회 없이 보고한다. 운영 빌드에 `PREREGISTER_EMULATOR_HOST` 가 들어가면 저장이 로컬 주소로 가는데 ADR 약속(운영 빌드에는 넣지 않는다)에 기대고 코드로 막지 않는다.
- 리스크: `connectFirestoreEmulator` 를 두 번 부르면 던지므로 Firestore 인스턴스를 캐시한다(A5 4번, 시험 (h)). `router.back()` 은 직접 진입에서 앞 기록이 없을 수 있다(판정 요약 1번). 정상 진입로는 결과 화면(TASK-5)의 「가격 보기」 이고 TC-029 도 그 경로다.
- 대응: batch 마다 `gate_verify.sh --only` 로 닫고 batch 4 끝에 `--only` 없이 전체 게이트를 돌린다. V3 의 REST 403 과 V1 의 Playwright 는 PR CI·사람 몫이고 jsdom 시험이 같은 관측(보내는 필드 집합, 입력 오류 때 0회 호출)을 재현한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(batch 1 몫) · unit apps/web/lib/__tests__/preregister.test.ts(addDoc 1회, 키 넷, 소문자·공백 제거, source `pricing`, 컬렉션 `preregistrations`). 화면·integration 몫(batch 4, PR CI)은 이 batch 밖<br>V2 충족 · `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"` 1 passed(원 배정 widget 그대로). 같은 batch 시험이 공백만·254/255자 경계를 더함<br>V4 충족 · unit 같은 파일(오프라인 선차단, 9999ms 대기·10000ms `network`) + static grep `apiKey\|projectId:\s*'\|G-[A-Z0-9]{6,}` apps/web/app·lib·components 0건<br>`--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 files=1`, 전체 `GATE_VERIFY_RESULT=green checks=5` (tsc·eslint·vitest·build 포함, 이 batch 시점이 아니라 batch 2 까지 끝난 트리 기준) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 공용 심볼 시그니처·이름은 그대로고 스텁 몸통만 채움. Grep 으로 호출처 확인: QA 시험 3파일(signatures·harness·analytics-pricing)과 next.config.ts(환경 변수 이름만), 비시험 호출처는 아직 없음(batch 4 가 만들 양식 하나) = 5 이하 | 변이 여섯을 한 번에 넣고 시험 1개 파일 실행: 이메일 상한 254→255, 오프라인 선차단 삭제, `toLowerCase` 삭제, 연결 코드에서 `deadline-exceeded` 제거, 준비 실패 때 캐시 비우기 삭제, `PREREGISTER_TIMEOUT_MS` 10000→9999. 판별: 시험 18개 중 6개 실패·12개 통과(`GATE_PARTIAL_RESULT=red`), 출력 끝에 보인 실패는 `deadline-exceeded` 분류 시험과 `9999ms 까지는 결과를 내지 않고 기다린다`(나머지 넷은 이름을 출력에서 확인하지 못했고 변이 수와 실패 수가 6 대 6 으로 맞은 것으로만 판단). 복구 뒤 Read 로 원문 확인하고 `GATE_PARTIAL_RESULT=green` 재확인 | - 테스트: apps/web/lib/__tests__/preregister.test.ts ← V1·V2·V4 — 케이스 18개 / 경계값 4(254자·255자·9999ms·10000ms)·단위 변환 2(앞뒤 공백·소문자)·판정 순서 1(오프라인이 SDK·fetch 보다 먼저)·null 빈값 2(공백뿐, 빈칸+동의 없음)·화면 동작 0. 나머지 9개는 저장 경로 분기(저장 문서 필드, 에뮬레이터 분기 둘, 연결 한 번, 준비 재시도, 실패 분류 다섯 중 앞 항의 오프라인 외 전부)라 위 다섯 종류에 억지로 넣지 않았고 V1·V4 의 오류 분류 문구에 대응해 남겼다<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V 대응(분류 5행은 서로 다른 입력 경로라 한 행씩 남김)<br>- 모킹: Firebase SDK 한 경계(두 모듈을 한 개로 셈) ← V1·V4, fetch ← V1 의 init.json 경로 분기(상한 3 미만이라 예외 불필요)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 static 충족 · `allow read, update, delete: if false` 1건, `keys().hasOnly` 1건 (Grep 도구) · 규칙 본문이 N절 초안과 줄 단위로 같음<br>V3 unit 충족 · apps/web/lib/__tests__/firestore-rules.test.ts(규칙 `hasOnly` 목록 = SDK 대역이 받은 `addDoc` 키 집합, 열린 `allow` 는 `create` 하나)<br>V3 integration(REST 403 둘) 미실행 — 워커 권한으로 에뮬레이터를 못 띄움. PR CI·사람 몫(명령은 N절). satisfied: not-yet<br>V4 static 충족 · grep 0건<br>`--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 files=1`, 전체 `GATE_VERIFY_RESULT=green checks=5` | skip: 규칙 파일이라 export 심볼 없음 | 변이 넷을 한 번에 넣고 시험 파일 실행: `hasOnly` 목록에 `'extra'` 추가, `source == 'other'`, 이메일 상한 254→255, `allow read, update, delete: if true`. 판별: 시험 4개 모두 실패(`4 failed (4)`, `GATE_PARTIAL_RESULT=red`), 복구 뒤 Grep 으로 `if false` 1건·`hasOnly` 1건 확인하고 `GATE_PARTIAL_RESULT=green` 재확인 | - 테스트: apps/web/lib/__tests__/firestore-rules.test.ts ← V3 — 케이스 4개 / 경계값 1(규칙 이메일 상한과 화면 상한을 쌍으로)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 3개는 규칙과 클라이언트 문서가 서로 어긋나지 않는지 보는 정합 시험이라 다섯 종류 밖이고, V3 줄(필드 넷·`create` 외 허용 없음)에 대응해 남겼다<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응<br>- 모킹: Firebase SDK 한 경계(두 모듈을 한 개로 셈) ← V3 (규칙 키 집합과 견줄 클라이언트 문서의 유일한 관측점)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 화면 몫은 batch 4 행에 적었다(이 batch 에는 양식이 없다)<br>V5 widget 충족(batch 3 몫) · apps/web/app/pricing/__tests__/pricing-page.test.tsx(Key 셋 `back_to_result`·`price`·`prelaunch_note` 와 제목·제목 아래·기능 둘의 문구를 UX-03 3절 글자와 정확히 대조)<br>V4 static 충족 · Grep `apiKey\|projectId:\s*'\|G-[A-Z0-9]{6,}` apps/web/app·lib·components 0건<br>`--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 files=1`<br>화면 확인 미실행 · `web_shot.py --out .shots/TASK-4/batch3 /pricing` 가 `WEB_SHOT_RESULT=fail shots=0`(rc 3, "playwright 를 대상 저장소에서 찾지 못했다"). 래퍼가 저장소 루트 `package.json` 기준으로 playwright 를 찾는데 이 저장소는 `apps/web/node_modules` 에만 있다. `NODE_PATH=apps/web/node_modules` 를 붙인 재시도는 권한에 막혔다. 375·1280·다크 캡처와 넘침 수치는 메인·사람 몫 | skip: 화면 내부 파일만 새로 만듦(`UX3` 상수는 이 화면 폴더 안에서만 import). 공용 심볼 변경 없음 | 결함 둘을 한 번에 넣고 시험 파일 실행: 돌아가기 `router.back()` → `router.push('/result')`, 요금 `월 9,900원` → `월 9,900 원`. 판별: Grep `router\.back\(\)\|월 9,900원` 0건 확인 뒤 `2 failed (2)`(`router.back` 0회, 요금 글자 불일치), `GATE_PARTIAL_RESULT=red`. 복구 뒤 같은 Grep 2건, `GATE_PARTIAL_RESULT=green` 재확인 | - 테스트: apps/web/app/pricing/__tests__/pricing-page.test.tsx ← V1·V5 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(돌아가기를 누르면 `back` 1회, `push`·`replace` 0회). 나머지 1개는 V5 가 문구를 UX-03 글자와 정확히 대조하라고 명시해 남긴 문구 대조 시험이라 다섯 종류 밖이다<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 widget 충족(화면 몫) · apps/web/app/pricing/__tests__/preregister-form.test.tsx(빈칸+동의 없음·꼴 오류·동의 누락에서 저장 대역 0회와 필드 아래 문구, 올바른 입력에서 1회와 `role=status` 완료 문구, 실패 대역에서 `role=alert` 상자와 입력·체크 유지, 「다시 시도」 뒤 완료). TC-051 의 (가)(나)(다) 화면 흐름을 같은 순서로 재현<br>V1 integration(TC 030~033) 미실행 — 워커가 Playwright·에뮬레이터를 못 띄움. PR CI 몫(명령 N절). satisfied: not-yet<br>V5 widget 충족(batch 4 몫) · 같은 파일(페이지 `input` 정확히 둘, `type=email`·`autocomplete=email`·자리 표시, 체크박스, `cc-` autocomplete 0, 라벨 둘, 상태별 Key 8개와 문구 대조). batch 3 의 3개와 합쳐 Key 11개<br>V5 static 충족 · `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(출력 없음), app/pricing 아래 hex·`rgb(` Grep 0건<br>V4 static 충족 · Grep 0건<br>V6 static 충족 · `--only` 없는 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=ff9711a tree=5aeb25cfd1d123d5c559c3786ec699c866c45a4b tests=unset`(npm ci·tsc·eslint·vitest(acceptance·e2e 제외)·build)<br>화면 확인 미실행 · batch 3 과 같은 사유(`WEB_SHOT_RESULT=fail shots=0`) | skip: 새 화면 내부 부품만 만듦(`PreregisterForm` 은 `app/pricing/page.tsx` 한 곳에서만 import). `@/lib/preregister` 는 시그니처를 바꾸지 않고 부르기만 함 | 결함 넷을 한 번에 넣고 시험 파일 실행: 중복 누름 가드 삭제, 첫 오류 포커스 순서를 동의 먼저로 뒤집기, 저장 인자의 `.trim()` 삭제, 저장 실패 때 `failed` 대신 `form`. 판별: Grep 으로 원래 네 줄 0건 확인, `5 failed \| 4 passed (9)`, `GATE_PARTIAL_RESULT=red`. 출력 꼬리만 보여 실패 결함 하나를 되돌리고 셋으로 다시 돌림: `2 failed \| 7 passed`(포커스 순서·중복 누름). 따라서 실패 상태 결함이 3개, 포커스·중복이 각 1개를 물었고 `.trim()` 삭제는 아무 시험도 물지 않았다. `type=email` 입력은 브라우저(jsdom 포함)가 값의 앞뒤 공백을 지워 화면에서 관측할 수 없어서, 공백 입력 주장을 시험 제목과 입력에서 뺐다(공백 정규화는 batch 1 unit 이 확인). 복구 뒤 Grep 4건, `GATE_PARTIAL_RESULT=green` 재확인 | - 테스트: apps/web/app/pricing/__tests__/preregister-form.test.tsx ← V1·V5 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 1(오류가 둘이면 이메일 입력란에 포커스)·null 빈값 0·화면 동작 7(꼴 오류·동의 누락의 저장 0회와 포커스, 성공 전환, 실패 전환과 입력 유지, 다시 시도 성공, 다시 시도 때 재검사, 중복 누름). 나머지 1개는 V5 가 명시한 입력 구조(`input` 둘·속성)와 문구 대조라 다섯 종류 밖이다<br>- 테스트 이름: 제목 9개 대조. `앞뒤 공백을 지운 이메일로` → `그 이메일로`(관측할 수 없는 주장이라 뺌)<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V 대응<br>- 모킹: 대역은 `submitPreregistration`·`useRouter` 둘(상한 3 미만이라 예외 불필요)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V5 접근성 보강 · 사전 리뷰 지적(저장 실패·완료로 바뀔 때 누른 버튼이 사라져 포커스가 문서 처음으로 간다)을 고쳤다. 실패면 「다시 시도」, 완료면 완료 문구(`tabIndex=-1`)로 포커스를 옮긴다. V3 REST 확인 절차는 고정 `createdAt` 때문에 조건을 가려내지 못해 N절을 서버 시각 변환 `:commit` + 양성 대조(200)로 고쳤다(여전히 PR CI·사람 몫, 미실행)<br>전체 `GATE_VERIFY_RESULT=green checks=5 sha=36aaeb0 tree=2a76a84f4116c8f03401eae094a9be9ac320a68d` | skip: 화면 내부 부품만 고침 | effect 본문을 비우고 시험 파일 실행: `2 failed \| 7 passed (9)`(실패 때 `다시 시도` 포커스, 완료 때 완료 문구 포커스), `GATE_PARTIAL_RESULT=red`. 되돌린 뒤 전체 게이트 green | - 테스트: apps/web/app/pricing/__tests__/preregister-form.test.tsx ← V5 — 기존 케이스 2개에 포커스 단언을 더함(케이스 수 9개 그대로) |
| 검토 지적 재작업 (2026-11-11) | V3 integration 충족 · 독립 검토 F-1(에뮬레이터 REST 응답 코드가 6절에 없다)은 맞는 지적이라 Firestore 에뮬레이터에서 직접 돌렸다. `apps/web` 에서 `npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "node <탐침 스크립트>"` 를 불렀고, 스크립트는 `Authorization` 헤더 없이 `http://127.0.0.1:8080/v1/projects/demo-market-settlement-check/databases/(default)/documents:commit` 에 N절 세 요청과 같은 본문(`createdAt` 은 `REQUEST_TIME` 변환, `currentDocument.exists=false`)을 `fetch` 로 차례로 보낸다(워커 권한에 `curl` 이 없어 `node` 의 `fetch` 로 바꿨고 주소·본문은 N절 `curl` 명령과 같다). 응답: 정상 문서 `ok1`(필드 넷, `consent: true`) HTTP 200 · 필드 다섯 `ng1`(`extra` 추가) HTTP 403 `PERMISSION_DENIED` · `consent: false` 인 `ng2` HTTP 403 `PERMISSION_DENIED`. 200 이 먼저 나왔으므로 두 403 은 `createdAt` 조건이 아니라 `hasOnly`·`consent == true` 조건이 거절한 것이다. 코드와 규칙은 바꾸지 않았다(HEAD e3a4a4a 의 `firestore.rules` 그대로)<br>V1 integration(TC 030~033)은 이 행에서도 워커가 돌리지 않았다. 에뮬레이터 호스트를 넣은 빌드 명령이 워커 권한 밖이라 task 검증의 `tc_runners` 가 돌린다 | skip: 코드 변경 없음(문서 기록만) | 해당 없음: 코드·시험을 바꾸지 않았다. 거절 경로가 실제로 조건을 가르는지는 같은 실행의 양성 대조(200)가 보인다 | - 테스트: 새로 쓰거나 고친 시험 없음 |

- 알려진 한계(사전 리뷰 제안, 이 PR 에서 고치지 않음): 10초 시간 초과 뒤 늦게 닿은 저장과 「다시 시도」 가 같은 이메일 문서를 둘 만들 수 있다. 규칙이 읽기를 막아 클라이언트가 거를 수 없고 명세에 중복 방지 요구가 없다. 필요하면 이메일 기반 문서 id 로 바꾸는 것을 뒤 task 로 둔다.

## N. Notes

- 검증 명령(batch 마다 `--only <시험 파일>`, 마지막은 없이): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check`. 화면: `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /pricing`(375·1280 폭), 문구·색: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`. V2: `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"`.
- V4 grep(batch 마다 0건): `grep -rnE "apiKey|projectId:\s*'|G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components`. 에뮬레이터 프로젝트 ID 는 `const EMULATOR_PROJECT_ID = 'demo-market-settlement-check'` 로 두고 `initializeApp({ projectId: EMULATOR_PROJECT_ID }, 'preregister')` 처럼 변수로 넘긴다. 시험에서는 `expect(config).toHaveProperty('projectId', EMULATOR_ID)` 꼴로 써서 `projectId:` 뒤에 따옴표가 오지 않게 하고, 설정 필드 이름(`apiKey` 포함)은 주석에도 적지 않는다.
- V3 grep: `grep -c "allow read, update, delete: if false" firestore.rules`(1), `grep -c "keys().hasOnly" firestore.rules`(1 이상). 규칙 초안(에뮬레이터 없이는 문법을 못 돌려 줄 단위로만 대조한다):

```
match /preregistrations/{id} {
  allow create: if request.resource.data.keys().hasOnly(['email', 'consent', 'createdAt', 'source'])
    && request.resource.data.keys().hasAll(['email', 'consent', 'createdAt', 'source'])
    && request.resource.data.email is string
    && request.resource.data.email.size() <= 254
    && request.resource.data.email.matches('[^@\\s]+@[^@\\s]+\\.[^@\\s]+')
    && request.resource.data.consent == true
    && request.resource.data.createdAt == request.time
    && request.resource.data.source == 'pricing';
  allow read, update, delete: if false;
}
```

  이 블록을 기존 `match /{document=**} { allow read, write: if false; }` 앞에 둔다(일치하는 `allow` 는 OR 로 합쳐지므로 catch-all 이 `create` 를 막지 않고 나머지 경로는 계속 거부한다).
- V3 REST 403(PR CI·사람, 에뮬레이터가 떠 있을 때, `Authorization` 헤더 없이). 규칙이 `createdAt == request.time` 을 요구하므로 `createdAt` 을 고정 시각으로 보내면 정상 문서도 403 이 되어 `hasOnly`·`consent` 조건을 가려내지 못한다(사전 리뷰 지적). 그래서 서버 시각 변환을 쓰는 `:commit` 으로 보내고 정상 문서의 200 을 양성 대조로 먼저 본다.
  - 양성 대조(200): `curl -s -o /dev/null -w '%{http_code}\n' -X POST 'http://127.0.0.1:8080/v1/projects/demo-market-settlement-check/databases/(default)/documents:commit' -H 'Content-Type: application/json' -d '{"writes":[{"update":{"name":"projects/demo-market-settlement-check/databases/(default)/documents/preregistrations/ok1","fields":{"email":{"stringValue":"a@b.co"},"consent":{"booleanValue":true},"source":{"stringValue":"pricing"}}},"updateTransforms":[{"fieldPath":"createdAt","setToServerValue":"REQUEST_TIME"}],"currentDocument":{"exists":false}}]}'`
  - 필드 다섯(403): 같은 명령에서 문서 이름을 `ng1` 로 하고 `fields` 에 `"extra":{"stringValue":"x"}` 를 더한다.
  - `consent: false`(403): 같은 명령에서 문서 이름을 `ng2` 로 하고 `"consent":{"booleanValue":false}` 로 바꾼다.
  - 세 응답 코드(200·403·403)를 6절에 남긴다. 2026-11-11 에 에뮬레이터에서 돌려 200·403·403 을 받았고 6절 「검토 지적 재작업」 행에 적었다.
- integration(PR CI, TASK-3 N절과 같은 형식): `cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test -g 'TC-market-settlement-check-03[0-3]'"`.
- TC-031~033 만 에뮬레이터가 필요하다. TC-033 은 `setOffline` 으로 `navigator.onLine` 이 거짓이 되어 10초를 기다리지 않고 바로 실패 상자가 뜬다.
- 시험 케이스 윤곽(워커가 정한다). `preregister.test.ts`: (a) 공백만 `empty`·255자 `format`·254자 통과·`('', false)` 둘 다 오류 (b) 오프라인은 SDK·fetch 미호출 (c) 저장 문서 필드·정규화 (d) 에뮬레이터 변수가 있으면 init.json 미호출, 없으면 본문을 `initializeApp` 에 그대로 전달 (e) 10초 경계 (f) `unavailable`→`network`, `permission-denied`·init.json 404→`store`, fetch 거절→`network` (g) 첫 실패 뒤 준비를 다시 한다. 대체한 협력자는 Firebase SDK(두 모듈을 한 경계로 센다)와 `fetch` 둘이고 시험마다 `vi.resetModules()` 를 부른다. `preregister-form.test.tsx` 의 협력자는 `submitPreregistration`·`useRouter` 대역 둘이다(QA 하네스는 import 하지 않는다). 나머지 시험은 4절 시나리오 칸이 윤곽이다.
- 이메일은 이벤트·로그에 싣지 않는다(`console` 출력도 두지 않는다). 동의 라벨 옆 처리방침 링크는 S6 문서 뒤에 더하므로 넣지 않는다.
