<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: market-settlement-check
task-id: TASK-0a
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/tasks/TASK-0a.md
  - .planning/epics/market-settlement-check/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a apps/web 앱 골격과 공개 API 스텁

## 판정 요약

- 만드는 것: 빈 저장소에 `apps/web`(Next.js App Router 정적 내보내기, React 19, TypeScript, Tailwind v4, ESLint flat config)을 세우고, context/TASK-0a.md 6절 시그니처 전부를 타입 기본값만 돌려주는 스텁으로 만든다. 페이지 넷은 빈 `<main />`, `firestore.rules` 는 모두 거부. 파일 33개, batch 5개.
- 지금 판정할 것:
  - (1) `apps/web/vite.config.ts` 를 추가한다(task 2절 파일 목록에 없음). 사유: `vitest.config.ts` 가 QA 소유라 못 만드는데, 테스트 파일 0개일 때 `vitest run` 은 exit 1 이다. `test.passWithNoTests: true` 와 `@` 별칭을 여기에 둔다. 원문 위치: task 2절 「명시적 제외」, 게이트 첫 줄 `npx vitest run --exclude ...`.
  - (2) 시그니처의 `JSX.Element` 는 React 19 타입에 전역 `JSX` 가 없어 `import type { JSX } from 'react'` 로 가져온 같은 타입으로 쓴다. 원문 위치: context/TASK-0a.md 3절 `ReconcileSessionProvider`·`ConsentBanner`·`RootLayout`·페이지 시그니처. 이름과 구조는 같고 타입 참조 방식만 다르다.
  - (3) 판별 유니온이 아닌 문자열 유니온의 스텁 값은 스텁 규칙(첫 갈래)을 글자 그대로 따른다. 그래서 `useReconcileSession().filter` 는 `'matched'`, `getConsent()` 는 `'granted'` 를 돌려준다(실제 초기값 `'all'`·`'unset'` 과 다르다). 인수 테스트가 스텁에서 실패하게 하려는 V5 의도를 따른 것이다. 원문 위치: context/TASK-0a.md 1절 스텁 규칙.
- 남은 위험: (a) 게이트 래퍼가 `ultra.config.json`(TASK-0c 소유)을 못 찾으면 exit 2 라 래퍼 green 을 못 받을 수 있다. (b) `cdn.sheetjs.com` 에 닿지 못하는 CI 에서는 `npm ci` 가 실패한다. (c) V4 의 이름·타입 일치는 커밋되지 않는 임시 적합성 검사로만 기계 확인한다. 영구 방어는 TASK-0b 인수 테스트의 import 가 맡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Next.js 는 `npm view next version` 으로 확인한 최신 안정판(15.x 이상, 스택 문서는 16 기준)을 `next@latest` 로 설치하고 lock 이 고정한다. 설치된 주 버전에 맞춰 `eslint-config-next` 를 같은 주 버전으로 맞춘다. 16 이면 Turbopack 이 `next build` 기본이다.
- A2: React 19, TypeScript 5.x, Tailwind v4(`tailwindcss`, `@tailwindcss/postcss`)를 쓴다. 스택 문서(`stacks/nextjs/conventions.md` 스타일 절)에 따라 `postcss.config.mjs` 에 `'@tailwindcss/postcss': {}` 를 두고 `app/globals.css` 첫 줄에 `@import "tailwindcss";` 만 둔다. 테마 토큰(DESIGN.md 색·서체)은 화면 task 몫이라 이 task 에 넣지 않는다. `postcss.config.mjs`·`app/globals.css` 는 task 2절 목록에 없지만 V3 빌드가 Tailwind 경로를 처음부터 타게 하려고 넣는다.
- A3: shadcn/ui 의존성(`clsx`·`tailwind-merge`·`class-variance-authority`·`lucide-react`·Radix)은 이 task 에서 넣지 않는다. 이유: (a) 쓰는 코드가 없는 의존성이 되고, (b) shadcn CLI 가 TASK-3 에서 필요한 부품과 버전을 골라 `package.json`·lock 을 어차피 고친다, (c) 지금 넣으면 TASK-3 의 lock diff 와 겹친다. task 2절의 「shadcn/ui 의존성」 문구는 추정 목록이고 V1~V6 어디에도 없다.
- A4: `xlsx` 는 `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 로 고정한다. 워커가 설치 전에 cdn.sheetjs.com 에 더 새 판이 있는지 보고, 있으면 같은 형식(`xlsx-<판>/xlsx-<판>.tgz`)의 새 판 주소를 쓴다. 이 task 의 스텁은 `xlsx` 를 import 하지 않는다(`read.ts` 스텁은 SheetJS 를 부르지 않는다). 의존성과 lock 고정만 한다. 브라우저 `Worker` 번들에 SheetJS 가 아직 안 들어가는 것이 정상이다.
- A5: devDependencies 는 task 2절 목록 그대로다: `typescript`·`eslint`·`vitest`·`@vitejs/plugin-react`·`jsdom`·`@testing-library/react`·`@testing-library/user-event`·`@testing-library/jest-dom`·`@playwright/test`·`firebase-tools`·`serve`. 여기에 설치에 필요한 타입·빌드 패키지(`@types/node`·`@types/react`·`@types/react-dom`·`tailwindcss`·`@tailwindcss/postcss`·`eslint-config-next`)만 더한다. `@testing-library/dom` 은 `@testing-library/react` 의 peer 라 npm 이 자동 설치한다. 목록에 없는 패키지는 더 넣지 않는다. `firebase`(런타임)는 dependencies 다. 이 task 의 스텁은 `firebase` 도 import 하지 않는다.
- A6: `vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts` 는 만들지 않는다(QA 소유). 대신 `vite.config.ts` 를 둔다(위 「지금 판정할 것」 1). 이 파일은 `defineConfig`(`vitest/config`)에 `test: { passWithNoTests: true }` 와 `resolve.alias['@']` 만 둔다. `environment`·`setupFiles`·`include` 는 QA 가 정한다. vitest 는 `vitest.config.ts` 가 있으면 `vite.config.ts` 를 읽지 않으므로(두 파일은 합쳐지지 않는다) QA 가 자기 설정을 만들면 이 파일의 내용은 자동으로 비활성이 되고, 그때는 테스트가 있어서 `passWithNoTests` 가 필요 없다.
- A7: `"test"` 스크립트는 `vitest run` 이다. 게이트가 부르는 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 는 `apps/web` 에서 도는 것으로 본다(`vite.config.ts` 가 `apps/web` 에 있으므로). 저장소 루트에서 `--root` 없이 돌면 설정을 못 찾으니 TASK-0c 가 `cd apps/web` 형태로 건다.
- A8: ESLint 는 flat config `eslint.config.mjs` 다. `eslint-config-next` 16 이면 `eslint-config-next/core-web-vitals` 와 `eslint-config-next/typescript` 를 `defineConfig`(`eslint/config`)로 펼친다. 15 이면 `FlatCompat`(`@eslint/eslintrc`) 로 `next/core-web-vitals`·`next/typescript` 를 확장한다. 두 경우 모두 `globalIgnores` 로 `.next/**`·`out/**`·`node_modules/**`·`next-env.d.ts` 를 뺀다. 스텁의 안 쓰는 매개변수가 `@typescript-eslint/no-unused-vars`(typescript-eslint recommended 에서 error)에 걸리므로 `['error', { args: 'none' }]` 로 낮춘다. 변수·import 검사는 그대로 둔다. 매개변수 이름은 시그니처 그대로 두려는 선택이다(`_` 접두사로 바꾸면 이후 task 가 이름을 다시 고쳐야 한다).
- A9: `reconcile.worker.ts` 는 `self.onmessage = (event: MessageEvent<WorkerRequest>) => {}` 이고 tsconfig `lib` 에 `webworker` 를 넣지 않는다. 이유: `lib` 에 `dom` 과 `webworker` 를 같이 넣으면 `self`·`postMessage` 등 전역 선언이 충돌한다. `dom` 만 쓰면 `self` 는 `Window & typeof globalThis` 이고 `onmessage` 는 `(ev: MessageEvent<any>) => any` 라서 `MessageEvent<WorkerRequest>` 를 받는 함수를 대입할 수 있다. 이 파일은 `import type` 이 있어 모듈로 취급되므로 `isolatedModules` 오류가 없다. 몸통은 비워 둔다(`postMessage` 는 구현 task 가 연다).
- A10: `getReconcileWorker()` 스텁은 `Worker` 를 돌려줘야 해서 타입 기본값이 없다. 모듈 변수 `let worker: Worker | null = null` 로 두고 함수 안에서 첫 호출 때 `new Worker(new URL('./reconcile.worker.ts', import.meta.url))` 를 만들어 캐시한다. 모듈 최상위에서 만들지 않는다(정적 내보내기 prerender 가 서버에서 모듈을 평가할 때 `Worker` 가 없어 터진다). `new URL(..., import.meta.url)` 형태는 webpack 과 Turbopack 이 둘 다 Worker 진입점으로 번들하는 표준 꼴이라 옵션 인자(`{ type: 'module' }`)는 주지 않는다. 이 파일의 다른 두 함수(`readFileInWorker`, `reconcileInWorker`)는 Worker 를 만들지 않고 기본값 Promise 만 돌려준다.
- A11: 스텁 기본값 표(아래 3절 「스텁 값 규칙」)가 정본이다. 문자열 리터럴 유니온은 정의에 처음 적힌 값(Market `'smartstore'`, FileKind `'order'`, Category `'matched'`, OrderStatusClass `'completed'`, `classifyOrphan` 의 `'orphan'`, ConsentState `'granted'`, RowsBucket `'0-99'`, DiffBucket `'0'`, 세션 filter `'matched'`). 날짜 문자열(`IsoDate`) 필드는 `''` 이다(스텁이라 형식을 안 맞춘다).
- A12: 영향 파일 표의 경로는 모두 신규다. 저장소에 코드가 없어 확인할 기존 파일이 없고(Glob 결과: `README.md`, `.planning/`), 경로의 근거는 task 2절과 context/TASK-0a.md 3·4절(`read`)이다. qmd(`codebase`)는 0건이었다.
- A13: 페이지 컨테이너 대안 검토는 해당 없음: 이 task 는 화면을 띄우지 않는다. 라우트 셋(`/`·`/result`·`/pricing`)은 ADR-0001 2절이 정한 것을 그대로 따른다.
- A14: `/result` 의 `noindex`(시그니처 주석)는 이 task 에서 넣지 않는다. 스텁 규칙이 「빈 `<main />`」 이고 `metadata` 는 클라이언트 페이지가 될 `ResultPage` 와 맞물리는 화면 task 의 결정이다. TASK-0b·화면 task 가 이어받는다.
- A15: `components/consent-banner.tsx` 는 `ConsentBanner()` 가 `null` 을 돌려주고 레이아웃에는 아직 꽂지 않는다. `ReconcileSessionProvider` 만 batch 5 에서 레이아웃에 꽂는다(스텁 규칙: children 만 그림).

## 2. 영향 파일

신규 파일뿐이다. 경로 근거는 task 2절 + context/TASK-0a.md 3·4절이다. 모두 `apps/web` 기준 상대 경로이며 `firestore.rules` 만 저장소 루트다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/package.json` | 신규 | 의존성·스크립트. `xlsx` tarball 고정, Node 22 `engines` | read |
| `apps/web/package-lock.json` | 신규 | `npm install` 로 생성, 커밋 대상(V6) | read |
| `apps/web/.gitignore` | 신규 | `out/`·`.next/`·`node_modules/`·`next-env.d.ts`·`*.tsbuildinfo`·리포트 | read |
| `apps/web/tsconfig.json` | 신규 | strict, `@/*` 별칭, `lib` = dom·esnext | read |
| `apps/web/next.config.ts` | 신규 | `output: 'export'`, `env` 로 환경 변수 셋 전달 | read |
| `apps/web/eslint.config.mjs` | 신규 | flat config | read |
| `apps/web/postcss.config.mjs` | 신규 | Tailwind v4 | read |
| `apps/web/vite.config.ts` | 신규 | vitest `passWithNoTests`·`@` 별칭 | read |
| `apps/web/app/layout.tsx` | 신규, batch 5 에서 수정 | 루트 레이아웃(batch 5 가 Provider 를 꽂는다) | read |
| `apps/web/app/globals.css` | 신규 | Tailwind 진입점 한 줄 | read |
| `apps/web/app/page.tsx` | 신규 | `UploadPage` 빈 `<main />` | read |
| `apps/web/app/result/page.tsx` | 신규 | `ResultPage` 빈 `<main />` | read |
| `apps/web/app/pricing/page.tsx` | 신규 | `PricingPage` 빈 `<main />` | read |
| `apps/web/app/sitemap.ts` | 신규 | `[]` (V3: `out/sitemap.xml`) | read |
| `apps/web/app/robots.ts` | 신규 | `{ rules: { userAgent: '*' } }` (V3: `out/robots.txt`) | read |
| `apps/web/public/llms.txt` | 신규 | 서비스 이름 한 줄 (V3: `out/llms.txt`) | read |
| `firestore.rules` | 신규 | 모두 거부 스텁(V6) | read |
| `apps/web/lib/reconcile/types.ts` | 신규 | 공용 타입·`DIFF_CATEGORIES`·`CATEGORY_LABELS`·`REQUIRED_*_FIELDS` | read |
| `apps/web/lib/reconcile/values.ts` | 신규 | `IsoDate` 와 값 파서 스텁 | read |
| `apps/web/lib/reconcile/rules.ts` | 신규 | 규칙표 빈 값과 스텁 함수 | read |
| `apps/web/lib/reconcile/detect.ts` | 신규 | 형식·열 감지 스텁 | read |
| `apps/web/lib/reconcile/classify.ts` | 신규 | 분류 스텁 | read |
| `apps/web/lib/reconcile/read.ts` | 신규 | `readTable`·`decodeCsvBytes` 스텁, `MAX_FILE_BYTES` | read |
| `apps/web/lib/reconcile/intake.ts` | 신규 | 올리기 검사 스텁, `MAX_*_FILES` | read |
| `apps/web/lib/reconcile/reconcile.ts` | 신규 | `reconcile`·`summarize`·`filterRows` 스텁 | read |
| `apps/web/lib/reconcile/csv.ts` | 신규 | `CSV_HEADERS` 와 CSV 스텁 | read |
| `apps/web/lib/reconcile/worker-protocol.ts` | 신규 | 요청·응답 타입(타입만) | read |
| `apps/web/lib/reconcile/reconcile.worker.ts` | 신규 | `self.onmessage` 빈 핸들러 | read |
| `apps/web/lib/reconcile/client.ts` | 신규 | Worker 클라이언트 스텁 3개 | read |
| `apps/web/lib/session/reconcile-session.tsx` | 신규 | Provider(children 만)와 훅 스텁 | read |
| `apps/web/lib/analytics.ts` | 신규 | 버킷·동의·`track` 스텁 | read |
| `apps/web/lib/preregister.ts` | 신규 | 사전 등록 검증·저장 스텁 | read |
| `apps/web/components/consent-banner.tsx` | 신규 | `ConsentBanner` null | read |

**손대지 말 것**: 저장소 루트 `README.md`. QA 소유 `apps/web/vitest.config.ts`·`apps/web/vitest.setup.ts`·`apps/web/playwright.config.ts`, 모든 테스트 파일. 인프라 소유 CI workflow·`ultra.config.json`·`firebase.json`. `apps/web/components/ui/`(shadcn 부품, TASK-3 부터). `.planning/` 의 이 문서 외 파일.

## 3. Commit 로드맵

batch 5개. 오케스트레이터 권고는 2~3개였으나 스킬의 「파일 5개 또는 200줄 초과 시 분할」 에 맞춰 늘렸다. batch 1~3 은 파일 수가 5를 넘는다(8·9·9개). 사유: 파일마다 3~40줄이고 batch 당 합이 200줄 안쪽(lock 파일 제외)이며, 같은 책임(도구 체인 / 앱 껍데기 / 도메인 스텁)을 쪼개면 `tsc`·`build` 가 안 도는 중간 상태가 생긴다. batch 순서는 import 의존 순서(types → values → rules → …)와 같다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 도구 체인(의존성·TS·린트·빌드 설정) | `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/.gitignore`, `apps/web/tsconfig.json`, `apps/web/next.config.ts`, `apps/web/eslint.config.mjs`, `apps/web/postcss.config.mjs`, `apps/web/vite.config.ts` | (a) `cd apps/web && npm ci --prefer-offline` (b) `npx tsc --noEmit` (c) `npx eslint .` (d) `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 이 exit 0 (e) `grep -F "https://cdn.sheetjs.com/xlsx-" apps/web/package.json apps/web/package-lock.json` (f) 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` |
| 2 | 앱 껍데기와 정적 산출물 | `apps/web/app/layout.tsx`, `apps/web/app/globals.css`, `apps/web/app/page.tsx`, `apps/web/app/result/page.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts`, `apps/web/public/llms.txt`, `firestore.rules` | (a) `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` (b) `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` (c) `! grep -rn "data-ux-key" app components` (d) `firestore.rules` 에 `rules_version = '2'` 와 `allow read, write: if false;` 가 있고 `allow` 줄이 그 하나뿐 (e) tsc·eslint 재실행 (f) 래퍼 |
| 3 | reconcile 도메인 스텁 | `apps/web/lib/reconcile/types.ts`, `apps/web/lib/reconcile/values.ts`, `apps/web/lib/reconcile/rules.ts`, `apps/web/lib/reconcile/detect.ts`, `apps/web/lib/reconcile/classify.ts`, `apps/web/lib/reconcile/read.ts`, `apps/web/lib/reconcile/intake.ts`, `apps/web/lib/reconcile/reconcile.ts`, `apps/web/lib/reconcile/csv.ts` | (a) tsc·eslint·build (b) 임시 적합성 검사(커밋 안 함, 아래 「V4 임시 검사」) (c) 상수 값 grep (아래) (d) 래퍼 |
| 4 | 워커 계층 | `apps/web/lib/reconcile/worker-protocol.ts`, `apps/web/lib/reconcile/reconcile.worker.ts`, `apps/web/lib/reconcile/client.ts` | (a) tsc·eslint·build (워커 번들이 정적 빌드를 통과하는지) (b) 임시 적합성 검사 (c) 래퍼 |
| 5 | 세션·분석·사전 등록·동의 배너, 레이아웃 연결 | `apps/web/lib/session/reconcile-session.tsx`, `apps/web/lib/analytics.ts`, `apps/web/lib/preregister.ts`, `apps/web/components/consent-banner.tsx`, `apps/web/app/layout.tsx`(수정: Provider 로 children 감쌈) | (a) 전체 게이트 `npm ci --prefer-offline`, tsc, eslint, vitest, build + `test -f` 넷 (b) 임시 적합성 검사 전체 (c) `! grep -rn "data-ux-key" app components` (d) 래퍼 |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다(스텁이 규칙 로직을 갖지 않는다). 새 테스트 파일은 만들지 않는다.

### 스텁 값 규칙(batch 3~5 공통)

함수 몸통은 `return <기본값>` 한 줄이거나 빈 몸통이다. 매개변수는 시그니처 이름 그대로 두고 쓰지 않는다. 파일 안 보조 상수·함수는 export 하지 않는다(내보내는 이름을 시그니처와 정확히 같게 둔다).

| 파일 | 내보내는 이름 | 스텁 값 |
|---|---|---|
| `types.ts` | `DIFF_CATEGORIES` | `['unsettled','deduction','duplicate','orphan']` |
| | `CATEGORY_LABELS` | matched 일치, pending 정산 대기, out_of_window 대조 기간 밖, unsettled 미정산, deduction 공제액 차이, duplicate 중복 정산, orphan 주문 없는 정산 |
| | `REQUIRED_ORDER_FIELDS` | `['orderNo','itemNo','amount','confirmDate']` |
| | `REQUIRED_SETTLEMENT_FIELDS` | `['orderNo','itemNo','amount','settleDate']` |
| | 타입들 | 6절 원문 그대로. `ResultRow`·`Summary`·`ReconcileResult` 의 `IsoDate` 는 `values.ts` 에서 `import type` |
| `values.ts` | `IsoDate` | `string` 별칭 |
| | `parseAmount`·`daysInclusive` | `0` |
| | `parseDate` | `null` |
| | `addDays`·`normalizeKeyPart` | `''` |
| `rules.ts` | `FORMAT_SIGNATURES`·`COMPLETED_STATUSES`·`REQUESTED_STATUSES` | `[]` |
| | `COLUMN_ALIASES` | 두 마켓 모두 `order` 필드 6개·`settlement` 필드 5개가 각각 `[]` |
| | `MARKET_RULES` | 두 마켓 모두 `{ firstPaymentDate: () => '', remainderDate: () => null, remainderMaxRatio: null }` |
| | `normalizeHeader` | `''` |
| | `classifyStatus` | `'completed'` |
| `detect.ts` | `findHeaderRow` | `0` |
| | `detectFormat` | `null` |
| | `defaultOrderMapping` | 6개 필드 전부 `null` |
| | `defaultSettlementMapping` | 5개 필드 전부 `null` |
| `classify.ts` | `classifyOrder` | `{ category: 'matched', remaining: null }` |
| | `classifyOrphan` | `'orphan'` |
| `read.ts` | `MAX_FILE_BYTES` | `20 * 1024 * 1024` |
| | `readTable` | `{ ok: true, table: { fileName: '', headers: [], headerRowNumber: 0, rows: [] } }` |
| | `decodeCsvBytes` | `''` |
| `intake.ts` | `MAX_ORDER_FILES`·`MAX_SETTLEMENT_FILES` | `1`·`5` (리터럴 타입 `1`·`5`가 되도록 `const` 로 선언) |
| | `hasAcceptedExtension` | `false` |
| | `checkKindLimit`·`startHint`·`checkStartScope` | `null` |
| `reconcile.ts` | `reconcile` | `{ resultId: '', market: 'smartstore', windowStart: '', windowEnd: '', rows: [], summary: <빈 Summary> }` |
| | `summarize` | `<빈 Summary>`: `counts`·`amounts` 의 7개 분류 전부 `0`, `diffCount: 0`, `total: 0` |
| | `filterRows` | `[]` |
| `csv.ts` | `CSV_HEADERS` | `['분류','묶음 키','기대 금액','정산 금액 합','차액','주문 행 번호','정산 행 번호']` |
| | `resultToCsv`·`csvFileName` | `''` |
| | `downloadResultCsv` | 빈 몸통 |
| `worker-protocol.ts` | 타입만 | 6절 원문 그대로 |
| `reconcile.worker.ts` | (내보내기 없음) | A9 |
| `client.ts` | `getReconcileWorker` | A10 |
| | `readFileInWorker` | `Promise.resolve({ type: 'read_done', fileId: '', outcome: { ok: true, table: <빈 SheetTable> }, detected: null })` |
| | `reconcileInWorker` | `Promise.resolve(<빈 ReconcileResult>)` |
| `reconcile-session.tsx` | `ReconcileSessionProvider` | `'use client'`, `<>{props.children}</>` |
| | `useReconcileSession` | `{ files: [], result: null, filter: 'matched', addFiles: async () => {}, removeFile: () => {}, pickFormat: () => {}, setMapping: () => {}, start: async () => null, setFilter: () => {}, reset: () => {} }` |
| `analytics.ts` | `rowsBucket`·`diffBucket` | `'0-99'`·`'0'` |
| | `CONSENT_STORAGE_KEY` | `'msc-consent'` (리터럴 타입) |
| | `getConsent` | `'granted'` |
| | `setConsent`·`track` | 빈 몸통 |
| `preregister.ts` | `EMAIL_PATTERN` | `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| | `validatePreregistration` | `{}` |
| | `PREREGISTER_COLLECTION`·`PREREGISTER_TIMEOUT_MS` | `'preregistrations'`·`10000` (리터럴 타입) |
| | `submitPreregistration` | `Promise.resolve({ ok: true })` |
| `consent-banner.tsx` | `ConsentBanner` | `null`. 수락/거절 속성(`data-sdlc-consent`)은 구현 task 가 단다 |

공통: 타입 import 는 전부 `import type`. 서로 `lib/reconcile/` 안은 상대 경로(`./types`), 다른 폴더는 `@/lib/...`. 순환 import 는 없다(types ← values ← rules ← detect/classify ← read ← intake ← reconcile ← csv ← worker-protocol ← client, 타입 import 라 런타임 순환도 없다).

### batch 1 구현 메모

1. `mkdir apps/web` 후 `cd apps/web`. `package.json` 은 손으로 최소(`name`, `private`, `engines.node: ">=22"`, `scripts`)만 만든 뒤 `npm install` 로 채운다. `scripts` 는 `dev: next dev`, `build: next build`, `lint: eslint .`, `typecheck: tsc --noEmit`, `test: vitest run` 만 둔다(`start`·`serve` 는 인프라 task 가 정한다).
2. 런타임: `npm install next@latest react@latest react-dom@latest firebase@latest https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`(A4 의 새 판 확인 후). 개발: `npm install -D typescript @types/node @types/react @types/react-dom tailwindcss @tailwindcss/postcss eslint eslint-config-next vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @playwright/test firebase-tools serve`. `eslint` 와 `eslint-config-next` 의 peer 범위가 맞지 않으면 `eslint-config-next` 의 `peerDependencies` 가 허용하는 eslint 주 버전으로 낮춘다. `--legacy-peer-deps` 로 덮지 않는다.
3. `@playwright/test` 는 브라우저를 내려받지 않는다(설치 후 `npx playwright install` 은 QA 몫).
4. `next.config.ts`: `output: 'export'`, `env: { GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '', PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? '', SDLC_SITE_URL: process.env.SDLC_SITE_URL ?? '' }`. 값이 빈 문자열이면 「없음」으로 읽는 것은 소비 task 의 약속이다(`undefined` 를 넘기면 `env` 정의 단계에서 문제가 될 수 있어 빈 문자열로 둔다). `images`·`trailingSlash` 는 건드리지 않는다.
5. `tsconfig.json`: Next 기본형(`target ES2022`, `lib ["dom","dom.iterable","esnext"]`, `strict`, `noEmit`, `module esnext`, `moduleResolution bundler`, `isolatedModules`, `jsx react-jsx`, `incremental`, `plugins [{name:'next'}]`, `paths {"@/*": ["./*"]}`), `include ["next-env.d.ts","**/*.ts","**/*.tsx",".next/types/**/*.ts"]`, `exclude ["node_modules","out"]`. 첫 `next build` 가 `tsconfig.json` 을 고쳐 쓰면(Next 16 은 `include` 에 `.next/dev/types/**/*.ts` 를 더한다) 고쳐진 결과를 커밋한다. 빌드 뒤 `git diff` 에 tsconfig 가 나오면 batch 2 에서 같이 커밋한다.
6. `vite.config.ts`: `import { defineConfig } from 'vitest/config'`, `import { fileURLToPath } from 'node:url'`. `export default defineConfig({ resolve: { alias: { '@': fileURLToPath(new URL('./', import.meta.url)) } }, test: { passWithNoTests: true } })`. 파일 맨 위 한 줄 한국어 주석으로 「QA 가 `vitest.config.ts` 를 만들면 이 파일은 읽히지 않는다」 를 적는다.
7. `.gitignore`: `node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `*.tsbuildinfo`, `coverage/`, `playwright-report/`, `test-results/`, `*-report.json`, `.env*.local`. `package-lock.json` 은 무시하지 않는다.
8. 첫 `npm install` 뒤 곧바로 `rm -rf node_modules && npm ci --prefer-offline` 로 lock 이 깨끗이 재현되는지 본다.

### batch 2 구현 메모

1. `layout.tsx`: `import type { Metadata } from 'next'`, `import type { JSX, ReactNode } from 'react'`, `import './globals.css'`. `export const metadata: Metadata = { title: '정산 맞춤표' }`. `export default function RootLayout(props: { children: ReactNode }): JSX.Element` 가 `<html lang="ko"><body>{props.children}</body></html>` 를 돌려준다. 이 batch 에서는 Provider 를 꽂지 않는다.
2. 페이지 셋: 각 파일에 `export default function UploadPage(): JSX.Element { return <main /> }` 꼴. `'use client'` 와 `data-ux-key` 를 쓰지 않는다. 주석에도 `data-ux-key` 문자열을 쓰지 않는다(V5).
3. `sitemap.ts`: `import type { MetadataRoute } from 'next'`, `export default function sitemap(): MetadataRoute.Sitemap { return [] }`. `robots.ts`: `MetadataRoute.Robots`, `{ rules: { userAgent: '*' } }`. `output: 'export'` 에서 빌드가 「`export const dynamic = "force-static"` 를 설정하라」 는 오류로 멈추면 두 파일에 `export const dynamic = 'force-static'` 한 줄을 더하고 Notes 에 적는다(설정 export 라 시그니처 이름 추가가 아니다).
4. `public/llms.txt`: `정산 맞춤표` 한 줄과 줄바꿈.
5. `firestore.rules`(저장소 루트): context 1절 원문을 여러 줄로 편다. `rules_version = '2';` `service cloud.firestore {` `match /databases/{database}/documents {` `match /{document=**} {` `allow read, write: if false;` 닫는 괄호 셋. `match /preregistrations/{id}` 허용 규칙은 구현 task 가 연다.
6. 빌드가 `tsconfig.json`·`next-env.d.ts` 를 만들거나 고치면 `next-env.d.ts` 는 무시되고 tsconfig 변경분은 이 batch 에 포함한다.

### V4 임시 검사(커밋하지 않는다)

batch 3·4·5 끝에 워커가 `apps/web/__sigcheck__.ts` 와 `apps/web/__sigcheck__.test.ts` 를 임시로 만들고, 검사 뒤 지운다(`git status` 에 남지 않아야 한다).
- `__sigcheck__.ts`: 6절의 내보내는 이름을 하나도 빠뜨리지 않고 `import` 하고, 타입은 `const _x: <6절 타입> = <대응 값>` 또는 함수 시그니처 대입(`const _f: (fileName: string, bytes: ArrayBuffer) => ReadOutcome = readTable`)으로 맞춘다. `npx tsc --noEmit` 이 오류 0 이어야 한다. 리터럴 타입 상수는 `const _a: 1 = MAX_ORDER_FILES` 꼴로 맞춘다.
- `__sigcheck__.test.ts`: vitest 로 상수 값(`MAX_FILE_BYTES === 20*1024*1024`, `CSV_HEADERS`, `CATEGORY_LABELS` 일곱 값, `EMAIL_PATTERN.source`, `PREREGISTER_TIMEOUT_MS === 10000` 등)과 스텁 기본값(위 표)을 단언한다. `.tsx` 파일(`reconcile-session.tsx`, `consent-banner.tsx`)과 `client.ts`·`reconcile.worker.ts` 는 jsdom/Worker 환경이 필요해 타입 검사만 하고 런타임 단언에서 뺀다.
- 상수 값 grep(영구 보조): `grep -n "20 \* 1024 \* 1024" lib/reconcile/read.ts`, `grep -n "'msc-consent'" lib/analytics.ts`, `grep -n "'preregistrations'" lib/preregister.ts`, `grep -n "10000" lib/preregister.ts`.
- 6절 검증 칸 `revert-to-red` 는 임시 검사에서 이름 하나를 일부러 빼 tsc 가 실패하는지 한 번 본 기록으로 적는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | `cd apps/web && npm ci --prefer-offline && npx tsc --noEmit` 이 exit 0. batch 1~5 마다 같은 명령으로 중간 확인하고, 마지막 값을 batch 5 에서 6절에 적는다. lock 이 레지스트리가 아니라 `xlsx` tarball 을 가리켜도 `npm ci` 가 통과해야 한다 | [static] `cd apps/web && npm ci && npx tsc --noEmit` 이 오류 0 으로 끝난다. |
| V2 | 5 | static | `cd apps/web && npx eslint .` 이 exit 0, 경고 포함 0건(`--max-warnings 0` 로도 돌려 본다). 매개변수 미사용(`args: 'none'`)과 `ReconcileSessionProvider` 등 컴포넌트 이름 규칙에 걸리지 않아야 한다 | [static] `cd apps/web && npx eslint .` 이 위반 0 으로 끝난다. |
| V3 | 2 | static | `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 가 exit 0 이고 `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` | [static] `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` 가 참이다(CIC-0001 의 산출물 확인이 진입 웨이브부터 green 이도록 `sitemap.ts`·`robots.ts`·`llms.txt` 도 스텁으로 둔다). |
| V3 | 5 | static | batch 5 에서 Provider 를 레이아웃에 꽂은 뒤 같은 빌드와 `test -f` 넷을 다시 돌린다. 클라이언트 경계(`'use client'` Provider)와 워커 번들이 정적 prerender 에서 터지지 않는지 본다 | [static] `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` 가 참이다(CIC-0001 의 산출물 확인이 진입 웨이브부터 green 이도록 `sitemap.ts`·`robots.ts`·`llms.txt` 도 스텁으로 둔다). |
| V4 | 3 | static | `types.ts`·`values.ts`·`rules.ts`·`detect.ts`·`classify.ts`·`read.ts`·`intake.ts`·`reconcile.ts`·`csv.ts` 의 내보내는 이름과 타입을 임시 적합성 검사(`tsc --noEmit`, 3절 「V4 임시 검사」)로 맞추고, 상수 값은 grep 과 임시 vitest 로 단언한다. 함수 몸통은 3절 스텁 값 표 이외의 로직이 없는지 diff 로 본다 | context/TASK-0a.md 「6절 시그니처」 의 내보내는 이름이 모두 그 경로에 그 이름과 타입으로 있다. 함수 몸통은 타입 기본값(빈 배열·빈 문자열·0·null·false·빈 객체, 판별 유니온은 첫 갈래)만 돌려주고 규칙 로직이 없다. 상수(`MAX_FILE_BYTES`·`MAX_ORDER_FILES`·`MAX_SETTLEMENT_FILES`·`CONSENT_STORAGE_KEY`·`PREREGISTER_COLLECTION`·`PREREGISTER_TIMEOUT_MS`·`DIFF_CATEGORIES`·`CATEGORY_LABELS`·`REQUIRED_*_FIELDS`·`CSV_HEADERS`·`EMAIL_PATTERN`)는 ADR 주석 값 그대로다. |
| V4 | 4 | static | `worker-protocol.ts`·`reconcile.worker.ts`·`client.ts` 의 이름·타입을 같은 임시 적합성 검사에 더한다. `getReconcileWorker` 가 모듈 최상위가 아니라 함수 안에서 `Worker` 를 만드는지 읽어 확인하고 빌드가 통과하는지 본다 | context/TASK-0a.md 「6절 시그니처」 의 내보내는 이름이 모두 그 경로에 그 이름과 타입으로 있다. 함수 몸통은 타입 기본값(빈 배열·빈 문자열·0·null·false·빈 객체, 판별 유니온은 첫 갈래)만 돌려주고 규칙 로직이 없다. 상수(`MAX_FILE_BYTES`·`MAX_ORDER_FILES`·`MAX_SETTLEMENT_FILES`·`CONSENT_STORAGE_KEY`·`PREREGISTER_COLLECTION`·`PREREGISTER_TIMEOUT_MS`·`DIFF_CATEGORIES`·`CATEGORY_LABELS`·`REQUIRED_*_FIELDS`·`CSV_HEADERS`·`EMAIL_PATTERN`)는 ADR 주석 값 그대로다. |
| V4 | 5 | static | `reconcile-session.tsx`·`analytics.ts`·`preregister.ts`·`consent-banner.tsx`·`layout.tsx`·`page.tsx` 셋·`sitemap.ts`·`robots.ts` 를 포함해 6절 전체 이름을 임시 적합성 검사로 맞춘다. 상수 grep 넷을 다시 돌린다. 임시 파일이 `git status` 에 남지 않았는지 확인한다 | context/TASK-0a.md 「6절 시그니처」 의 내보내는 이름이 모두 그 경로에 그 이름과 타입으로 있다. 함수 몸통은 타입 기본값(빈 배열·빈 문자열·0·null·false·빈 객체, 판별 유니온은 첫 갈래)만 돌려주고 규칙 로직이 없다. 상수(`MAX_FILE_BYTES`·`MAX_ORDER_FILES`·`MAX_SETTLEMENT_FILES`·`CONSENT_STORAGE_KEY`·`PREREGISTER_COLLECTION`·`PREREGISTER_TIMEOUT_MS`·`DIFF_CATEGORIES`·`CATEGORY_LABELS`·`REQUIRED_*_FIELDS`·`CSV_HEADERS`·`EMAIL_PATTERN`)는 ADR 주석 값 그대로다. |
| V5 | 2 | static | `cd apps/web && ! grep -rn "data-ux-key" app components` 가 0건(grep exit 1). 페이지 셋 파일이 `<main />` 만 그리는지 읽는다 | 페이지 넷(`/`·`/result`·`/pricing`·레이아웃)은 빈 `<main>` 만 그리고 `data-ux-key` 요소를 하나도 두지 않는다(`grep -r "data-ux-key" apps/web/app apps/web/components` 0건). 인수 테스트가 스텁 대상에서 assertion 으로 실패하게 하려는 것이다. |
| V5 | 5 | static | `layout.tsx` 에 Provider 를 꽂고 `consent-banner.tsx` 를 만든 뒤 같은 grep 을 저장소 루트에서 `grep -r "data-ux-key" apps/web/app apps/web/components` 로 다시 돌려 0건 | 페이지 넷(`/`·`/result`·`/pricing`·레이아웃)은 빈 `<main>` 만 그리고 `data-ux-key` 요소를 하나도 두지 않는다(`grep -r "data-ux-key" apps/web/app apps/web/components` 0건). 인수 테스트가 스텁 대상에서 assertion 으로 실패하게 하려는 것이다. |
| V6 | 1 | static | `grep -F '"xlsx": "https://cdn.sheetjs.com/xlsx-' apps/web/package.json` 과 `grep -F "https://cdn.sheetjs.com/xlsx-" apps/web/package-lock.json` 이 각각 1건 이상. `git ls-files apps/web/package-lock.json` 이 커밋 뒤 경로를 출력하고 `.gitignore` 에 `package-lock.json` 이 없다. `npm ls xlsx` 가 tarball 판을 보인다 | `firestore.rules` 가 `rules_version = '2'` 이고 모든 경로의 read·write 를 거부한다. `apps/web/package-lock.json` 이 커밋돼 있고 `xlsx` 가 cdn.sheetjs.com tarball 주소로 고정돼 있다. |
| V6 | 2 | static | `grep -n "rules_version = '2'" firestore.rules` 1건, `grep -n "allow " firestore.rules` 가 `allow read, write: if false;` 한 줄뿐, `match` 가 `/databases/{database}/documents` 와 `/{document=**}` 둘뿐. 규칙 에뮬레이터 실행은 TASK-0c·0d 몫이라 이 task 에서 돌리지 않는다 | `firestore.rules` 가 `rules_version = '2'` 이고 모든 경로의 read·write 를 거부한다. `apps/web/package-lock.json` 이 커밋돼 있고 `xlsx` 가 cdn.sheetjs.com tarball 주소로 고정돼 있다. |

모든 V 가 기계로 받을 수 있어 `device`·`out-of-scope` 는 없다. V4 의 「타입 기본값만, 규칙 로직 없음」은 diff 읽기가 한 축이지만, 구현 task 이전 스텁이라 영구 테스트(`unit`)를 만들지 않는 것이 task 2절 「테스트 파일은 QA 몫」 을 따른 결과다. 이 몫은 TASK-0b 인수 테스트가 스텁에 대해 assertion 으로 실패하는 것으로 이어받는다.

## 5. 리스크·트레이드오프

- 리스크 1: 테스트 0개 상태의 vitest exit 1. 대응: `vite.config.ts` 의 `passWithNoTests: true`(A6). 다른 안을 검토했다. (a) `package.json` 의 `test` 스크립트에 `--passWithNoTests` 를 붙이는 안은 게이트가 `npx vitest run ...` 을 직접 불러 우회되므로 부족하다. (b) 더미 테스트 파일은 task 가 「테스트 파일은 QA 몫」 이라 배제했고 더미 하나가 이후 실제 테스트가 생긴 뒤에도 남는 흔적이 된다. (c) 게이트 명령에 `--passWithNoTests` 를 더하는 안은 TASK-0c 소유 설정을 바꿔야 해서 이 task 안에서 끝나지 않는다. 한계: QA 가 `vitest.config.ts` 를 만들면 이 파일은 읽히지 않으므로 그때 `@` 별칭도 QA 설정이 정해야 한다. TASK-0b·0d 가 `@/lib/...` 를 import 하면 `vitest.config.ts` 에 같은 별칭(또는 `vite-tsconfig-paths`)이 있어야 한다. 이 문서의 Notes 에 남겨 둔다.
- 리스크 2: 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` 는 `ultra.config.json` 을 cwd, worktree 루트, 메인 체크아웃 루트에서 찾고 없으면 exit 2(설정 문제)로 끝난다. 이 worktree 에는 그 파일이 없다(TASK-0c 소유). 대응: 설정이 있으면 래퍼 결과 줄(`GATE_VERIFY_RESULT=green`)을 6절에 옮긴다. 없으면 래퍼 exit 2 출력과 batch 별 직접 명령(위 3절 검증 칸 (a)~(e)) 결과를 같이 6절에 적고, 설정 누락을 blocker 로 보고한다. 설정에 `test_report` 키가 있으면 이 task 는 테스트가 0개라 래퍼가 `tests_run=0` 으로 red 를 낼 수 있다. 그것도 설정 쪽 문제라 이 task 에서 테스트를 만들어 덮지 않는다.
- 리스크 3: `cdn.sheetjs.com` tarball 은 레지스트리 밖 의존성이라 CI·샌드박스가 그 호스트에 못 닿으면 `npm ci` 가 실패한다. `--prefer-offline` 은 npm 캐시에 이미 있을 때만 도움이 된다. 대응: lock 에 `integrity` 가 들어가는지 확인한다. 새 판으로 올릴 때는 주소·lock 을 같이 바꾼다. 닿지 못하는 환경은 TASK-0c 가 CI 에서 확인한다.
- 리스크 4: React 19 타입에 전역 `JSX` 네임스페이스가 없어 시그니처의 `JSX.Element` 를 그대로 쓰면 tsc 가 `Cannot find namespace 'JSX'` 로 실패한다. 대응: `import type { JSX } from 'react'`(위 「지금 판정할 것」 2). 타입 동일성은 임시 적합성 검사에서 `() => JSX.Element` 대입으로 확인한다.
- 리스크 5: `output: 'export'` 에서 `sitemap.ts`·`robots.ts` 가 정적으로 판정되지 않으면 빌드가 멈춘다. 대응: batch 2 구현 메모 3. `next build` 가 처음 실패하면 메시지를 6절에 옮기고 `dynamic = 'force-static'` 을 더한다.
- 리스크 6: Next 15/16 차이(eslint-config-next 의 flat config 노출 방식, Turbopack 기본 빌드, `next build` 가 `tsconfig.json` 을 고쳐 씀, `next lint` 제거). 대응: A8 에 두 형태를 적었다. 워커는 설치된 주 버전의 `node_modules/eslint-config-next` 가 내보내는 파일을 `ls` 로 확인한 뒤 맞는 쪽을 쓴다. 이 환경에서 `npm view` 가 막혀 있어 실제 설치 판을 이 문서를 쓰는 동안 확인하지 못했다.
- 리스크 7: 정적 내보내기와 Worker. `client.ts` 가 `reconcile-session.tsx`(batch 5)와 얽힌 뒤에도 prerender 서버 쪽 모듈 평가에서 `Worker` 를 부르지 않아야 한다. 대응: A10(함수 안 지연 생성) + batch 4·5 의 `npm run build` 가 증명한다. Turbopack 이 `new Worker(new URL(...))` 를 처음 보는 빈 핸들러 파일을 번들에 넣는지는 빌드 로그로 본다.
- 리스크 8: 스텁의 첫 갈래 값이 실제 초기값과 어긋난다(`filter: 'matched'`, `getConsent: 'granted'`). 소비 코드가 아직 없어 영향이 없고 스텁 규칙과 V5 의도에 맞다. 구현 task 가 바꿀 때 TASK-0b 테스트가 그 값을 단언하면 스텁이 red 를 유지한다는 점이 이 선택의 목적이다.
- 리스크 9: V4 의 영구 방어선이 없다. 임시 적합성 검사는 커밋하지 않으므로 이후 task 가 시그니처를 어기면 이 task 의 게이트가 잡지 못한다. 대응: TASK-0b 인수 테스트가 같은 이름을 import 하고, 시그니처를 바꿔야 하면 멈추고 상류 결함으로 남긴다는 task Notes 의 규칙이 있다.
- 리스크 10: `@typescript-eslint/no-unused-vars` 를 `args: 'none'` 으로 낮춘 설정이 이후 task 의 진짜 미사용 매개변수도 놓친다. 대응: 변수·import 검사는 켜 둔 채이고 매개변수 검사는 TypeScript `noUnusedParameters` 도 안 켜서 팀 기준과 맞다. 필요하면 이후 task 가 `args: 'after-used'` 로 올린다.
- 리스크 11: batch 1~3 의 파일 수(8·9·9)가 5개 기준을 넘는다(3절 사유). 대응: 줄 수는 batch 당 약 200줄 안쪽이고 각 batch 가 같은 검증 묶음을 쓴다. 리뷰어가 부담스러우면 batch 3 을 `types.ts`·`values.ts`·`rules.ts`·`detect.ts`·`classify.ts` 와 `read.ts`·`intake.ts`·`reconcile.ts`·`csv.ts` 두 batch 로 나누는 것이 가장 자연스러운 선이다.
- 공용 심볼 fan-in: 모든 파일이 신규이고 caller 가 없다. graphify skip 사유: 빈 저장소(신규 파일뿐), `.planning/graphify-out/graph.json` 없음, graphify MCP 가 이 세션에서 연결 실패(CONNECTION_CLOSED).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V6 (batch 1 몫) 충족 · static `grep -F "https://cdn.sheetjs.com/xlsx-"` 가 package.json 1건·package-lock.json 2건(의존성 주소 + resolved, integrity 있음). 확정 버전: next 16.4.5, react/react-dom ^19.3.1, typescript 6.0.3, eslint 9.39.5, eslint-config-next ^16.4.5, vitest 5.1.0, tailwindcss/@tailwindcss/postcss 4.3.4, xlsx 0.20.3(tarball), firebase 13.2.0. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/market-settlement-check` 의 npm ci·tsc·eslint·vitest(passWithNoTests) 4개 gate ok | skip: 빈 저장소의 신규 파일뿐(caller 0), graphify MCP 연결 실패 | 해당 없음(판정 로직 없는 설정 파일 batch) | 없음 (이 batch 가 쓴 테스트 없음. 결함 종류 다섯 해당 없음) |
| 2 | V3(batch 2 몫) 충족 · static 래퍼의 `npm run build` gate ok, `apps/web/out` 에 index.html·sitemap.xml·robots.txt·llms.txt 확인. V5(batch 2 몫) 충족 · static `data-ux-key` grep 0건. V6(batch 2 몫) 충족 · static `firestore.rules` 의 `rules_version = '2'` 1건, `allow` 줄은 `allow read, write: if false;` 하나뿐, `match` 는 `/databases/{database}/documents` 와 `/{document=**}` 둘뿐. 래퍼 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=8f6f983 tree=95fae3f54d930727f76d68907d97481850e4397d tests=unset`. 첫 빌드가 `robots.txt` 에서 force-static 요구로 실패해 sitemap.ts·robots.ts 에 `export const dynamic = 'force-static'` 을 더했다 | skip: 신규 파일뿐(caller 0), graphify MCP 연결 실패 | 해당 없음(판정 로직 없는 정적 껍데기 batch) | 없음 (이 batch 가 쓴 테스트 없음. 결함 종류 다섯 해당 없음) |
| 3 | V4(batch 3 몫) 충족 · static 임시 적합성 검사 `apps/web/__sigcheck__.ts`(6절 이름·타입 대입, 리터럴 상수는 `const _: 1 = MAX_ORDER_FILES` 꼴)가 래퍼 tsc gate ok, 임시 `__sigcheck__.test.ts` 가 `--only apps/web/__sigcheck__.test.ts` 로 green(상수 값·스텁 기본값 단언). 상수 값 grep 넷(read.ts·analytics.ts·preregister.ts 2건) 각 1건 확인. 임시 파일은 `git rm -f` 로 지웠고 `git status` 에 남지 않음. 래퍼 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=69a02bb tree=4300dde8f7f8ef1e875a60f92f8fb19f192a8ce6 tests=unset`(임시 파일 삭제 뒤 최종) | skip: 신규 파일뿐(caller 0), graphify MCP 연결 실패(CONNECTION_CLOSED) | 임시 검사에서 `MAX_ORDER_FILES = 1` 을 `2` 로 바꿔 래퍼를 돌렸더니 tsc(`__sigcheck__.ts(94,14): Type '2' is not assignable to type '1'`)·임시 vitest·build 가 red(`GATE_VERIFY_RESULT=red`). 되돌리면 green | 테스트: 미작성 — 스텁이 규칙 로직을 갖지 않아 결함 종류 다섯에 해당하는 판정이 없고 영구 테스트는 QA 몫(TASK-0b)<br>테스트 이름: 커밋되는 테스트 없음<br>케이스 판단: 커밋되는 케이스 없음 (임시 적합성 검사 2개 케이스는 커밋하지 않고 삭제)<br>주석 문체: 직역·의인화·자리 0건 (이 batch 가 추가한 주석 없음) |
| 4 | V4(batch 4 몫) 충족 · static 같은 임시 적합성 검사가 `worker-protocol.ts`·`reconcile.worker.ts`·`client.ts` 의 이름·타입을 포함해 tsc gate ok. `getReconcileWorker` 는 함수 안 `worker === null` 분기에서 첫 호출 때 `new Worker(new URL('./reconcile.worker.ts', import.meta.url))` 로 만들어 캐시(모듈 최상위 생성 없음). 워커 번들 포함 `npm run build` gate ok(Turbopack 정적 내보내기 통과). 래퍼 마지막 줄은 batch 3 행과 같은 회차 `GATE_VERIFY_RESULT=green checks=5 sha=69a02bb tree=4300dde8f7f8ef1e875a60f92f8fb19f192a8ce6 tests=unset` | skip: 신규 파일뿐(caller 0), graphify MCP 연결 실패(CONNECTION_CLOSED) | batch 3 행과 같은 임시 검사의 red 확인으로 갈음(이름·타입 어긋남을 tsc 가 잡음) | 테스트: 미작성 — 스텁에 판정 로직 없음<br>테스트 이름: 커밋되는 테스트 없음<br>케이스 판단: 커밋되는 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 5 | V1 충족 · static 래퍼 npm ci·tsc gate ok. V2 충족 · static 래퍼 eslint gate ok(경고 포함 위반 0, 래퍼가 실패 처리). V3(batch 5 몫) 충족 · static 래퍼 `npm run build` gate ok(`'use client'` Provider 를 layout 에 꽂은 뒤 정적 prerender 통과), 래퍼 vitest gate ok. V4(batch 5 몫) 충족 · static `reconcile-session.tsx`·`analytics.ts`·`preregister.ts`·`consent-banner.tsx`·`layout.tsx`·페이지 셋·`sitemap.ts`·`robots.ts` 를 포함한 6절 전체 이름을 임시 적합성 검사로 맞춤. V5(batch 5 몫) 충족 · static `data-ux-key` 검색이 `apps/web/app`·`apps/web/components` 에서 0건(Grep 도구로 확인). 래퍼 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=69a02bb tree=4300dde8f7f8ef1e875a60f92f8fb19f192a8ce6 tests=unset` | skip: 신규 파일뿐, 수정한 `layout.tsx` 의 `RootLayout` 은 시그니처 변경 없이 Provider 로 children 만 감쌈(caller 0), graphify MCP 연결 실패(CONNECTION_CLOSED) | batch 3 행과 같은 임시 검사의 red 확인으로 갈음 | 테스트: 미작성 — 스텁에 판정 로직 없음, 화면 동작 판정 없음(Provider 는 children 만 그림)<br>테스트 이름: 커밋되는 테스트 없음<br>케이스 판단: 커밋되는 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(화면 task 에서 쓴다. 이 task 는 화면이 없다).
- QA 에 넘기는 말(TASK-0b·0d): `vitest.config.ts` 를 만들 때 (1) `@` 별칭 (2) 테스트 0개 허용 필요 여부 (3) 이 task 의 `vite.config.ts` 가 읽히지 않게 된다는 점을 확인한다. 그 시점에 `vite.config.ts` 를 지울지는 QA/엔지니어가 정한다(이 task 는 지우지 않는다).
- 이 task 가 정하지 않고 이후로 넘기는 것: `/result` 의 `noindex`(A14), 폰트·DESIGN.md 토큰, `ConsentBanner` 의 레이아웃 배치, `firestore.rules` 의 `match /preregistrations/{id}` 허용 조건, `next.config.ts` 의 `trailingSlash`/`images`, 정적 서버(`serve`) 실행 스크립트, `ultra.config.json`.
- 작성 중 확인하지 못한 것: `npm view`·`cdn.sheetjs.com` 의 새 판(Bash 거부). 워커가 A1·A4·A8 을 설치 시점에 확정하고 확정한 버전을 6절 batch 1 행에 적는다.
