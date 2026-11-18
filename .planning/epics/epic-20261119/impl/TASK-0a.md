<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0a.md
  - .planning/epics/epic-20261119/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 공개 시그니처 스텁(ADR-0003 6절)

## 판정 요약

- 만드는 것: ADR-0003 6절 시그니처 스텁. 새 파일 여섯(`lib/use-consent.ts`, `lib/bottom-fixed.ts`, `lib/sample-result.ts`, `components/action-bar.tsx`, `components/site-header.tsx`, `components/sample-result.tsx`)과 `lib/analytics.ts` 의 `subscribeConsent` 내보내기 하나, `app/globals.css` 의 `--container-frame: 60rem` 한 줄. 파일 8개, batch 2개. 스텁은 어떤 화면에도 연결하지 않는다. 새 테스트는 0건이다(시험 자리가 QA 소유).
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 아래는 사람 승인 없이 가장 관습적인 쪽으로 정해 둔 가정이다(근거는 1절).
  - (1) 시그니처의 `JSX.Element`·`React.ReactNode`·`React.RefObject` 는 `import type { JSX, ReactNode, RefObject } from 'react'` 로 가져온 같은 타입으로 적는다. 이 저장소는 React 19 타입이라 전역 `JSX` 가 없다. 이미 `consent-banner.tsx`·`site-footer.tsx` 가 같은 방식이다.
  - (2) 안 쓰는 인자는 이름을 그대로 둔다. `eslint.config.mjs` 가 `args: 'none'` 이라 걸리지 않는다. 설정·`_` 접두사·`eslint-disable` 을 쓰지 않는다.
  - (3) `'use client'` 는 `action-bar.tsx` 에만 단다(본체가 훅을 부른다). 나머지 다섯은 달지 않는다.
  - (4) `--container-frame` 값은 task 2절 글자 그대로 `60rem` 이다. 청사진의 `960px` 과 루트 글자 16px 에서 같은 값이다.
- 남은 위험: (a) V4 는 `git diff --name-only origin/epic/epic-20261119...HEAD` 를 글자 그대로 요구하는데 이 문서(`.planning/epics/epic-20261119/impl/TASK-0a.md`)가 같은 브랜치에 커밋되면 그 한 줄이 더 나온다. 코드 경로만 본다고 읽는다(5절). (b) tsc·eslint 는 이 문서를 쓰는 동안 돌려 보지 못했다(worktree 에 `node_modules` 가 없다). (1)·(2) 의 근거는 기존 파일과 설정을 읽은 것까지다. (c) 이후 task 가 `use-consent` 를 화면에 연결하면 인수 시험 하네스의 `@/lib/analytics` 대역 팩토리에 `subscribeConsent` 가 있어야 한다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 스텁 값은 task 2절 「스텁 값」 그대로다. 함수 몸통은 한 줄 반환이거나 빈 몸통이고 상수는 ADR 값이다. 파일 안 보조 상수·함수를 내보내지 않는다(내보내는 이름을 시그니처와 정확히 같게 둔다).
- A2(결정 1, `JSX`): `apps/web/package.json` 의 `react ^19.3.1`·`@types/react ^19.3.0` 이다. @types/react 19 는 전역 `JSX` 이름공간을 내보내지 않으므로 `JSX.Element` 를 그대로 쓰면 `Cannot find namespace 'JSX'` 로 tsc 가 실패한다. `tsconfig.json` 은 `jsx: react-jsx`, `strict: true` 이고 `jsxImportSource` 로 전역 이름공간을 되살리는 설정이 없다. 기존 `apps/web/components/consent-banner.tsx:3` 과 `components/site-footer.tsx:1` 이 `import type { JSX } from 'react'` 로 적어 이미 통과하는 꼴이고, 앞 에픽 TASK-0a 구현 문서도 같은 결정이었다. 그래서 `import type { JSX, ReactNode } from 'react'`, `import type { RefObject } from 'react'` 로 적는다. 이름·구조·반환 타입은 ADR 과 같고 참조 방식만 다르다. `React.` 접두사(전역 UMD)는 쓰지 않는다.
- A3(결정 2, eslint): `apps/web/eslint.config.mjs` 는 `eslint-config-next/core-web-vitals`·`/typescript` 위에 `'@typescript-eslint/no-unused-vars': ['error', { args: 'none' }]` 을 얹는다. 그래서 `listener`·`ref`·`active`·`state`·`props`(`SiteHeader` 의 `props.action`) 같은 안 쓰는 매개변수는 규칙에 걸리지 않는다. 시그니처 이름을 그대로 둔다. 빈 함수 몸통도 이 설정에서 규칙이 없다(같은 설정에서 `consent-banner.tsx:11` 의 `() => {}` 가 통과한다). 변수·import 검사는 켜져 있으므로 쓰는 import 만 둔다(`ConsentState`·`ConsentView`·`RefObject`·`ReactNode`·`JSX` 는 모두 타입 자리에서 쓰인다). 워커가 eslint 를 돌려 위반이 나오면 설정을 고치지 말고 그 함수 몸통에 한 줄 주석만 더하고 6절에 적는다.
- A4(결정 3, `'use client'`): 이 스텁들은 훅을 부르지 않으므로 지금 당장은 어느 파일도 지시문이 필요 없다. 다만 본체에서 `action-bar.tsx` 의 `ActionBar` 는 `useConsentState`·`useBottomFixedHeight`(ref 와 effect)를 쓰므로 클라이언트 컴포넌트다. 파일 경계를 스텁 때 정해 두려고 첫 줄에 `'use client'` 를 단다(스택 `conventions.md`: 지시문은 파일 맨 위 import 앞). `use-consent.ts`·`bottom-fixed.ts` 는 훅 모듈이고 호출하는 클라이언트 컴포넌트가 경계를 맡으므로 달지 않는다(앞 에픽에서도 지시문은 Provider 컴포넌트 파일에만 있었다). `site-header.tsx`·`sample-result.tsx` 는 상태가 없어 달지 않는다. 본체 task 가 다르게 정하면 그 task 가 지시문을 바꾼다.
- A5(결정 4, V2 grep): 이 문서를 쓰며 `apps/web` 전체(`node_modules`·`.next`·`out` 제외)에서 `use-consent|bottom-fixed|sample-result|action-bar|site-header|subscribeConsent|container-frame` 를 찾았고 0개 파일이다. 따라서 지금 `app`·`components`·`lib` 에서 V2 grep 이 내는 파일은 0이다. 스텁을 쓰고 나면 이 낱말을 품는 파일은 `lib/analytics.ts`(`subscribeConsent`)와 `lib/bottom-fixed.ts`(`./use-consent` import)뿐이고 둘 다 허용 목록 안이다. 그 밖의 파일 — 특히 `app/globals.css`(grep 범위 `apps/web/app` 에 든다) — 의 주석에는 이 일곱 낱말을 쓰지 않는다. `container-frame` 은 V2 의 두 번째 grep 이 따로 찾는 낱말이라 css 줄에는 있어도 된다.
- A6: 기존 소스 훑기 시험 `lib/__tests__/measurement-id.test.ts` 가 `app`·`lib`·`components` 의 모든 `.ts`·`.tsx` 를 읽어 (i) `G-` 뒤 대문자·숫자 6자 이상 문자열이 없을 것, (ii) `googletagmanager` 가 `lib/analytics.ts` 에만 있을 것, (iii) `analytics.ts` 의 `process.env` 사용이 모두 `GA4_MEASUREMENT_ID` 일 것을 본다. 새 스텁 주석과 `subscribeConsent` 는 이 셋을 건드리지 않는다. 주석에 `G-` 로 끝나는 대문자 단어를 적지 않는다.
- A7: 영향 파일의 존재 확인. 새 파일 여섯은 Glob 으로 `apps/web/{lib,components,app}` 에 없음을 확인했다(신규). `analytics.ts`·`globals.css` 는 Read 로 현재 내용을 확인했다. qmd·graphify MCP 는 이 세션에서 연결이 끊겨 Read·Glob·Grep 으로 대신했다.
- A8: 새 화면·뷰를 띄우는 task 가 아니다(어떤 화면에도 연결하지 않는다). 컨테이너 대안 검토는 해당 없음.
- A9: `--container-frame` 은 새 이름이라 기존 `--container-content: 60rem`(`globals.css:47`)을 건드리지 않는다. Tailwind v4 는 쓰이지 않는 테마 변수를 CSS 출력에 내보내지 않는다고 알고 있다(이 세션에서 빌드 출력으로 확인하지 않았다). 쓰는 클래스(`max-w-frame`)가 아직 없으므로 `/`·`/result`·`/pricing` 출력이 달라지지 않아야 하고, 확인은 `npm run build` 통과까지만 한다.
- A10: 이 task 는 테스트를 쓰지 않는다. 시험 자리(`apps/web/e2e/**`·`apps/web/test/**`)와 시험 설정이 QA 소유이고 task 가 그 쓰기를 막았다(task N절). 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 가 없다. 새 테스트 파일 0건, revert-to-red 대상도 없다.
- A11: 같은 에픽 앞선 impl 문서가 없어 동형 패턴 효율(스킬 3a)은 쓰지 않았다. 앞 에픽 `market-settlement-check` 의 TASK-0a impl 문서 하나만 형식 참고로 읽었다.
- A12(커밋 꼴): 앞 에픽 커밋 본문은 `Refs: TASK-market-settlement-check-9` 줄을 단다(`git log` 로 확인. brief·product-ref 에는 이 줄의 꼴이 적혀 있지 않다). 그 꼴을 따라 이 task 는 `Refs: TASK-epic-20261119-0a` 이다. batch 커밋 본문 끝과 PR 본문에 넣고, 그 아래에 세션이 주는 `Co-Authored-By` 줄을 둔다.

## 2. 영향 파일

새 파일 여섯은 실재하지 않음을 확인했다(신규). 수정 파일 둘은 Read 로 현재 내용을 확인했다. 경로는 task 2절 「영향 모듈·디렉토리」 와 같다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/use-consent.ts` | 신규 | `ConsentView` 타입과 `useConsentState` 스텁(늘 `'pending'`) | read |
| `apps/web/lib/bottom-fixed.ts` | 신규 | `BOTTOM_FIXED_ATTR`·`BOTTOM_FIXED_HEIGHT_VAR` 상수, `BottomFixedKind` 타입, `isActionBarFixed`(늘 `false`)·`useBottomFixedHeight`(빈 몸통) 스텁 | read |
| `apps/web/lib/sample-result.ts` | 신규 | `SampleCategory`·`SampleRow` 타입과 `SAMPLE_ROWS`(빈 배열) | read |
| `apps/web/lib/analytics.ts` | 수정 | `subscribeConsent` 내보내기 하나만 더한다. 기존 내보내기와 동작은 그대로 | read |
| `apps/web/app/globals.css` | 수정 | `@theme inline` 묶음에 `--container-frame: 60rem` 한 줄 | read |
| `apps/web/components/action-bar.tsx` | 신규 | `ActionBar` 스텁(`<footer>{children}</footer>`) | read |
| `apps/web/components/site-header.tsx` | 신규 | `SiteHeader` 스텁(`<></>`) | read |
| `apps/web/components/sample-result.tsx` | 신규 | `SampleResult` 스텁(`<></>`) | read |

**손대지 말 것**: `lib/analytics.ts` 의 `getConsent`·`setConsent`·`track`·`CONSENT_STORAGE_KEY`·`rowsBucket`·`diffBucket`(앞 에픽 TC-052 와 단위 시험이 본다), `globals.css` 의 `--container-content`·`--border`·`@layer base` 의 `html`·`:focus-visible` 규칙(`body` 규칙은 아직 없고 새로 더하지 않는다), `components/consent-banner.tsx`(읽기만), `app/page.tsx`·`app/layout.tsx`·`app/_upload/**`·`app/result/**`·`app/pricing/**`, 시험 자리(`apps/web/e2e/**`·`apps/web/test/**`)와 시험 설정(`vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`), `ultra.config.json`·`.github/workflows/**`.

## 3. Commit 로드맵

batch 둘이다. 책임을 값·타입·토큰(lib 와 css)과 컴포넌트 스텁으로 나눴다. 둘 다 파일 5개 이하이고 합쳐도 100줄 안쪽이다. 한 batch 로 합치면 파일이 8개가 되어 5개 기준을 넘는다. 컴포넌트 스텁은 lib 스텁을 import 하지 않으므로 batch 마다 `tsc`·`build` 가 단독으로 돈다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | lib 스텁 셋, `subscribeConsent`, `--container-frame` | `apps/web/lib/use-consent.ts`, `apps/web/lib/bottom-fixed.ts`, `apps/web/lib/sample-result.ts`, `apps/web/lib/analytics.ts`, `apps/web/app/globals.css` | (a) 임시 적합성 검사로 lib 부분의 이름·타입 일치(아래 「임시 적합성 검사」) (b) `grep -n "container-frame" apps/web/app/globals.css` 한 줄 (c) V2 의 첫 grep 이 허용 목록 안 (d) 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` |
| 2 | 컴포넌트 스텁 셋 | `apps/web/components/action-bar.tsx`, `apps/web/components/site-header.tsx`, `apps/web/components/sample-result.tsx` | (a) 임시 적합성 검사 전체(lib 와 컴포넌트) (b) V2 의 두 grep (c) 게이트 래퍼 같은 명령 (d) V4 의 `git diff --name-only origin/epic/epic-20261119...HEAD` |

batch 커밋 메시지는 제목 `feat(web): <한 줄>` 에 본문 한두 줄, 끝에 `Refs: TASK-epic-20261119-0a` 를 둔다. batch 1 제목 예: `feat(web): 동의 구독·바닥 고정·예시 행 스텁과 틀 너비 토큰을 더한다`. batch 2 제목 예: `feat(web): 행동 바·머리 바·결과 예시 컴포넌트 스텁을 더한다`. 워커는 `git add`·`git commit` 을 batch 마다 한다(이 문서를 쓰는 세션은 하지 않았다).

### 스텁 본문 (워커가 그대로 쓴다)

파일 맨 위에 한국어 주석 한 줄(스텁이고 본체는 구현 task 가 채운다)을 둔다. 앞 절 A5·A6 의 낱말 제한을 지킨다.

`apps/web/lib/use-consent.ts`:

```ts
import type { ConsentState } from './analytics'

export type ConsentView = ConsentState | 'pending'

export function useConsentState(): ConsentView {
  return 'pending'
}
```

`apps/web/lib/bottom-fixed.ts`:

```ts
import type { RefObject } from 'react'
import type { ConsentView } from './use-consent'

export const BOTTOM_FIXED_ATTR = 'data-bottom-fixed' as const

export type BottomFixedKind = 'consent' | 'action-bar'

export const BOTTOM_FIXED_HEIGHT_VAR = '--bottom-fixed-h' as const

export function isActionBarFixed(state: ConsentView): boolean {
  return false
}

export function useBottomFixedHeight(ref: RefObject<HTMLElement | null>, active: boolean): void {}
```

`as const` 는 `analytics.ts` 의 `CONSENT_STORAGE_KEY` 와 같은 꼴이다(ADR 의 리터럴 타입 `'data-bottom-fixed'`·`'--bottom-fixed-h'`).

`apps/web/lib/sample-result.ts`:

```ts
export type SampleCategory = 'unsettled' | 'deduction' | 'duplicate' | 'orphan'

export interface SampleRow {
  category: SampleCategory
  expected: string
  settledSum: string
  diff: string
  meaning: string
}

export const SAMPLE_ROWS: readonly SampleRow[] = []
```

`apps/web/lib/analytics.ts`: `setConsent` 함수 끝과 `track` 사이에 아래를 끼운다. 다른 줄은 한 글자도 고치지 않는다.

```ts
export function subscribeConsent(listener: (state: ConsentState) => void): () => void {
  return () => {}
}
```

`apps/web/app/globals.css`: `@theme inline` 묶음의 `--container-content: 60rem;` 줄 바로 아래에 한 줄을 더한다. 위에 한국어 주석 한 줄(첫 화면 머리 바와 본문이 쓸 960px 틀, DESIGN.md 4절)을 둘 수 있다. 주석에 A5 의 일곱 낱말을 쓰지 않는다.

```css
  --container-frame: 60rem;
```

`apps/web/components/action-bar.tsx`:

```tsx
'use client'

import type { JSX, ReactNode } from 'react'

export function ActionBar(props: { children: ReactNode }): JSX.Element {
  return <footer>{props.children}</footer>
}
```

`apps/web/components/site-header.tsx`:

```tsx
import type { JSX, ReactNode } from 'react'

export function SiteHeader(props: { action?: ReactNode }): JSX.Element {
  return <></>
}
```

`apps/web/components/sample-result.tsx`:

```tsx
import type { JSX } from 'react'

export function SampleResult(): JSX.Element {
  return <></>
}
```

주의: 스텁 지시문 `'use client'` 가 주석보다 앞이어야 하므로 `action-bar.tsx` 는 지시문을 첫 줄에 두고 한 줄 주석은 그 아래 import 앞에 둔다. `data-ux-key`·`data-bottom-fixed` 속성은 스텁이 그리지 않는다(상수는 문자열만 갖는다).

### 임시 적합성 검사 (커밋하지 않는다)

batch 1·2 끝에 워커가 `apps/web/__sigcheck__.ts` 와 `apps/web/__sigcheck__.test.ts` 를 임시로 만들고 돌린 뒤 지운다. 게이트 래퍼를 돌리기 전에 지운다(래퍼의 tsc·vitest 가 이 파일을 함께 읽기 때문이다). 지운 뒤 `git status --short` 에 이 두 파일이 없어야 한다.

- `__sigcheck__.ts`: ADR 6절 이름을 하나도 빠뜨리지 않고 `import` 하고 시그니처 대입으로 맞춘다. 예: `const a: (listener: (state: ConsentState) => void) => () => void = subscribeConsent`, `const b: () => ConsentView = useConsentState`, `const c: (state: ConsentView) => boolean = isActionBarFixed`, `const d: (ref: RefObject<HTMLElement | null>, active: boolean) => void = useBottomFixedHeight`, `const e: 'data-bottom-fixed' = BOTTOM_FIXED_ATTR`, `const f: '--bottom-fixed-h' = BOTTOM_FIXED_HEIGHT_VAR`, `const g: BottomFixedKind[] = ['consent', 'action-bar']`, `const h: readonly SampleRow[] = SAMPLE_ROWS`, `const i: Record<SampleCategory, true> = { unsettled: true, deduction: true, duplicate: true, orphan: true }`, `const j: (props: { children: ReactNode }) => JSX.Element = ActionBar`, `const k: (props: { action?: ReactNode }) => JSX.Element = SiteHeader`, `const l: () => JSX.Element = SampleResult`. `npx tsc --noEmit` 오류 0.
- `__sigcheck__.test.ts`: 스텁 값을 단언한다. `subscribeConsent(fn)` 이 함수를 돌려주고 `fn` 이 불리지 않는다. `useConsentState()` 가 `'pending'`, `isActionBarFixed('granted')`·`isActionBarFixed('denied')` 가 `false`, `SAMPLE_ROWS` 길이 0, 상수 두 값 글자 일치. `react-dom/server` 의 `renderToStaticMarkup` 으로 `ActionBar` 가 `<footer>x</footer>` 를 내고 `SiteHeader`·`SampleResult` 가 빈 문자열을 낸다. `cd apps/web && npx vitest run __sigcheck__.test.ts` 로 돌린다.
- 삭제 수단은 허용 목록 안에서 쓴다(`git add` 한 뒤 `git rm -f`).
- `revert-to-red`: 임시 검사에서 이름 하나(예: `BOTTOM_FIXED_ATTR` 값을 `'data-bottom'` 으로)를 일부러 어긋나게 해 tsc 가 실패하는지 한 번 본 기록을 6절 칸에 적는다. 커밋되는 시험이 없으므로 이것이 이 task 의 유일한 대조군이다.

## 4. 검증 매핑

task V1~V4 를 batch 에 연결한다. 마지막 열은 task 문구 원문이다. 모든 V 가 기계로 받을 수 있어 `device`·`out-of-scope` 는 없다. V3 는 새 시험이 아니라 기존 단위·위젯 시험 전체가 그대로 0 으로 끝나는지 본다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | batch 1 파일(`use-consent.ts`·`bottom-fixed.ts`·`sample-result.ts`·`analytics.ts` 의 `subscribeConsent`)을 임시 적합성 검사로 시그니처 대입해 맞추고 `cd apps/web && npx tsc --noEmit`·`cd apps/web && npx eslint .` 가 오류 0. 래퍼(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`) 의 tsc·eslint gate ok | [static] 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 의 `subscribeConsent` 가 context/TASK-0a.md 2절 시그니처(이름·인자·반환 타입)와 같다. `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다. |
| V1 | 2 | static | 컴포넌트 셋(`ActionBar`·`SiteHeader`·`SampleResult`)을 같은 임시 적합성 검사에 더해 이름·인자·반환 타입 일치를 보고 같은 두 명령과 래퍼가 오류 0. 이 batch 가 V1 의 마지막 확인이다 | [static] 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 의 `subscribeConsent` 가 context/TASK-0a.md 2절 시그니처(이름·인자·반환 타입)와 같다. `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다. |
| V2 | 1 | static | `grep -rlE "use-consent\|bottom-fixed\|sample-result\|action-bar\|site-header\|subscribeConsent" apps/web/app apps/web/components apps/web/lib` 가 `apps/web/lib/analytics.ts`·`apps/web/lib/bottom-fixed.ts` 처럼 허용 목록 안의 파일만 낸다. `grep -n "container-frame" apps/web/app/globals.css` 가 한 줄 | [static] 스텁이 화면에 연결되지 않았다: `grep -rlE "use-consent\|bottom-fixed\|sample-result\|action-bar\|site-header\|subscribeConsent" apps/web/app apps/web/components apps/web/lib` 가 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 밖의 파일을 내지 않는다(에픽 루트에서는 0줄이다). `grep -n "container-frame" apps/web/app/globals.css` 가 한 줄을 낸다. |
| V2 | 2 | static | 컴포넌트 셋을 더한 뒤 같은 grep 을 에픽 루트에서 다시 돌려 허용 목록 밖 파일(`app/**`·`components/consent-banner.tsx` 등)이 없는지 본다. 같은 `container-frame` grep 한 줄 재확인 | [static] 스텁이 화면에 연결되지 않았다: `grep -rlE "use-consent\|bottom-fixed\|sample-result\|action-bar\|site-header\|subscribeConsent" apps/web/app apps/web/components apps/web/lib` 가 2절의 새 스텁 파일 여섯과 `lib/analytics.ts` 밖의 파일을 내지 않는다(에픽 루트에서는 0줄이다). `grep -n "container-frame" apps/web/app/globals.css` 가 한 줄을 낸다. |
| V3 | 2 | unit | 기존 단위·위젯 시험 전체를 새 시험 없이 `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 로 돌려 exit 0 이고, 출력 파일 목록에 `e2e/`·`test/acceptance/` 경로가 없다. 특히 `lib/__tests__/analytics.test.ts`(TC-052)·`measurement-id.test.ts`(A6)가 green. batch 1 끝에도 래퍼 4번째 gate 로 같은 결과를 본다 | [unit] 인수 테스트를 뺀 필수 단위 체크 명령 `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(이 저장소의 인수 테스트 제외 꼴. ADR-0003 7절 CIC-0002, `ultra.config.json` `gates` 넷째 줄과 같다)가 0 으로 끝나고 그 출력에 `e2e/` 와 `test/acceptance/` 파일이 없다. 인수 테스트(Playwright, CIC-0003·CIC-0004)는 필수 체크와 로컬 게이트에 들지 않는다. |
| V4 | 2 | static | batch 2 커밋 뒤 `git diff --name-only origin/epic/epic-20261119...HEAD` 를 그대로 돌려 낸 경로가 2절 파일 여덟뿐인지 본다. `apps/web/e2e`·`apps/web/test`·`apps/web/app/_upload`·`apps/web/components/consent-banner.tsx` 가 없어야 한다. 이 문서가 같은 브랜치에 커밋되어 있으면 `.planning/epics/epic-20261119/impl/TASK-0a.md` 한 줄이 더 나오며 이는 구현 범위 밖 문서로 본다(5절) | [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/e2e`·`apps/web/test`·`apps/web/app/_upload`·`apps/web/components/consent-banner.tsx` 는 나오지 않는다. |

게이트 래퍼는 `ultra.config.json` `gates` 다섯(`npm ci --prefer-offline`·`tsc`·`eslint`·`vitest`·`npm run build`)을 차례로 돌린다. 이 worktree 루트에 그 파일이 있다. 마지막 줄 `GATE_VERIFY_RESULT=green ...` 을 6절 칸에 옮긴다.

## 5. 리스크·트레이드오프

- 리스크 1: V4 원문과 이 문서의 커밋. V4 는 diff 가 2절 경로만 내라고 쓰는데, 구현 문서·6절 기록은 같은 브랜치의 `.planning/` 파일이다. 대응: 코드 경로 여덟만 구현 범위로 보고 `.planning/` 의 이 문서 한 줄은 범위 위반으로 세지 않는다. 오케스트레이터가 이 문서를 브랜치에 올리지 않고 다른 곳에 두면 diff 는 정확히 여덟 줄이다. 워커는 diff 결과에서 8줄 아닌 줄이 있으면 그 줄이 `.planning/epics/epic-20261119/` 아래인지 먼저 본다.
- 리스크 2: tsc·eslint 를 문서 작성 중 돌리지 못했다(`node_modules` 없음). 결정 (1)·(2) 는 기존 파일(`consent-banner.tsx`·`site-footer.tsx` 의 `JSX` import, `consent-banner.tsx:11` 의 빈 화살표 함수)과 `eslint.config.mjs` 의 `args: 'none'` 을 읽은 근거다. 대응: 워커가 batch 1 에서 첫 `tsc`·`eslint` 결과를 보고, 실패하면 A2·A3 의 폴백(주석 한 줄)만 쓰고 설정·시그니처를 고치지 않는다. 시그니처 자체를 바꿔야 하면 멈추고 상류(ADR) 결함으로 올린다.
- 리스크 3: 하네스 대역과 `subscribeConsent`. `test/acceptance/harness.tsx` 의 `analyticsMockFactory` 가 `@/lib/analytics` 를 통째로 대체한다. 지금은 아무도 `subscribeConsent` 를 import 하지 않아 영향이 없다. 이후 task 가 `useConsentState` 를 본체로 채워 화면에 연결하면 대역에 `subscribeConsent` 가 없어 인수 시험이 깨질 수 있다. 대응: 이 task 는 시험 자리를 못 고치므로 Notes 로 QA task 에 넘긴다.
- 리스크 4: `ActionBar` 에 `'use client'` 를 미리 단 것(A4). 본체가 훅을 쓰지 않게 설계가 바뀌면 지시문이 군더더기다. 대응: 한 줄이라 본체 task 가 지우면 된다. 서버 컴포넌트가 `ActionBar` 를 렌더하는 경로는 이 task 에 없다.
- 리스크 5: `--container-frame: 60rem` 이 `--container-content: 60rem` 과 값이 같은 두 번째 토큰이다. 청사진(ADR 6절 「`--container-frame: 960px`」)이 그 이름을 요구했다. 대응: 값은 task 2절을 따랐고 합칠지는 본체 task 가 정한다.
- 공용 심볼 fan-in: 수정하는 export 는 `lib/analytics.ts` 하나이고 내보내기를 하나 더하기만 한다(기존 시그니처 변화 없음). `@/lib/analytics`·`./analytics` 를 import 하는 파일은 Grep 으로 12개 안팎(화면·세션·시험 포함)이다. 호환성은 추가 전용이라 깨지지 않는다고 본다. graphify skip 사유: 신규 파일 여섯과 기존 export 에 이름 하나를 더하는 변경뿐이고, graphify MCP 가 이 세션에서 연결 실패(CONNECTION_CLOSED)했다. caller 0 주장은 하지 않는다(새 심볼이라 caller 가 없는 것이 정상이다).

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
| 1 | V1 충족 · static, 임시 적합성 검사(`__sigcheck__.ts` 대입 12줄 중 lib 부분 a~i)와 게이트 래퍼 tsc·eslint 오류 0. V2 충족 · static, V2 첫 grep 이 `apps/web/lib/analytics.ts`·`apps/web/lib/bottom-fixed.ts` 둘만 냈고 허용 목록 안이다. `grep container-frame` 은 `apps/web/app/globals.css:48` 한 줄이다. 래퍼 4번째 gate(vitest) 도 ok 라 기존 단위 시험(analytics·measurement-id 포함)은 그대로 green 이다. 임시 검사는 두 batch 를 따로 돌리지 않고 파일 여덟을 다 쓴 뒤 한 번에 돌렸다(오케스트레이터 지시). | skip: `lib/analytics.ts` 에 `subscribeConsent` 를 더하기만 했고 기존 export 시그니처는 그대로다(추가 전용). 신규 파일 여섯은 caller 가 없다. graphify MCP 가 이 세션에서 연결이 끊겨 호출하지 못했다. caller 0 주장은 하지 않는다. | 임시 검사 `__sigcheck__.ts` 의 `BOTTOM_FIXED_ATTR` 기대 타입을 `'data-bottom'` 으로 어긋나게 하고 래퍼를 돌렸다. 결과 `GATE_VERIFY_RESULT=red checks=5 sha=46628bc tree=a2524e73a65d3a6a48b879419d14503d68e5f451 tests=unset`, 실패 gate 는 tsc(`__sigcheck__.ts(23,14): error TS2322`)와 build 둘이다. 되돌린 뒤 임시 파일 둘을 `git add` 후 `git rm -f` 로 지웠고 `git status --short` 에 나타나지 않는다. 이어 돌린 래퍼는 `GATE_VERIFY_RESULT=green checks=5 sha=46628bc tree=f1c5f77b51e67a0e0669a4f42a8095ed32c2cc86 tests=unset` 이다. | - 테스트: 미작성 — 이 task 는 스텁만 쓴다(몸통이 상수 반환·빈 몸통이라 결함 종류 다섯에 해당하는 판정이 없다). 시험 자리(`apps/web/e2e`·`apps/web/test`)와 시험 설정은 QA 소유이고 task 가 그 쓰기를 막았다.<br>- 테스트 이름: 새 테스트 0건이라 대조할 제목이 없다. 임시 검사의 `it` 하나는 커밋하지 않는다.<br>- 케이스 판단: 시나리오 0개 = 케이스 0개.<br>- 주석 문체: 직역·의인화·자리 0건(추가한 주석은 `스텁이다. 본체는 구현 task 가 채운다.` 와 `스텁이다. 예시 값은 구현 task 가 채운다.` 둘이다. 한자·이모지도 없다) |
| 2 | V1 충족 · static, 컴포넌트 셋(`ActionBar`·`SiteHeader`·`SampleResult`)을 임시 적합성 검사 j~l 대입에 더해 tsc·eslint 오류 0(래퍼 `GATE_VERIFY_RESULT=green`). 임시 시험이 `renderToStaticMarkup` 으로 `ActionBar` `<footer>x</footer>`, `SiteHeader`·`SampleResult` 빈 문자열, `useConsentState()` `'pending'`, `isActionBarFixed` 둘 `false`, `SAMPLE_ROWS` 길이 0, 상수 두 값 일치를 보았고 `--only apps/web/__sigcheck__.test.ts` 로 `GATE_PARTIAL_RESULT=green checks=1 sha=46628bc files=1`(vitest 설정 include 가 그 파일을 잡아 실제로 돌았다). V2 충족 · static, 컴포넌트 셋을 더한 뒤 같은 grep 도 같은 두 파일뿐이고 `app/**`·`consent-banner.tsx` 는 없다. V3 충족 · unit, 래퍼 vitest gate(`--exclude '**/acceptance/**' --exclude 'e2e/**'`)가 ok 다. V4 충족 · static, 커밋 둘(4b6b6ae·6638768) 뒤 `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절의 여덟 경로만 냈다(이 문서를 커밋하기 전에 쟀다. 문서 커밋 뒤에는 이 문서 한 줄이 더 나온다). 마지막 코드 커밋 뒤 래퍼를 다시 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=6638768 tree=cbee33eb69dc1dc8c3efe080097a4ef6e1a4e7d8 tests=unset` 을 받았다(위 `sha=46628bc` 는 커밋 전에 잰 값이다). | skip: 신규 컴포넌트 셋이고 기존 export 변경이 없다. graphify MCP 연결이 끊겨 호출하지 못했다. caller 0 주장은 하지 않는다. | batch 1 칸의 대조군이 두 batch 에 같이 적용된다(임시 검사 한 벌로 lib 와 컴포넌트를 함께 돌렸다). 별도 대조군은 돌리지 않았다. | - 테스트: 미작성 — 스텁 컴포넌트는 고정 마크업(`<footer>`·빈 조각)을 낼 뿐 판정이 없다. 시험 자리는 QA 소유다.<br>- 테스트 이름: 새 테스트 0건이라 대조할 제목이 없다.<br>- 케이스 판단: 시나리오 0개 = 케이스 0개.<br>- 주석 문체: 직역·의인화·자리 0건(추가한 주석은 `스텁이다. 본체는 구현 task 가 채운다.` 하나씩이다) |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(이 task 는 화면이 없어 ui-quality 는 본체 task 가 쓴다).
- QA task 에 넘기는 말: (1) 하네스 `analyticsMockFactory` 에 `subscribeConsent` 를 더해야 `use-consent` 를 쓰는 화면을 인수 시험이 렌더할 수 있다. (2) `ResizeObserver` 대역은 본체의 `useBottomFixedHeight` 가 쓸 때 필요하다. 둘 다 시험 자리 소유라 이 task 가 하지 않는다.
- 본체 task 에 넘기는 말: `--container-frame` 은 `max-w-frame` 클래스로 쓰인다. `ActionBar` 는 `'use client'` 가 이미 달려 있다. `SAMPLE_ROWS` 값은 UX-epic-20261119-01 3절 「예시」 줄(brief 4.1 보이는 문구 표) 그대로 채운다.
- 이 문서를 쓰며 읽은 입력은 task·context·brief 와 위 영향 파일뿐이다. 다른 TASK 파일·INDEX 는 읽지 않았다.
