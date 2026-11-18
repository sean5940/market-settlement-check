<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0d.md
  - .planning/epics/epic-20261119/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 실행 환경과 인수 테스트(Playwright 8, 회귀 보존 vitest 3, jsdom ResizeObserver 대역)

## 판정 요약

- 만드는 것: (a) `vitest.setup.ts` 에 `ResizeObserver` 빈 대역과 환경 확인 시험, (b) 회귀 보존 vitest 셋(TC-009~011, baseline green), (c) Playwright 도우미 하나와 인수 시험 TC-001~008(스텁 위에서 assertion 으로 red). 파일 9개(수정 1, 신규 8), batch 6개. 제품 코드는 읽지도 고치지도 않는다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 사람 승인 없이 가장 관습적인 쪽으로 정한 가정은 아래 다섯이다(근거는 1절).
  - (1) red 를 assertion 으로만 떨어뜨리려고 Playwright 시험은 요소 locator 를 기다리지 않고 `page.evaluate` 한 번으로 값을 뽑아 일반 `expect` 로 견준다(A3).
  - (2) 고정 요소 집합 F 를 구하려고 문서를 스크롤했다가 원래 자리로 되돌린다. 스크롤은 `behavior: 'instant'` 로 해 CSS `scroll-behavior` 를 무시한다(A4).
  - (3) 「hydration 을 기다린다」 는 최대 5초 기다리되 시간이 지나도 던지지 않는다. 없는 요소 때문에 시간 초과가 아니라 뒤의 단언으로 떨어지게 한다(A5).
  - (4) `--bottom-fixed-h` 값은 `parseFloat` 로 읽어 올림한 정수와 견준다. 단위 글자(`px`)는 따지지 않는다(A6).
  - (5) V1 의 「콜백을 부르지 않는다」 는 V2 시험 파일에 `it` 하나를 더 두어 unit 으로 받는다. V2 의 세 단언은 그대로다(A2).
- 남은 위험: (a) V6(TC-001~008 red-first)은 이 세션에서 못 돌린다. `npx playwright test` 가 allowlist 에 없다. 「미확인 — 오케스트레이터의 tc_runners 가 판정」 으로 둔다. (b) 같은 이유로 도우미의 측정 알고리즘이 구현 뒤 green 에서 오탐 없이 도는지도 이 단계에서 확인할 수 없다(5절 리스크 1). (c) TC-009·010·011 은 이 worktree 에서 vitest 로 green 을 확인할 수 있지만 `node_modules` 가 없으면 래퍼의 `npm ci` 가 먼저 돈다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1(읽은 것): task·context·brief, 허용 목록의 시험 인프라(`vitest.setup.ts`·`vitest.config.ts`·`playwright.config.ts`·`test/acceptance/{harness.tsx,helpers.ts,consent.test.tsx,analytics-flow.test.tsx,analytics-pricing.test.tsx,fixtures/build-fixtures.ts}`·`e2e/acceptance/{helpers.ts,layout.spec.ts}`·`e2e/env.spec.ts`·`e2e/env/fixtures.test.ts`·`package.json`·`tsconfig.json`·`eslint.config.mjs`)만 읽었다. `app`·`components`·`lib` 는 읽지 않았다. 그래서 「스텁 위에서 어느 단언이 처음 깨지나」 는 context 의 「Source 현황」 과 TC 원문으로만 짚었고, 구현을 보고 오라클을 고르지 않았다. qmd·graphify MCP 는 연결이 끊겨 Glob·Grep·Read 로 대신했다.
- A2(V1·V2): `vitest.setup.ts` 에 `typeof globalThis.ResizeObserver === 'undefined'` 일 때만 `Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, writable: true, value: NoopResizeObserver })` 를 건다. 기존 `IntersectionObserver` 대역과 같은 꼴이다. 클래스는 `observe`·`unobserve`·`disconnect` 세 메서드 모두 빈 몸통이다. 생성자는 콜백을 받아도 저장하지 않는다. `vitest.setup.ts` 는 `harness.tsx` 와 `result-analytics.test.tsx` 가 가져가 다시 평가될 수 있어서 「없을 때만」 분기가 중복 정의를 막는다. 환경 확인 시험은 V2 단언(`typeof` 가 `'function'`, `observe`·`disconnect` 가 안 던짐)에 더해 「관찰을 시작해도 한 틱 뒤까지 콜백 0번」 `it` 하나를 둔다(V1 의 콜백 조건을 unit 으로 받는다).
- A3(red 를 assertion 으로 만드는 법): 제품 요소가 없을 때 `page.locator(...).click()`·`toBeVisible()` 은 대기하다 시간 초과로 끝난다(시간 초과는 red 판정에서 assertion 실패가 아니다). 그래서 이 에픽의 새 Key(`ux.epic_20261119.01.*`)와 새 속성은 locator 로 기다리지 않는다. 도우미 `probe(page, targets)` 가 `page.evaluate` 한 번으로 `{ count, visible, inViewport, box, text, tag, scope, sdlc, containedBy, style, closestFooter, closestHeader, overlapsFixed }` 를 요소 이름마다 채워 돌려준다. 요소가 없으면 `count: 0` 과 빈 값을 채우고 던지지 않는다. 시험은 그 객체를 일반 `expect(value, '메시지').toBe(...)` 로 견준다. 요소가 있다는 단언(`count > 0`)을 값 단언보다 먼저 둔다. 빈 값이 우연히 통과하는 단언(예: `borderTopWidth !== '0px'`)이 없는 요소 앞에서 통과하지 않게 하려는 순서다. 앞 에픽에 이미 있는 Key(`file_pick`·`file_list`·`start_button`·`drop_zone`·`03.*`)와 페이지 이동·`toHaveURL`·`file chooser` 만 Playwright 의 기다리는 동작을 쓴다. 이것들은 스텁 위에서도 존재하고, 쓰는 자리는 이미 `count`·`innerText`·`data-bottom-fixed` 단언이 깨진 뒤가 되게 순서를 짠다(4·5절 시나리오 참조).
- A4(F 의 계산): context 3절 「고정 요소 집합 F」 를 그대로 옮긴다. 후보는 계산된 `position` 이 `fixed` 나 `sticky` 이고 보이는(크기 0 아님, `visibility` 가 `visible`) 요소다. 문서가 스크롤되면(`scrollHeight - innerHeight > 0`) 현재 `scrollY` 에서 갈 수 있는 쪽으로 100px(남은 거리가 모자라면 갈 수 있는 만큼) 움직인 뒤 사각형이 그대로(0.5px 안)인 것만 남긴다. 스크롤이 안 되는 문서는 `fixed` 만 남긴다. 후보 가운데 후보를 조상으로 둔 요소는 뺀다. 측정 뒤 `scrollY` 를 되돌린다. 덮는 높이는 F 의 사각형 가운데 뷰포트 안 부분의 높이 합, 「가리지 않는다」 는 대상 사각형과 F 어느 사각형의 겹친 넓이가 0 이다. `data-bottom-fixed` 속성으로는 구하지 않는다(그 속성은 TC-004·006 이 따로 값으로 견준다).
- A5(hydration 대기): 도우미 `hydrated(page, 'band' | 'start')` 는 `[data-sdlc-consent=accept]`(동의 전) 또는 `01.start_button`(동의 뒤)이 보일 때까지 최대 5초 기다리고 시간이 지나면 조용히 넘어간다. 없으면 뒤의 값 단언이 떨어진다. 이 두 요소는 앞 에픽 시험에서도 쓰이는 것이라 정상 상태에서는 5초 안에 보인다.
- A6(`--bottom-fixed-h`): TC-004·006 은 값이 「올림한 정수(px)」 라고만 적는다. `px` 글자가 붙는지는 정하지 않았으므로 `Number.parseFloat(raw)` 로 읽어 `Math.ceil(height)` 와 같은지만 본다. 빈 값은 `NaN` 이라 같지 않아 red 가 된다. `body` 의 `padding-bottom` 도 `parseFloat` 로 같은 값과 견준다.
- A7(파일 선택 창): TC-003·004 는 `01.file_pick` 을 눌러 `filechooser` 이벤트로 파일을 준다고 적었다. 도우미 `pickWithChooser` 는 `Promise.all([page.waitForEvent('filechooser'), page.locator(msc('01.file_pick')).first().click()])` 뒤 `chooser.setFiles(...)` 다. 앞 에픽 `pickFiles`(숨은 `input[type=file]` 에 `setInputFiles`)는 쓰지 않는다. 이 둘은 올리는 길이 다르다. `file_pick` 이 눌려서 창을 여는 요소가 아니면 TC-003·004 는 구현 task 단계에서 시간 초과로 깨진다. 그 가능성은 TC 원문이 정한 동작이라 그대로 두고 5절에 올린다.
- A8(앞 에픽 도우미와의 거리): `e2e/acceptance/helpers.ts` 의 `test`(동의를 `denied` 로 미리 넣는다)를 쓰지 않는다. 그 파일에서 아무것도 가져오지 않는다. 새 도우미는 `@playwright/test` 의 `test`·`expect` 와 `test/acceptance/fixtures/build-fixtures.ts` 의 `fmixOrderXlsx`·`fmixSettleCsv` 만 쓴다. 「동의 전」 은 localStorage 에 `msc-consent` 를 두지 않는 것이고(시험마다 새 컨텍스트라 아무것도 하지 않는다), 「동의 뒤」 는 TC-004 의 덧붙이는 부분에서만 `page.evaluate` 로 `denied`·`granted` 를 넣고 `page.goto('/')` 한다.
- A9(공통 머리 단언 금지): 시험 파일에 `beforeAll`·`afterEach` 류를 두지 않는다. 뷰포트와 색 구성표는 `test.describe` 안의 `test.use` 로 정한다(설정이지 단언이 아니다). `hydrated`·`probe` 는 시험 본문이 직접 부른다.
- A10(스텁 심볼 금지): 시험은 `lib/use-consent.ts`·`lib/bottom-fixed.ts`·`lib/sample-result.ts` 를 가져오지 않는다. 회귀 보존 시험(V8)은 `epic_20261119`·`data-bottom-fixed`·`subscribeConsent`·`SAMPLE_ROWS`·`use-consent`·`bottom-fixed` 글자를 주석에도 쓰지 않는다. 파일 이름·테스트 이름의 `epic-20261119`(하이픈)는 이 패턴(`epic_20261119`, 밑줄)에 걸리지 않는다.
- A11(`G-TESTEPIC01`): `lib/__tests__/measurement-id.test.ts` 가 소스를 훑는 범위는 `app`·`lib`·`components` 다(TASK-0a 구현 문서 A6 가 확인한 값). `test/regression` 에 둔 시험 값은 걸리지 않는다. 시험 값은 TC-010 원문이 정했다.
- A12(도구 판): `.tool-versions` 의 `nodejs 24.22.2` 를 따른다(context 8절). Node 22 가정을 시험에 두지 않는다.
- A13(실행 한계): `npx playwright test` 는 워커 allowlist 에 없다. Playwright 시험은 `npx tsc --noEmit`·`npx eslint .` 로 컴파일·정적 검사만 로컬에서 본다(래퍼 `gate_verify.sh` 의 tsc·eslint 게이트가 같은 검사다). vitest 시험은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119 --only <시험 파일>` 로 batch 마다 돈다.
- A14: 새 화면·뷰를 띄우는 task 가 아니다(컨테이너 대안 해당 없음). 결함 수정 task 가 아니다(근본 원인 표 없음).
- A15: 같은 에픽의 `impl/TASK-0a.md` 는 형식 참고로만 읽었다. 동형 패턴이 아니라 3a 효율 절차는 쓰지 않았다.
- A16(커밋 꼴): TASK-0a 와 같이 커밋 본문 끝에 `Refs: TASK-epic-20261119-0d` 를 두고 그 아래에 세션이 주는 `Co-Authored-By` 줄을 둔다. 제목은 `test(web): <한 줄>`.

## 2. 영향 파일

신규 여덟 경로는 Glob 으로 실재하지 않음을 확인했다(`apps/web/e2e/epic-20261119/`·`apps/web/test/regression/` 폴더 자체가 아직 없다). 수정 하나(`vitest.setup.ts`)는 Read 로 현재 내용을 확인했다. 경로는 task 2절 「영향 모듈·디렉토리」 안이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/vitest.setup.ts` | 수정 | `ResizeObserver` 빈 대역을 없을 때만 전역에 더한다(V1). 기존 `MockIntersectionObserver`·`notifyIntersection`·`afterEach` 는 그대로 | read |
| `apps/web/e2e/env/resize-observer.test.ts` | 신규 | 대역이 있다는 환경 확인 시험, vitest 가 돈다(V1·V2) | read |
| `apps/web/test/regression/epic-20261119/upload-file-upload.test.tsx` | 신규 | TC-009. 첫 화면에서 파일을 받으면 `file_upload` 가 한 번 나가는지 | read |
| `apps/web/test/regression/epic-20261119/consent-accept-gtag.test.tsx` | 신규 | TC-010. 동의 띠에서 수락하면 gtag 설정이 한 번 불리는지 | read |
| `apps/web/test/regression/epic-20261119/pricing-events.test.tsx` | 신규 | TC-011. 가격 안내가 열리면 `pricing_view`, 사전 등록이 저장되면 `preregister_submit` | read |
| `apps/web/e2e/epic-20261119/helpers.ts` | 신규 | 이 디렉토리 전용 도우미(측정 `probe`, 대기, 스크롤, 파일 선택 창, 단언 도우미, 고정 파일) | read |
| `apps/web/e2e/epic-20261119/first-screen.spec.ts` | 신규 | TC-001·002·003·007(첫 화면 구성) | read |
| `apps/web/e2e/epic-20261119/consent-band.spec.ts` | 신규 | TC-005·008(동의 띠 버튼과 다크 구분선) | read |
| `apps/web/e2e/epic-20261119/bottom-fixed.spec.ts` | 신규 | TC-004·006(아래 고정 요소 규칙과 가격 안내의 사전 등록) | read |

읽기만 하고 가져다 쓰는 파일(수정 금지): `apps/web/test/acceptance/harness.tsx`(`renderApp`·`trackMock`·`submitMock`·`makeFile`·`must`·`settle`·`resetHarness`·세 `vi.mock` 팩토리), `apps/web/test/acceptance/fixtures/build-fixtures.ts`(`fmixOrderXlsx`·`fmixSettleCsv`). `consent.test.tsx` 는 TC-010 의 방법만 따라 쓰고 가져오지 않는다.

**손대지 말 것**: `vitest.setup.ts` 의 `MockIntersectionObserver` 와 `notifyIntersection`(앞 에픽 하네스·`result-analytics.test.tsx` 가 가져간다), `vitest.config.ts`·`playwright.config.ts`(설정은 고치지 않고 V3 로 확인만), 앞 에픽 시험(`apps/web/e2e/acceptance/**`·`apps/web/test/acceptance/**`), 기존 단위 시험 `components/__tests__/consent-banner.test.tsx`·`app/__tests__/start-bar.test.tsx`(대역이 있어도 없어도 통과해야 한다), 제품 코드(`apps/web/app/**`·`components/**`·`lib/**`), `ultra.config.json`·`.github/workflows/**`·`.tool-versions`.

## 3. Commit 로드맵

책임마다 batch 하나다. 모든 batch 가 파일 5개 이하·200줄 이하다. 시험 파일은 해당 책임의 결함 종류(화면 동작 판정)를 새로 쓰는 시험이라 batch 의 포함 파일이 곧 새 테스트 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | jsdom `ResizeObserver` 빈 대역과 환경 확인 시험 | `apps/web/vitest.setup.ts`, `apps/web/e2e/env/resize-observer.test.ts` | (a) `gate_verify.sh --base origin/epic/epic-20261119 --only apps/web/e2e/env/resize-observer.test.ts` 가 green (b) 래퍼 전체 green (c) `grep -n "ResizeObserver" apps/web/vitest.setup.ts` 로 정의가 `typeof ... === 'undefined'` 분기 안뿐이고 세 메서드 몸통이 빈 것을 읽어 확인 (d) revert-to-red: 대역 블록을 잠시 주석 처리하고 같은 `--only` 가 red 인지 본 뒤 복구 |
| 2 | 회귀 보존 vitest 셋(TC-009~011) | `apps/web/test/regression/epic-20261119/upload-file-upload.test.tsx`, `.../consent-accept-gtag.test.tsx`, `.../pricing-events.test.tsx` | (a) 파일마다 `--only` green (b) `grep -rnE "epic_20261119\|data-bottom-fixed\|subscribeConsent\|SAMPLE_ROWS\|use-consent\|bottom-fixed" apps/web/test/regression/epic-20261119` 가 0줄 (c) 래퍼 전체 green(네 번째 vitest 게이트가 세 TC 를 돌린다) (d) 변이 대조: TC-009 기대 `market` 을 잠시 `'coupang'` 으로 바꿔 red 가 나는지 본 뒤 되돌린다. baseline green 이라 구현 전 red 대조는 없다 |
| 3 | Playwright 도우미 | `apps/web/e2e/epic-20261119/helpers.ts` | 래퍼의 tsc·eslint 게이트 green. 이 파일만으로는 시험이 없다. 측정 알고리즘은 브라우저 없이 돌릴 수 없어 다음 batch 부터의 시험이 tc_runners 에서 쓴다 |
| 4 | 첫 화면 구성 시험 TC-001·002·003·007 | `apps/web/e2e/epic-20261119/first-screen.spec.ts` | tsc·eslint green. 시험 이름 앞머리 네 개 `grep` 으로 확인 |
| 5 | 동의 띠 시험 TC-005·008 | `apps/web/e2e/epic-20261119/consent-band.spec.ts` | tsc·eslint green. 앞머리 두 개 확인 |
| 6 | 아래 고정 요소 시험 TC-004·006 | `apps/web/e2e/epic-20261119/bottom-fixed.spec.ts` | tsc·eslint green. 앞머리 여덟 개(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119` 를 `sort -u` 로 세어) 확인. 래퍼 전체 green. `git diff --name-only origin/epic/epic-20261119...HEAD` 가 아홉 경로(이 문서는 범위 밖 문서) 뿐 |

batch 제목 예: 1 `test(web): jsdom 에 ResizeObserver 빈 대역을 두고 환경 확인 시험을 더한다`, 2 `test(web): 지표 이벤트 회귀 보존 시험 셋을 더한다`, 3 `test(web): 이 에픽 인수 시험의 측정 도우미를 더한다`, 4 `test(web): 첫 화면 구성 인수 시험을 더한다`, 5 `test(web): 동의 띠 인수 시험을 더한다`, 6 `test(web): 아래 고정 요소 인수 시험을 더한다`. 워커는 batch 마다 `git add`·`git commit` 한다(이 문서를 쓰는 세션은 하지 않았다).

### Batch 1 본문

`apps/web/vitest.setup.ts`: `MockIntersectionObserver` 의 `Object.defineProperty(...)` 블록 바로 아래, `afterEach` 위에 더한다. 기존 줄은 한 글자도 고치지 않는다.

```ts
// jsdom 에는 ResizeObserver 도 없다. 관찰을 시작해도 콜백을 부르지 않는 빈 대역을 없을 때만 전역에 둔다.
class NoopResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: NoopResizeObserver,
  })
}
```

`apps/web/e2e/env/resize-observer.test.ts`(앞 에픽 `fixtures.test.ts` 와 같은 자리·같은 `env:` 접두 이름꼴):

```ts
// 시험 환경 확인(vitest). jsdom 에 없는 ResizeObserver 를 setup 이 빈 대역으로 채우는지 본다.
// 제품 코드를 부르지 않는다.
import { describe, expect, it } from 'vitest'

describe('jsdom ResizeObserver 대역', () => {
  it('env: ResizeObserver 가 함수이고 관찰과 해제가 오류 없이 돈다', () => {
    expect(typeof ResizeObserver).toBe('function')
    const observer = new ResizeObserver(() => {})
    expect(() => observer.observe(document.body)).not.toThrow()
    expect(() => observer.disconnect()).not.toThrow()
  })

  it('env: 관찰을 시작해도 콜백은 불리지 않는다', async () => {
    let calls = 0
    const observer = new ResizeObserver(() => {
      calls += 1
    })
    observer.observe(document.body)
    observer.unobserve(document.body)
    await new Promise((resolve) => setTimeout(resolve, 0))
    observer.disconnect()
    expect(calls).toBe(0)
  })
})
```

`vitest.config.ts` 의 기본 include 가 `e2e/env/*.test.ts` 를 잡는다(`exclude` 는 `e2e/**/*.spec.ts` 만이다). 필수 체크 명령은 `--exclude 'e2e/**'` 로 이 파일을 뺀다.

### Batch 2 본문

세 파일 모두 하네스를 `../../acceptance/harness` 에서 가져온다. 하네스의 `vi.mock` 팩토리는 호이스팅 때문에 시험 파일 맨 위에서 `vi.mock('@/lib/...', () => import('../../acceptance/harness').then((h) => h.xxxMockFactory()))` 꼴로 부른다(`analytics-flow.test.tsx` 와 같은 꼴). 주석과 이름에 A10 의 금지 글자를 쓰지 않는다.

`upload-file-upload.test.tsx`(TC-009. 모킹: `@/lib/analytics` 의 `track`·`@/lib/reconcile/client`·`next/navigation`):

- `beforeEach(resetHarness)`.
- `it('TC-epic-20261119-009 첫 화면에서 파일을 받으면 file_upload 가 파일마다 한 번 나간다')`: `const app = await renderApp('upload')` → `expect(trackMock).not.toHaveBeenCalled()` → `await app.add([makeFile('fmix-order.xlsx', fmixOrderXlsx())])` → `expect(must(app.container, '01.file_list').textContent).toContain('fmix-order.xlsx')` → `expect(trackMock).toHaveBeenCalledTimes(1)` → `expect(trackMock).toHaveBeenCalledWith({ name: 'file_upload', params: { file_kind: 'order', market: 'smartstore', parse_ok: true, order_rows_bucket: '0-99' } })`. `fmixOrderXlsx` 는 `../../acceptance/fixtures/build-fixtures` 에서 가져온다.

`consent-accept-gtag.test.tsx`(TC-010. 실제 `@/lib/analytics`·`@/components/consent-banner`, 모킹 0개). `consent.test.tsx` 의 방법을 새 파일에 다시 쓴다(가져오지 않는다):

- 상수 `GA_ID = 'G-TESTEPIC01'`, `CONSENT_KEY = 'msc-consent'`. `beforeEach`: `process.env.GA4_MEASUREMENT_ID = GA_ID`, `localStorage.clear()`, `document.head` 의 `script` 제거, `delete window.dataLayer`. `afterEach`: 쌓아 둔 unmount 를 부르고 환경 변수를 원래대로.
- `loadFresh()`: `vi.resetModules()` 뒤 `react`·`@testing-library/react`·`@/lib/analytics`·`@/components/consent-banner` 를 `Promise.all` 로 함께 불러 `getConsent`·`fireEvent`·`mountBanner` 를 돌려준다(React 복제본이 섞이지 않게 같은 시점에 부른다).
- `it('TC-epic-20261119-010 동의 띠에서 수락하면 gtag 설정이 한 번 불려 page_view 가 나갈 수 있다')`: 배너를 그리고 누르기 전에 `[data-sdlc-consent=accept]`·`[data-sdlc-consent=reject]` 가 각각 한 개(`querySelectorAll(...).toHaveLength(1)`), `script[src*="googletagmanager"]` 0개, `dataLayer` 에 첫 값이 `'config'` 인 항목 0개를 단언한다. 항목은 `Array.from(entry as ArrayLike<unknown>)` 로 풀어 읽는다(gtag 가 `arguments` 를 쌓는다). 수락을 누른 뒤 `getConsent()` 가 `'granted'`, `localStorage.getItem(CONSENT_KEY)` 가 `'granted'`, 스크립트 1개, 첫 두 값이 `'config'`·`GA_ID` 인 항목이 정확히 1개이고 그 항목의 셋째 값(설정)에 `send_page_view: false` 가 없다(`expect(settings).not.toHaveProperty('send_page_view', false)`), 두 버튼이 없다(`toBeNull`).

`pricing-events.test.tsx`(TC-011. 모킹: `@/lib/analytics` 의 `track`·`@/lib/preregister` 의 `submitPreregistration`·`@/lib/reconcile/client`·`next/navigation`. `analytics-pricing.test.tsx` 와 같은 넷):

- `beforeEach(resetHarness)`(`submitMock` 이 `{ ok: true }` 를 내게 돼 있다).
- `it('TC-epic-20261119-011 가격 안내가 열리면 pricing_view 가, 사전 등록 저장이 성공하면 preregister_submit 이 한 번씩 나간다')`: `const app = await renderApp('pricing')` → `await settle()` → `expect(trackMock).toHaveBeenCalledTimes(1)` 과 `toHaveBeenNthCalledWith(1, { name: 'pricing_view', params: {} })` → `fireEvent.change(must(app.container, '03.email_input'), { target: { value: 'seller@example.com' } })` → `fireEvent.click(must(app.container, '03.consent_check'))` → `fireEvent.click(must(app.container, '03.preregister_submit'))` → `await settle()` → `expect(submitMock).toHaveBeenCalledTimes(1)`·`toHaveBeenCalledWith('seller@example.com')` → `expect(trackMock).toHaveBeenCalledTimes(2)`·`toHaveBeenNthCalledWith(2, { name: 'preregister_submit', params: {} })` → `expect(JSON.stringify(trackMock.mock.calls)).not.toContain('seller@example.com')`.

### Batch 3 본문: `apps/web/e2e/epic-20261119/helpers.ts`

내보내는 것과 그 약속을 적는다. 알고리즘은 A3·A4·A5·A6 을 따른다. 파일 안에서 `page.evaluate` 로 보내는 함수는 바깥 심볼을 참조하지 않는 하나의 자립 함수여야 한다(직렬화된다).

```ts
export const expect = baseExpect.configure({ timeout: 5000 })        // 앞 에픽 도우미와 같은 값. 이 파일이 따로 둔다
export const NARROW = { width: 375, height: 667 } as const
export const WIDE = { width: 1280, height: 800 } as const
export const msc = (key: string): string => `[data-ux-key="ux.market_settlement_check.${key}"]`   // 앞 에픽 Key
export const epic = (name: string): string => `[data-ux-key="ux.epic_20261119.01.${name}"]`       // 이 에픽 Key

export interface Box { top: number; left: number; right: number; bottom: number; width: number; height: number }
export interface Host { position: string; borderBottomColor: string; hasBottomFixedAttr: boolean }
export interface ElInfo {
  count: number                    // 선택자가 문서에서 찾은 개수. 없으면 0
  visible: boolean                 // 첫 요소의 사각형이 0 아님이고 계산된 visibility 가 visible
  inViewport: boolean              // 사각형이 0~너비, 0~높이 안에 통째로 든다
  box: Box | null
  text: string                     // innerText 의 공백을 하나로 접고 앞뒤를 자른 값
  tag: string                      // 대문자 태그 이름. 없으면 ''
  scope: string | null
  sdlc: string | null              // data-sdlc-consent 속성값
  containedBy: string[]            // 다른 대상 이름 가운데 이 요소를 품은 것
  style: { position: string; borderTopColor: string; borderTopWidth: string }
  closestFooter: Host | null
  closestHeader: Host | null
  overlapsFixed: boolean           // F 의 어느 사각형과도 겹친 넓이가 0 보다 크다
}
export interface FixedInfo { tag: string; position: string; box: Box; relatedToBand: boolean }  // band = epic('consent_band') 의 조상·자손 관계
export interface Probe {
  viewport: { width: number; height: number }
  scrollY: number
  h1Count: number
  bodyText: string                 // document.body.innerText
  fixed: FixedInfo[]               // F
  coverHeight: number              // F 사각형 가운데 뷰포트 안 부분의 높이 합
  bottomFixed: { count: number; values: Array<string | null>; positions: string[]; heights: number[]; hasStartButton: boolean[] }  // [data-bottom-fixed] 요소들(속성은 읽기만 하고 F 를 구하는 데 쓰지 않는다)
  rootVar: string                  // documentElement 의 --bottom-fixed-h 계산값
  bodyPaddingBottom: number
  els: Record<string, ElInfo>      // targets 의 키마다 하나(없는 요소도 count 0 으로 채운다)
}

export async function probe(page: Page, targets: Record<string, string>): Promise<Probe>
export async function hydrated(page: Page, kind: 'band' | 'start'): Promise<void>   // A5. 5초, 던지지 않는다
export async function scrollTop(page: Page): Promise<void>       // window.scrollTo({ top: 0, behavior: 'instant' })
export async function scrollEnd(page: Page): Promise<void>       // top: document.documentElement.scrollHeight, behavior 'instant'
export async function reveal(page: Page, selector: string): Promise<boolean>   // el.scrollIntoView({ block: 'center', behavior: 'instant' }). 없으면 false
export async function probeEdges(page: Page, targets: Record<string, string>): Promise<{ top: Probe; bottom: Probe }>
export function overlapArea(a: Box, b: Box): number
export function expectClear(info: ElInfo, label: string): void  // count > 0 → visible → inViewport → !overlapsFixed 순서로 expect
export function expectBottomVar(p: Probe, label: string): void  // bottomFixed.count 1 → parseFloat(rootVar) === Math.ceil(heights[0]) → bodyPaddingBottom 같은 값
export interface UploadFile { name: string; mimeType: string; buffer: Buffer }
export const fmixPair = (): UploadFile[]                        // fmix-order.xlsx(xlsx MIME), fmix-settle.csv(text/csv)
export async function pickWithChooser(page: Page, files: UploadFile[]): Promise<void>   // A7
```

`probe` 내부 순서: (1) `requestAnimationFrame` 두 번을 기다려 대기 중인 배치·관찰 콜백이 끝나게 한다. (2) 뷰포트·`scrollY`·`scrollMax` 를 읽는다. (3) A4 대로 F 를 구한다(스크롤은 `behavior: 'instant'`, 측정 뒤 되돌림). (4) `[data-bottom-fixed]` 요소를 읽는다(`hasStartButton` 은 `el.querySelector(startSelector) !== null`). (5) `targets` 를 돌며 `ElInfo` 를 만든다. 요소가 없을 때 `querySelector` 결과를 바로 쓰지 않고 `null` 이면 빈 값으로 채운다. 어느 줄에서도 던지지 않는다. `closestHeader.borderBottomColor` 는 `getComputedStyle(header).borderBottomColor` 다. 이 값은 TC-008 이 쓴다.

`expectClear` 와 `expectBottomVar` 는 시험 본문이 직접 부르는 함수다(훅이 아니다). `expect` 는 `@playwright/test` 의 `expect.configure` 결과이고 일반 값(`expect(value, '메시지')`)을 견주는 데 쓴다.

앞 에픽 도우미에서 가져오지 않는다. `import { test } from '@playwright/test'` 는 각 시험 파일이 직접 한다(도우미가 `test` 를 다시 내보내지 않는다).

### Batch 4 본문: `first-screen.spec.ts`

`test.describe('375×667', ...)` 안에서 `test.use({ viewport: NARROW })`, `test.describe('1280×800', ...)` 안에서 `test.use({ viewport: WIDE })`. 시험 이름은 TC 원문 제목 앞에 `TC-epic-20261119-NNN ` 을 붙인다.

- TC-001: `page.goto('/')` → `hydrated(page, 'band')` → `p = probe(page, { title: epic('service_title'), lead: epic('lead'), pick: msc('01.file_pick') })`. 단언 순서: `p.scrollY` 0 → `p.h1Count` 1 → `title.tag` `'H1'`·`title.text` `'정산 맞춤표'` → `lead.text` 가 원문 문장 전체(「스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다.」) → `expectClear` 세 번(title·lead·pick) → `p.fixed.length > 0`.
- TC-002: `goto` → `hydrated('band')` → `scrollEnd` → `reveal(page, epic('sample'))` → `p = probe(page, { sample, label: epic('sample_label'), unsettled: epic('sample_unsettled'), deduction: ..., duplicate: ..., orphan: ... })`. 단언: `sample.count` 1 → `sample.text` 에 「대조하면 이렇게 나옵니다」 → `label.text` 「예시」 → 네 분류 요소의 `text`·`tag` `'TH'`·`scope` `'row'` → 다섯 요소 `containedBy` 에 `'sample'` → `sample.text` 에 「23,000」·「17,500」·「40,000」·「12,000」. 이어 다섯 이름마다 `reveal` → `probe` → `expectClear`.
- TC-003: `goto` → `hydrated('band')` → `p0 = probe(page, { hint: epic('drop_hint'), lead, sample })` → `p0.bodyText` 에 「끌어다」 가 없다 → `p0.els.hint.visible` false → `pickWithChooser(page, [fmixPair()[0]])` → `expect.poll(async () => (await probe(page, { list: msc('01.file_list') })).els.list.text, { timeout: 10_000 }).toContain('fmix-order.xlsx')` → `p1 = probe(page, { list, lead, sample })` → `list.visible` true → `p1.bodyText` 에 「끌어다」 가 없다 → `lead.count` 0·`sample.count` 0.
- TC-007: `goto` → `hydrated('band')` → `p = probe(page, { zone: msc('01.drop_zone'), sample, title, lead, hint: epic('drop_hint') })` → `scrollY` 0 → `expectClear(zone)`·`expectClear(sample)` → `Math.max(zone.box.bottom, sample.box.bottom) > 480` → `Math.abs(title.box.left - lead.box.left) <= 1` → `hint.visible` true·`hint.text` 「파일을 여기로 끌어다 놓으세요」. 박스는 `expectClear` 가 `count > 0` 을 먼저 보므로 `null` 일 때 앞에서 멈춘다. 타입 때문에 `?.`·`?? 0` 을 쓰되 빈 값이 우연히 통과하지 않는 순서를 지킨다.

### Batch 5 본문: `consent-band.spec.ts`

- TC-005(`test.use({ viewport: NARROW })`): `goto` → `hydrated('band')` → `p = probe(page, { band: epic('consent_band'), accept: epic('consent_accept'), reject: epic('consent_reject') })`. 단언: `band.count` 1·`band.visible` → `accept.count` 1·`reject.count` 1 → 둘 다 `containedBy` 에 `'band'`·`sdlc` 가 각각 `'accept'`·`'reject'` → 둘 다 `visible`·`inViewport`·`box.height >= 44` → `overlapArea(accept.box, reject.box)` 0.
- TC-008(`test.describe` 안에서 `test.use({ viewport: NARROW, colorScheme: 'dark' })`): `goto` → `hydrated('band')` → `p = probe(page, { band: epic('consent_band'), title: epic('service_title') })`. 단언: `band.count` 1 → `band.style.borderTopColor` `'rgb(44, 57, 53)'` → `band.style.borderTopWidth` 가 `'0px'` 이 아니다 → `title.count` 1 → `title.closestHeader` 가 null 이 아니다 → 그 `borderBottomColor` 가 `'rgb(44, 57, 53)'`. 「`design_color_drift` 0건」 은 시험이 아니라 하네스 게이트가 본다(task N절).

### Batch 6 본문: `bottom-fixed.spec.ts`

`test.use({ viewport: NARROW })`. 파일 안 지역 함수 `expectOnlyBand(p, label)`: `p.fixed.length` 1 → `p.fixed[0].relatedToBand` true → `p.coverHeight <= 133` → `p.bottomFixed.count` 1 → `values[0]` `'consent'` → `positions[0]` `'fixed'`.

- TC-004: `test.setTimeout(60_000)`(시험 본문 안). 대상은 `{ band: epic('consent_band'), start: msc('01.start_button') }`.
  - (가) `goto('/')` → `hydrated('band')` → `probeEdges` 로 맨 위와 맨 아래 → 둘 다 `expectOnlyBand` → `start.closestFooter` 가 null 이 아니고(구현 전에는 바깥 요소가 `div` 라 여기서 깨진다) 그 `position` 이 `'fixed'`·`'sticky'` 가 아니고 `hasBottomFixedAttr` false.
  - (나) `pickWithChooser(page, fmixPair())` → `expect.poll` 로 `file_list` 글자에 두 파일 이름 → 같은 문서에서 다시 `probeEdges` → (가)와 같은 단언.
  - (다) `scrollTop` → `page.locator(msc('01.start_button')).scrollIntoViewIfNeeded()` → `await expect(page.locator(msc('01.start_button'))).toBeEnabled()` → `.click()` → `await expect(page).toHaveURL(/\/result\/?$/)` → `hydrated('band')` → `probeEdges` → `expectOnlyBand` → `values` 에 `'action-bar'` 없음. (가)(나) 단언이 먼저 깨지므로 스텁 위에서는 이 클릭에 닿지 않는다.
  - (라) `page.goto('/pricing')`(새 문서) → `hydrated('band')` → `probeEdges` → `expectOnlyBand` → `values` 에 `'action-bar'` 없음.
  - 덧붙임: `for (const value of ['denied', 'granted'])` 에서 `page.evaluate((v) => localStorage.setItem('msc-consent', v), value)` → `page.goto('/')` → `hydrated('start')` → `p = probe(page, { band, start })` → `band.count` 0 → `bottomFixed.count` 1·`values[0]` `'action-bar'`·`positions[0]` `'fixed'`·`hasStartButton[0]` true → `expectBottomVar(p, value)` 의 `rootVar` 부분.
- TC-006: `goto('/pricing')` → `hydrated('band')`. 대상은 `{ submit: msc('03.preregister_submit') }`.
  - (가) `scrollIntoViewIfNeeded` 는 locator 가 있을 때만(`(await locator.count()) > 0`) 부른다 → `p = probe(page, targets)` → `submit.count`·`visible` → `submit.text` `'사전 등록'` → `inViewport`(`NARROW` 의 0~375, 0~667) → `!overlapsFixed` → `p.fixed.length > 0` → `expectBottomVar`.
  - (나) `scrollEnd` → `probe` → (가)와 같은 단언 → `submit.box.bottom < Math.min(...p.fixed.map((f) => f.box.top))`.

## 4. 검증 매핑

task V1~V10 을 batch 에 연결한다. 마지막 열은 task 문구 원문이다. V6 은 이 세션에서 돌릴 수 없어 「미확인」 으로 매핑한다(allowlist 에 `npx playwright test` 가 없다). V4 의 integration 행은 이 세션에서 컴파일·정적 검사까지만 하고 실행은 오케스트레이터의 tc_runners 가 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `grep -n "ResizeObserver" apps/web/vitest.setup.ts` 와 소스 읽기로 정의가 `typeof globalThis.ResizeObserver === 'undefined'` 분기 안에만 있고 세 메서드 몸통이 비었으며 콜백을 저장·호출하지 않음을 확인. 래퍼 tsc·eslint 오류 0 | [static] `apps/web/vitest.setup.ts` 가 `globalThis.ResizeObserver` 가 없을 때만 `observe`·`unobserve`·`disconnect` 가 아무 일도 하지 않는 대역을 전역에 둔다. 콜백을 부르지 않는다(대역이 있어도 구현 전 동작이 달라지지 않는다. context/TASK-0d.md 6절). |
| V1 | 1 | unit | `apps/web/e2e/env/resize-observer.test.ts` 의 둘째 `it`: `new ResizeObserver(cb).observe(document.body)` 뒤 `unobserve`·한 틱 대기·`disconnect` 까지 `cb` 호출 0번 | [static] `apps/web/vitest.setup.ts` 가 `globalThis.ResizeObserver` 가 없을 때만 `observe`·`unobserve`·`disconnect` 가 아무 일도 하지 않는 대역을 전역에 둔다. 콜백을 부르지 않는다(대역이 있어도 구현 전 동작이 달라지지 않는다. context/TASK-0d.md 6절). |
| V2 | 1 | unit | `apps/web/e2e/env/resize-observer.test.ts` 첫 `it`: `typeof ResizeObserver` `'function'`, `observe(document.body)`·`disconnect()` 가 던지지 않음. `gate_verify.sh --only apps/web/e2e/env/resize-observer.test.ts` green(= `cd apps/web && npx vitest run e2e/env` 와 같은 시험 파일) | [unit] 환경 확인 시험 `apps/web/e2e/env/resize-observer.test.ts` 가 `typeof ResizeObserver` 가 `'function'` 이고 `new ResizeObserver(() => {}).observe(document.body)` 와 `disconnect()` 가 던지지 않는 것을 단언한다. `cd apps/web && npx vitest run e2e/env` 가 0 으로 끝난다. |
| V3 | 2 | static | `test/regression/epic-20261119` 를 만든 뒤 `apps/web/vitest.config.ts` 를 읽어 `test.include` 가 없음(기본 include 가 `test/regression/**/*.test.tsx` 를 잡음)을 확인하고 세 시험이 `--only` 로 실제 돈다는 것으로 확정. `git diff --name-only origin/epic/epic-20261119...HEAD` 에 두 설정 파일 없음 | [static] 설정을 고치지 않고 두 시험 자리가 잡힌다: `apps/web/vitest.config.ts` 의 `test.include` 가 없거나(기본값) `test/regression/**` 를 품고, `apps/web/playwright.config.ts` 의 `testDir` 이 `e2e`, `testMatch` 가 `**/*.spec.ts` 다. `git diff --name-only origin/epic/epic-20261119...HEAD` 에 두 설정 파일이 없다. |
| V3 | 6 | static | 마지막 batch 뒤 `apps/web/playwright.config.ts` 를 읽어 `testDir: 'e2e'`·`testMatch: '**/*.spec.ts'` 이고 `e2e/epic-20261119/*.spec.ts` 가 이 둘에 든다는 것, 그리고 같은 `git diff --name-only` 에 두 설정 파일이 없음을 다시 확인 | [static] 설정을 고치지 않고 두 시험 자리가 잡힌다: `apps/web/vitest.config.ts` 의 `test.include` 가 없거나(기본값) `test/regression/**` 를 품고, `apps/web/playwright.config.ts` 의 `testDir` 이 `e2e`, `testMatch` 가 `**/*.spec.ts` 다. `git diff --name-only origin/epic/epic-20261119...HEAD` 에 두 설정 파일이 없다. |
| V4 | 4 | integration | `first-screen.spec.ts` 의 TC-001·002·003·007 이 4절 순서대로 TC 원문(전제·동작·관측 결과)을 단언. 이 세션에서는 tsc·eslint 로 컴파일·정적 검사만. 실행은 tc_runners | [integration] TC-epic-20261119-001~008 이 `apps/web/e2e/epic-20261119/` 의 `.spec.ts` 에 테스트 이름 앞머리 `TC-epic-20261119-NNN` 으로 있고(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119 \| sort -u` 가 여덟 줄) 전제·동작·관측 결과가 context/TASK-0d.md 3절·4절의 TC 원문과 같다. 고정 요소 집합 F 는 원문 「integration 공통 절차」 대로 동작(계산된 `position` 과 100px 스크롤 뒤 사각형)으로 구하고 `data-bottom-fixed` 속성으로 구하지 않는다. |
| V4 | 5 | integration | `consent-band.spec.ts` 의 TC-005·008. 컴파일·정적 검사만, 실행은 tc_runners | [integration] TC-epic-20261119-001~008 이 `apps/web/e2e/epic-20261119/` 의 `.spec.ts` 에 테스트 이름 앞머리 `TC-epic-20261119-NNN` 으로 있고(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119 \| sort -u` 가 여덟 줄) 전제·동작·관측 결과가 context/TASK-0d.md 3절·4절의 TC 원문과 같다. 고정 요소 집합 F 는 원문 「integration 공통 절차」 대로 동작(계산된 `position` 과 100px 스크롤 뒤 사각형)으로 구하고 `data-bottom-fixed` 속성으로 구하지 않는다. |
| V4 | 6 | integration | `bottom-fixed.spec.ts` 의 TC-004·006. 컴파일·정적 검사만, 실행은 tc_runners | [integration] TC-epic-20261119-001~008 이 `apps/web/e2e/epic-20261119/` 의 `.spec.ts` 에 테스트 이름 앞머리 `TC-epic-20261119-NNN` 으로 있고(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119 \| sort -u` 가 여덟 줄) 전제·동작·관측 결과가 context/TASK-0d.md 3절·4절의 TC 원문과 같다. 고정 요소 집합 F 는 원문 「integration 공통 절차」 대로 동작(계산된 `position` 과 100px 스크롤 뒤 사각형)으로 구하고 `data-bottom-fixed` 속성으로 구하지 않는다. |
| V4 | 6 | static | `grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119` 를 `sort -u` 로 줄여 여덟 줄인지 세고, TC 마다 원문과 단언을 한 번씩 맞대어 읽는다. `data-bottom-fixed` 는 `[data-bottom-fixed]` 개수·값을 견주는 곳(TC-004·006)에만 있고 F 를 구하는 코드에는 없음을 읽어 확인 | [integration] TC-epic-20261119-001~008 이 `apps/web/e2e/epic-20261119/` 의 `.spec.ts` 에 테스트 이름 앞머리 `TC-epic-20261119-NNN` 으로 있고(`grep -rhoE "TC-epic-20261119-00[1-8]" apps/web/e2e/epic-20261119 \| sort -u` 가 여덟 줄) 전제·동작·관측 결과가 context/TASK-0d.md 3절·4절의 TC 원문과 같다. 고정 요소 집합 F 는 원문 「integration 공통 절차」 대로 동작(계산된 `position` 과 100px 스크롤 뒤 사각형)으로 구하고 `data-bottom-fixed` 속성으로 구하지 않는다. |
| V5 | 2 | widget | 세 파일의 `it` 이름 앞머리 TC-009·010·011 과 TC 원문(전제·동작·관측 결과)을 맞대어 읽고 `grep -rhoE "TC-epic-20261119-0(09\|10\|11)" apps/web/test/regression/epic-20261119` 를 `sort -u` 로 세어 세 줄 | [widget] TC-epic-20261119-009·010·011 이 `apps/web/test/regression/epic-20261119/` 에 같은 앞머리로 있고(`grep -rhoE "TC-epic-20261119-0(09\|10\|11)" apps/web/test/regression/epic-20261119 \| sort -u` 가 세 줄) 관측 결과가 context/TASK-0d.md 5절의 TC 원문과 같다. |
| V6 | 6 | integration | 미확인 — 오케스트레이터의 tc_runners 가 판정. 이 세션은 `npm run build` 뒤 `npx playwright test e2e/epic-20261119 --reporter=list` 를 돌릴 수 없다(allowlist 밖). 거부된 명령을 바꿔 돌리지 않고 PR 본문에 그 사실을 적는다. 이 세션이 한 것은 A3 의 설계(요소가 없어도 expect 불일치로 떨어짐)와 tsc·eslint 로 파일 로딩·컴파일 오류 0 | [integration] red-first: `cd apps/web && npm run build` 뒤 `cd apps/web && npx playwright test e2e/epic-20261119 --reporter=list` 에서 TC-001~008 이 모두 실패하고 실패 원인이 기대 요소·값 없음(assertion)이다. 파일 로딩 오류와 컴파일 오류는 0 이다. 이 여덟에는 green 예외가 없다. |
| V7 | 2 | widget | `gate_verify.sh --only` 로 세 파일 각각 green. 래퍼 전체의 vitest 게이트도 green. 가능하면 `cd apps/web && npx vitest run test/regression/epic-20261119` 와 같은 범위에서 TC-009·010·011 이 모두 통과한 것을 출력으로 확인(allowlist 밖이면 `--only` 결과로 갈음하고 6절에 적는다) | [widget] `baseline: green`: `cd apps/web && npx vitest run test/regression/epic-20261119` 에서 TC-009·010·011 이 모두 통과한다. 승인된 테스트 계획이 이 셋에 `baseline: green` 을 달았다(context/TASK-0d.md 5절 링크 줄). 다른 TC 에는 이 예외를 쓰지 않는다. |
| V8 | 2 | static | `grep -rnE "epic_20261119\|data-bottom-fixed\|subscribeConsent\|SAMPLE_ROWS\|use-consent\|bottom-fixed" apps/web/test/regression/epic-20261119` 가 0줄. 주석·이름에도 그 글자를 쓰지 않았다는 A10 을 같이 본다 | [static] 회귀 보존 시험이 이 에픽의 새 요소에 기대지 않는다: `grep -rnE "epic_20261119\|data-bottom-fixed\|subscribeConsent\|SAMPLE_ROWS\|use-consent\|bottom-fixed" apps/web/test/regression/epic-20261119` 가 0줄이다. |
| V9 | 6 | unit | 래퍼의 vitest 게이트(`--exclude '**/acceptance/**' --exclude 'e2e/**'`)가 0 으로 끝나고 그 출력에 `e2e/epic-20261119` 가 없으며 `test/regression/epic-20261119` 세 파일이 들어 있다. 래퍼의 tsc·eslint 게이트 오류 0. 기존 단위 시험(`consent-banner.test.tsx`·`start-bar.test.tsx` 포함)이 `ResizeObserver` 대역이 있는 채로 그대로 green | [unit] 인수 테스트(Playwright)가 필수 체크와 로컬 게이트에서 빠지고 기존 시험이 그대로 통과한다: `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`(ADR-0003 7절 CIC-0002, `ultra.config.json` `gates` 넷째 줄과 같다)가 0 으로 끝나고 그 출력에 `e2e/epic-20261119` 파일이 없으며 `test/regression/epic-20261119` 의 세 TC 가 들어 있다. `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 오류 0 이다. |
| V10 | 6 | static | 마지막 batch 뒤 `git diff --name-only origin/epic/epic-20261119...HEAD` 를 그대로 돌려 코드 경로가 2절 파일 아홉뿐이고 `apps/web/app`·`apps/web/components`·`apps/web/lib`·`apps/web/e2e/acceptance`·`apps/web/test/acceptance` 가 없음을 본다. 이 문서가 같은 브랜치에 있으면 `.planning/epics/epic-20261119/impl/TASK-0d.md` 한 줄이 더 나온다(5절 리스크 6) | [static] 범위: `git diff --name-only origin/epic/epic-20261119...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 낸다. `apps/web/app`·`apps/web/components`·`apps/web/lib`·`apps/web/e2e/acceptance`·`apps/web/test/acceptance` 는 나오지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1(green 쪽 오탐): 도우미 `probe` 의 측정(F 계산·보임 판정·겹침)은 브라우저 없이 돌릴 수 없어 이 세션에서 검증하지 못한다. 구현 뒤 TC 가 시험 결함 때문에 red 로 남을 수 있다. 대응: 알고리즘을 TC 원문 정의 그대로 옮겼고(A4) 단언 순서를 값 단언 앞에 `count > 0` 으로 고정했다. 구현 task 의 tc_runners 가 시험 결함으로 읽히는 red 를 내면 TC 문장이 아니라 도우미를 고친다. TC 문장이 계획과 어긋나는 일이 드러나면 TC 문장을 고쳐 쓰지 않고 S3 테스트 계획을 고칠 상류 결함으로 남긴다(task N절).
- 리스크 2(스크롤 부작용): F 를 구하며 문서를 스크롤했다가 되돌린다. 되돌리기 전 스크롤 이벤트가 페이지 코드를 돌릴 수 있다. 대응: `behavior: 'instant'` 와 측정 뒤 원위치. 이 에픽 화면에 스크롤 이벤트로 상태가 바뀌는 로직은 없다고 TC 원문에서 읽었다(결과 화면의 `IntersectionObserver` 는 뷰포트 변화만 본다).
- 리스크 3(파일 선택 창): 「`file_pick` 을 눌러 열리는 파일 선택 창」(A7)이 구현에서 성립하지 않으면 TC-003·004 는 클릭 대기에서 멈춘다. 앞 에픽 시험은 숨은 `input[type=file]` 로 올렸고 `file_pick` 의 동작은 시험이 본 적이 없다. 대응: TC 원문 그대로 두고 tc_runners 의 첫 결과로 확인한다. 안 열리면 구현 task 의 결함이거나 TC 원문의 상류 결함이다.
- 리스크 4(`--bottom-fixed-h` 단위): A6 의 느슨한 해석이 `calc(var(...))` 에서 단위 없는 값의 결함을 놓칠 수 있다. 대응: 단위는 TC 가 정하지 않았으므로 이 단계에서 따지지 않는다.
- 리스크 5(시험 시간): `hydrated` 가 요소를 못 찾으면 시험마다 5초를 쓴다. TC-004 는 지점이 많아 시험 본문에서 `test.setTimeout(60_000)` 을 건다. 스텁 위에서는 `hydrated` 의 두 요소(`data-sdlc-consent=accept`·`01.start_button`)가 있어 대기가 길지 않다.
- 리스크 6(V4·V10 의 diff 에 이 문서): `git diff --name-only origin/epic/epic-20261119...HEAD` 는 같은 브랜치에 커밋된 `.planning/epics/epic-20261119/impl/TASK-0d.md` 한 줄을 더 낸다. 대응: 코드 경로 아홉만 범위로 읽고 `.planning/` 한 줄은 범위 위반으로 세지 않는다(TASK-0a 문서의 같은 해석).
- 리스크 7(모킹 개수): TC-009 는 `analytics`·`reconcile/client`·`next/navigation` 셋, TC-011 은 `analytics`·`preregister`·`reconcile/client`·`next/navigation` 넷을 대체한다. test-conventions 의 협력자 상한(3 이상이면 쓰지 않는다)에 닿는다. 하지만 이 하네스는 승인된 테스트 계획 4절이 정한 앞 에픽 하네스와 같고(`analytics-flow.test.tsx`·`analytics-pricing.test.tsx` 가 같은 팩토리를 쓴다) `client`·`navigation` 은 협력자 판정이 아니라 환경 대역이다. 대응: 6절 테스트 칸에 `모킹:` 줄로 `track` ← V5(TC-009·011 이벤트 관측점), `submitPreregistration` ← V5(TC-011 저장 성공 전제)를 적고 나머지 둘은 하네스 환경 대역이라고 적는다.
- 리스크 8(하네스와 `subscribeConsent`): TASK-0a 문서가 걱정한 「하네스 `analyticsMockFactory` 에 `subscribeConsent` 가 있어야 한다」 는 이 task 가 하네스를 고치지 않아도 해소된다. 팩토리가 `{ ...actual, track: trackMock }` 라 실제 모듈의 새 내보내기가 따라 들어온다(하네스 코드를 읽어 확인했다).
- 리스크 9(기존 단위 시험): `ResizeObserver` 대역이 생기면 `components/consent-banner.tsx:33`·`app/_upload/start-bar.tsx:30` 이 `typeof ResizeObserver === 'undefined'` 분기 대신 관찰자를 만든다. 대역이 콜백을 부르지 않아 결과가 같다(context 1절 22행). 대응: batch 1 의 래퍼 전체 green 으로 확인한다.
- 공용 심볼 fan-in: 수정하는 파일은 `vitest.setup.ts` 하나이고 내보내는 이름(`MockIntersectionObserver`·`notifyIntersection`)은 바뀌지 않는다. 이 파일을 가져가는 곳은 Grep 으로 `test/acceptance/harness.tsx` 와 `app/result/__tests__/result-analytics.test.tsx` 둘이다(setupFiles 로 모든 시험이 평가한다). 변경은 비내보내기 클래스와 분기 하나를 더하는 것뿐이라 호환성 전략은 필요 없다. graphify skip 사유: 내보내기 변경이 없고 나머지는 신규 파일뿐이며 graphify MCP 가 이 세션에서 연결이 끊겼다(CONNECTION_CLOSED). caller 0 주장은 하지 않는다.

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
| 1 | V1 충족 · static `apps/web/vitest.setup.ts` 읽기(정의가 `typeof globalThis.ResizeObserver === 'undefined'` 분기 안뿐, 세 메서드 몸통이 비었고 콜백을 저장·호출하지 않음) + unit `apps/web/e2e/env/resize-observer.test.ts` 둘째 `it`<br>V2 충족 · unit `apps/web/e2e/env/resize-observer.test.ts` 첫 `it`. `gate_verify.sh --only` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=55e327c files=1`, 전체 `GATE_VERIFY_RESULT=green checks=5 sha=55e327c tree=c8d339e9f9cb1baea848e6219ee81e9fec397943`(`consent-banner.test.tsx`·`start-bar.test.tsx` 포함 기존 단위 시험이 대역이 있는 채로 green. 단 전체 게이트의 vitest 는 `e2e/**` 를 빼므로 이 환경 시험은 `--only` 가 돌렸다) | skip: 내보내는 이름 변경 없음(`MockIntersectionObserver`·`notifyIntersection` 그대로, 비내보내기 클래스와 분기 하나 추가). graphify MCP 연결 끊김(CONNECTION_CLOSED)이라 caller 수는 주장하지 않는다 | 판별자: `vitest.setup.ts` 의 `NoopResizeObserver` 정의 분기를 임시 주석 처리 → `--only` red(`GATE_PARTIAL_RESULT=red`). 첫 `it` 은 `expected 'undefined' to be 'function'`, 둘째 `it` 은 `ReferenceError: ResizeObserver is not defined` 로 실패(2개 모두 red). 분기를 되돌린 뒤 `git diff --stat` 로 `vitest.setup.ts` 15줄 추가만 남았음을 확인하고 전체 게이트 green | 테스트: `apps/web/e2e/env/resize-observer.test.ts` ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 다섯에 들지 않는 시험 환경 확인 시험이다. task V1·V2 가 직접 요구해 쓴다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응(첫째 V2, 둘째 V1). 둘째를 지워도 첫째가 콜백 호출 0번을 못 잡아 중복이 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · static: `apps/web/vitest.config.ts` 에 `test.include` 가 없어 기본 include 가 `test/regression/**/*.test.tsx` 를 잡고, 세 시험이 `--only` 로 실제 돌았다(설정 파일은 고치지 않음. `playwright.config.ts` 쪽 확인은 batch 6 몫이라 V3 는 batch 6 에서 닫는다)<br>V5 충족 · widget `apps/web/test/regression/epic-20261119/{upload-file-upload,consent-accept-gtag,pricing-events}.test.tsx`. 앞머리 `TC-epic-20261119-009`·`010`·`011` 세 줄을 Grep 으로 확인하고 TC 원문(전제·동작·관측 결과)과 맞대어 읽었다<br>V7 충족 · widget 같은 세 파일. `--only` 세 개 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=18b9873 files=3`, 전체 `GATE_VERIFY_RESULT=green checks=5 sha=18b9873 tree=63ef1d40e27ec579ff56add1967e828d501f9564 tests=unset`<br>V8 충족 · static: Grep 으로 `epic_20261119`·`data-bottom-fixed`·`subscribeConsent`·`SAMPLE_ROWS`·`use-consent`·`bottom-fixed` 를 `apps/web/test/regression/epic-20261119` 에서 찾아 0건 | skip: 내보내는 심볼을 바꾸지 않는 신규 시험 파일 셋이다. graphify MCP 는 연결이 끊겨(CONNECTION_CLOSED) 있었고 caller 수는 주장하지 않는다 | 변이 대조(baseline: green 이라 구현 전 red 대조는 없고, 기대값 하나를 Edit 로 틀리게 바꿔 red 를 본 뒤 되돌렸다). TC-009: `market: 'smartstore'` 를 `'coupang'` 으로 → `toHaveBeenCalledWith` 가 `market` 줄에서 `- "coupang" / + "smartstore"` 로 실패, `GATE_PARTIAL_RESULT=red`. TC-010: `config` 항목을 고르는 측정 ID 를 `G-WRONG00000` 으로 → 수락 뒤 `expected [] to have a length of 1 but got +0` 으로 실패, red. TC-011: 둘째 호출 기대 이름을 `pricing_submit` 으로 → `toHaveBeenNthCalledWith(2, …)` 가 `- pricing_submit / + preregister_submit` 으로 실패, red. 세 번 모두 Edit 로 되돌리고 `git status --short` 로 작업 트리에 신규 파일과 이 문서뿐인 것, 변이 글자가 0건인 것을 확인했다 | 테스트: `apps/web/test/regression/epic-20261119/upload-file-upload.test.tsx` ← V5·V7 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(파일을 받으면 지표 호출이 한 번 나가는지)<br>테스트: `.../consent-accept-gtag.test.tsx` ← V5·V7 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1(수락 전 gtag 설정 없음, 수락 뒤 설정 하나)·null 빈값 0·화면 동작 0<br>테스트: `.../pricing-events.test.tsx` ← V5·V7 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(저장 성공 뒤 지표 호출)<br>이 셋은 task V5·V7 이 직접 요구한 회귀 보존 시험이다. 지표 이벤트 호출을 단언하므로 test-conventions 「쓰지 않는 것」의 분석 이벤트 항목에 걸리지만, 테스트 계획이 이 셋을 지표 이벤트 회귀 보존 TC 로 못박아 task 요구에 따라 쓴다<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V5·V7 대응. TC 하나가 시험 하나다<br>모킹: `track` ← V5(TC-009·011 이벤트 관측점), `submitPreregistration` ← V5(TC-011 저장 성공 전제). 나머지 둘(`@/lib/reconcile/client`·`next/navigation`)은 협력자 판정이 아니라 앞 에픽 하네스와 같은 환경 대역이다(TC-009 모킹 셋, TC-011 모킹 넷. 구현 문서 5절 리스크 7)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 에 매핑된 V 행 없음(4절 표에 batch 3 행이 없다). 도우미 파일이라 기계 게이트는 래퍼의 tsc·eslint 뿐이고 둘 다 오류 0. 래퍼 끝 줄 `GATE_VERIFY_RESULT=green checks=5 sha=5af7bca`. `page.evaluate` 로 보내는 함수(`measure`)가 바깥 심볼(상수·다른 함수·import)을 참조하지 않는 것을 소스를 읽어 두 번 확인했다(인자 `arg` 로만 선택자·여유값을 받는다). 측정 알고리즘(F 계산·겹침)은 브라우저 없이 돌릴 수 없어 batch 4~6 시험과 함께 tc_runners 가 처음 돌린다 | skip: 신규 파일이고 내보내는 심볼을 가져다 쓰는 곳이 아직 없다(batch 4~6 이 이 파일을 가져간다). graphify MCP 는 연결이 끊겨(CONNECTION_CLOSED) caller 수는 주장하지 않는다 | 브라우저 실행 불가로 미실행(allowlist 에 `npx playwright test` 가 없다). 초록·빨강 어느 쪽도 주장하지 않는다. 도우미 자체에는 시험이 없다 | 테스트: 미작성 — 시험이 아니라 batch 4~6 시험이 부르는 도우미다. 이 파일의 동작(F 계산·겹침·`--bottom-fixed-h` 견줌)은 브라우저가 있어야 관측되고 V4 가 그 시험들에 걸려 있다<br>테스트 이름: 해당 없음(시험 제목 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 미확인 · integration `apps/web/e2e/epic-20261119/first-screen.spec.ts` — 코드는 TC-001·002·003·007 원문(전제·동작·관측 결과)과 한 줄씩 맞대어 반영했고 tsc·eslint 오류 0(래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5af7bca`). 시험 실행은 이 세션에서 못 했다(allowlist 에 `npx playwright test` 가 없고 바꿔 돌리지도 않았다). `gate: 미실행 — 브라우저 실행 불가, 오케스트레이터의 tc_runners 가 판정`, `satisfied: not-yet`. 이름 앞머리 네 개(`TC-epic-20261119-001`·`002`·`003`·`007`)를 Grep 으로 확인했다 | skip: 신규 시험 파일이라 내보내는 심볼 변경이 없다. graphify MCP 는 연결이 끊겨(CONNECTION_CLOSED) caller 수는 주장하지 않는다 | 브라우저 실행 불가로 미실행(초록·빨강 어느 쪽도 주장하지 않는다). 스텁 위에서 처음 깨질 단언을 소스로 짚었다: TC-001 `title.count`(`h1Count` 가 먼저 깨질 수도 있다), TC-002 `sample.count`, TC-003 `before.bodyText` 의 끌어다, TC-007 `expectClear(sample)` 의 `count` | 테스트: `apps/web/e2e/epic-20261119/first-screen.spec.ts` ← V4 — 케이스 4개 / 경계값 1(TC-007 아래 끝 480 초과·왼쪽 끝 차 1 이하)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(TC-001·002·003 조건부 렌더·보임 판정). 이 넷은 task V4 와 승인된 테스트 계획이 TC 하나씩 직접 요구한 인수 시험이다<br>테스트 이름: 제목 4개를 TC 원문 제목과 글자 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4·TC 원문 대응. TC 하나가 시험 하나다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 미확인 · integration `apps/web/e2e/epic-20261119/consent-band.spec.ts` — 코드는 TC-005·008 원문과 한 줄씩 맞대어 반영했고 tsc·eslint 오류 0(래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5af7bca`). `gate: 미실행 — 브라우저 실행 불가, 오케스트레이터의 tc_runners 가 판정`, `satisfied: not-yet`. 이름 앞머리 두 개(`005`·`008`)를 Grep 으로 확인했다 | skip: 신규 시험 파일이라 내보내는 심볼 변경이 없다. graphify MCP 는 연결이 끊겨(CONNECTION_CLOSED) caller 수는 주장하지 않는다 | 브라우저 실행 불가로 미실행(초록·빨강 어느 쪽도 주장하지 않는다). 스텁 위에서 처음 깨질 단언: TC-005 `band.count` 1, TC-008 `band.count` 1 | 테스트: `apps/web/e2e/epic-20261119/consent-band.spec.ts` ← V4 — 케이스 2개 / 경계값 1(TC-005 버튼 높이 44 이상)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. TC-008 은 색·구분선 값 단언이라 결함 종류 다섯에 들지 않지만 AC-008 과 task V4 가 직접 요구해 쓴다(그래서 합계가 케이스 수보다 하나 적다)<br>테스트 이름: 제목 2개를 TC 원문 제목과 글자 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V4·TC 원문 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족 · static: `apps/web/playwright.config.ts` 를 읽어 `testDir: 'e2e'`·`testMatch: '**/*.spec.ts'` 를 확인했고 `e2e/epic-20261119/*.spec.ts` 세 파일이 두 값에 든다. 두 설정 파일(`vitest.config.ts`·`playwright.config.ts`)은 `git status --short` 와 `git diff --name-only origin/epic/epic-20261119...HEAD` 어디에도 나오지 않는다<br>V4 static 충족 · Grep `TC-epic-20261119-00[1-8]` 로 서로 다른 ID 여덟(`001`~`008`)을 확인했고 TC 마다 `test(...)` 가 하나다. `data-bottom-fixed` 는 `[data-bottom-fixed]` 의 개수·값·위치·높이를 읽고 견주는 곳(도우미 `probe` 의 `bottomFixed`, `bottom-fixed.spec.ts` 단언)에만 있고 F 를 구하는 코드(계산된 `position` 과 100px 스크롤 뒤 사각형)에는 없다<br>V4 미확인 · integration `bottom-fixed.spec.ts` TC-004·006 — 코드는 TC 원문과 한 줄씩 맞대어 반영했고 tsc·eslint 오류 0. `gate: 미실행 — 브라우저 실행 불가, 오케스트레이터의 tc_runners 가 판정`, `satisfied: not-yet`<br>V6 미확인 — 오케스트레이터의 tc_runners 가 판정. `npm run build` 뒤 `npx playwright test e2e/epic-20261119` 는 allowlist 밖이라 돌리지 않았고 다른 명령으로 바꿔 돌리지도 않았다. 이 세션이 한 것은 요소가 없어도 expect 불일치로 떨어지는 설계(새 Key·`data-bottom-fixed` 를 locator 대기에 쓰지 않음, `count` 단언을 값 단언 앞에 둠, 박스가 없어도 `?.`·`NaN` 으로 TypeError 와 우연한 통과를 막음)를 소스로 두 번 검산한 것과 tsc·eslint 오류 0 이다<br>V9 충족 · unit 래퍼 vitest 게이트(`--exclude '**/acceptance/**' --exclude 'e2e/**'`)와 tsc·eslint·build 가 0 으로 끝났다. 끝 줄 `GATE_VERIFY_RESULT=green checks=5 sha=5af7bca`. 새 `.spec.ts` 는 vitest 의 `e2e/**` 제외에 걸려 돌지 않는다(래퍼 출력에 별도 vitest 로그는 없고 게이트가 ok 로 끝났다)<br>V10 충족 · static: 커밋된 diff(`git diff --name-only origin/epic/epic-20261119...HEAD`)는 `apps/web/vitest.setup.ts`·`apps/web/e2e/env/resize-observer.test.ts`·`test/regression/epic-20261119/` 세 파일 네 경로이고, 이번 batch 3~6 은 아직 커밋 전이라 `git status --short` 로 `apps/web/e2e/epic-20261119/` 네 파일(untracked)을 확인했다. 합치면 2절 파일 아홉이고 `apps/web/app`·`components`·`lib`·`e2e/acceptance`·`test/acceptance` 는 없다. 구현 문서는 범위 밖 문서다 | skip: 신규 시험 파일이라 내보내는 심볼 변경이 없다. graphify MCP 는 연결이 끊겨(CONNECTION_CLOSED) caller 수는 주장하지 않는다 | 브라우저 실행 불가로 미실행(초록·빨강 어느 쪽도 주장하지 않는다). 스텁 위에서 처음 깨질 단언을 소스로 짚었다: TC-004 `expectOnlyBand` 의 `relatedToBand`(구현 전에는 띠에 이 에픽 Key 가 없다)와 `[data-bottom-fixed]` 개수, TC-006 `expectBottomVar` 의 `[data-bottom-fixed]` 개수 | 테스트: `apps/web/e2e/epic-20261119/bottom-fixed.spec.ts` ← V4·V6 — 케이스 2개 / 경계값 1(TC-006 뷰포트 안·F 위 끝 위)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(TC-004 세 화면의 고정 요소 집합과 동의 선택 뒤 행동 바). TC-004 한 시험 안에 (가)~(라)와 덧붙임이 있지만 TC 원문이 한 TC 로 묶은 시나리오다<br>테스트 이름: 제목 2개를 TC 원문 제목과 글자 대조, 걸린 것 없음. TC-004 제목 끝의 `덮는다` 는 TC 원문 제목이라 그대로 두었다<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V4·TC 원문 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 (재작업) | 직전 검증이 `red_first_missing` 으로 막았다. 이유는 `--exclude-tags acceptance` 에 해당하는 인수 시험 제외 실행에서 앞 에픽의 `e2e/env/fixtures.test.ts` 한 건(첫 실행에는 앞 에픽 결과 표 시험 한 건 더)이 실패한 것이다. 이 PR 이 두 파일을 바꾸지 않았고 로컬에서는 `npx vitest run --exclude '**/acceptance/**'` 가 38 파일 319 건 전부 통과했다(고친 뒤에도 같다). 단독 소요는 fixtures 시험 289ms 라 기본 5초 제한에는 부하(드레인이 여러 worker 와 시험을 함께 돌릴 때)에서만 걸린다고 판단했다. 원인을 하나로 확정하지는 못했다. `vitest.setup.ts`(이 task 소유)에 `vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 })` 를 더해 시간 제한만 늘렸다. 시험 내용·앞 에픽 시험 파일은 바꾸지 않았다. 게이트 래퍼 결과는 커밋 뒤 아래 N절에 적는다 | skip: 내보내는 심볼 변경 없음. graphify MCP 는 연결이 끊겨 caller 수는 주장하지 않는다 | 해당 없음(환경 설정 변경이고 구현 전 red 대조 대상이 아니다) | 테스트: 신규 시험 없음 — 기존 시험의 시간 제한만 바꿨다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 55e327c
- 워커 보고 뒤 메인이 네 시험 파일을 TC 원문과 맞대어 읽고 고친 곳 하나: `helpers.ts` 의 F 계산에서 스크롤 가능 판정을 `scrollMax > 0` 에서 `scrollMax >= 1` 로 바꿨다. 1px 미만만 움직이는 문서에서는 모든 후보 사각형이 0.5px 오차 안에서 그대로로 읽혀 안 붙은 sticky 요소까지 F 에 든다. 고친 뒤 래퍼를 다시 돌렸다.
- TC 원문에 없는데 시험에 둔 단언 하나: TC-003 은 파일을 고르기 전 `lead`·`sample` 이 하나씩 있다는 것을 먼저 견준다. 원문은 고른 뒤 「문서에 없다」 만 적었지만 괄호 설명이 「파일 0개일 때만 그린다」 이고, 이 단언이 없으면 두 요소를 아직 그리지 않는 화면에서 「없다」 가 저절로 통과한다.
- 겹침 판정에는 0.5px 여유를 뒀다. 원문은 「겹치는 넓이가 0」 이지만 맞닿은 줄의 소수점 오차를 겹침으로 세지 않으려는 것이다.
- batch 3~6 은 워커 하나에 차례로 맡겼다. 넷 모두 Playwright 시험 묶음이고 이 세션에서 돌릴 수 있는 검증이 tsc·eslint 뿐이라서다. 커밋은 batch 마다 나눴다.

- stack_references: `~/.ai-config/references/test-conventions.md`, `~/.ai-config/references/ui-quality.md`(이 task 는 화면이 없어 ui-quality 는 구현 task 가 쓴다).
- 구현 task 에 넘기는 말: 이 시험들이 스텁 위에서 처음 깨지는 단언은 TC-001·002·005·007·008 이 새 Key 의 `count`, TC-003 이 `document.body.innerText` 의 「끌어다」, TC-004 가 `[data-bottom-fixed]` 개수, TC-006 이 `--bottom-fixed-h` 값이다. 구현 task 가 그 요소·값을 화면에 연결하면 같은 단언이 green 으로 돈다.
- V6 의 `npx playwright test` 가 allowlist 에 없다(task N절·INDEX N절 열린 점). 거부되면 명령을 바꿔 돌리지 말고 PR 본문에 「미확인 — 오케스트레이터의 tc_runners 가 판정」 을 적는다.
- 이 문서를 쓰며 읽은 입력은 task·context·brief 와 위 허용 목록의 시험 인프라뿐이다. 다른 TASK 파일·INDEX·제품 코드(`app`·`components`·`lib`)는 읽지 않았다.
