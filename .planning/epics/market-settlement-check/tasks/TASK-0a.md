<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-0a
kind: scaffold
owner_function: engineer
risk: medium
deps: []
decided-by: [ADR-0001, ADR-0002]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-0a-510c1e23a88d
---

# TASK-0a: apps/web 앱 골격과 공개 API 스텁

## 1. 목적

ADR-0001·ADR-0002 6절의 공개 API 를 시그니처 그대로, 타입 기본값을 돌려주는 스텁으로 만든다. QA 가 이 스텁만 보고 인수 테스트(TASK-0b)를 쓰고, 인프라가 이 앱으로 CI(TASK-0c)를 건다.

- 연결되는 brief 능력 (Capability): 승인된 S3 설계(ADR-0001 정적 내보내기 Next.js 앱, ADR-0002 마켓 규칙표)의 코드 자리
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. `apps/web` 이 타입 검사·린트·정적 빌드를 통과하고 인수 테스트가 import 할 이름이 모두 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/package.json`·`package-lock.json`(Next.js App Router, React, Tailwind, shadcn/ui 의존성, SheetJS 는 cdn.sheetjs.com tarball 판 고정, `firebase`. devDependencies 에 typescript·eslint·vitest·@vitejs/plugin-react·jsdom·@testing-library/react·@testing-library/user-event·@testing-library/jest-dom·@playwright/test·firebase-tools·정적 서버(serve 등))
  - `apps/web/tsconfig.json`(`@/` → `apps/web/` 경로 별칭), `apps/web/next.config.ts`(`output: 'export'`, `env` 로 `GA4_MEASUREMENT_ID`·`PREREGISTER_EMULATOR_HOST`·`SDLC_SITE_URL` 전달), eslint 설정, `.gitignore`(`out/`·`.next/`·`node_modules/`·리포트 JSON)
  - context/TASK-0a.md 의 6절 파일 전부: `lib/reconcile/{types,read,intake,reconcile,csv,worker-protocol,reconcile.worker,client,rules,detect,values,classify}.ts`, `lib/session/reconcile-session.tsx`, `lib/analytics.ts`, `lib/preregister.ts`, `components/consent-banner.tsx`, `app/{layout,page}.tsx`, `app/result/page.tsx`, `app/pricing/page.tsx`, `app/sitemap.ts`, `app/robots.ts`, `public/llms.txt`
  - 저장소 루트 `firestore.rules`(모두 거부하는 스텁)
- 명시적 제외 (non-goals): 실제 동작(파일 읽기·대조·화면·이벤트·사전 등록). 테스트 파일과 테스트 설정(`vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`, TASK-0b·0d QA 몫). CI workflow·`ultra.config.json`·`firebase.json`(TASK-0c 인프라 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음(새 앱). 저장소 루트 `README.md` 는 건드리지 않는다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: SheetJS tarball 주소(cdn.sheetjs.com 의 지금 판). Node 24(2026-11-06 Node 22 에서 올림. firebase 13 이 24.12 이상을 요구한다. PR #3).

## 4. 검증 기준

- [ ] V1: [static] `cd apps/web && npm ci && npx tsc --noEmit` 이 오류 0 으로 끝난다.
- [ ] V2: [static] `cd apps/web && npx eslint .` 이 위반 0 으로 끝난다.
- [ ] V3: [static] `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공하고 `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt` 가 참이다(CIC-0001 의 산출물 확인이 진입 웨이브부터 green 이도록 `sitemap.ts`·`robots.ts`·`llms.txt` 도 스텁으로 둔다).
- [ ] V4: context/TASK-0a.md 「6절 시그니처」 의 내보내는 이름이 모두 그 경로에 그 이름과 타입으로 있다. 함수 몸통은 타입 기본값(빈 배열·빈 문자열·0·null·false·빈 객체, 판별 유니온은 첫 갈래)만 돌려주고 규칙 로직이 없다. 상수(`MAX_FILE_BYTES`·`MAX_ORDER_FILES`·`MAX_SETTLEMENT_FILES`·`CONSENT_STORAGE_KEY`·`PREREGISTER_COLLECTION`·`PREREGISTER_TIMEOUT_MS`·`DIFF_CATEGORIES`·`CATEGORY_LABELS`·`REQUIRED_*_FIELDS`·`CSV_HEADERS`·`EMAIL_PATTERN`)는 ADR 주석 값 그대로다.
- [ ] V5: 페이지 넷(`/`·`/result`·`/pricing`·레이아웃)은 빈 `<main>` 만 그리고 `data-ux-key` 요소를 하나도 두지 않는다(`grep -r "data-ux-key" apps/web/app apps/web/components` 0건). 인수 테스트가 스텁 대상에서 assertion 으로 실패하게 하려는 것이다.
- [ ] V6: `firestore.rules` 가 `rules_version = '2'` 이고 모든 경로의 read·write 를 거부한다. `apps/web/package-lock.json` 이 커밋돼 있고 `xlsx` 가 cdn.sheetjs.com tarball 주소로 고정돼 있다.

## N. Notes

- 시그니처 원문과 스텁 규칙은 context/TASK-0a.md 에 옮겼다. 시그니처를 바꿔야 하면 멈추고 상류 결함으로 남긴다(S3 ADR 수정).
- 테스트 도구 devDependencies 를 이 task 의 `package.json` 에 넣는 것은 `package.json` 이 엔지니어 소유일 것으로 본 가정이다(Product `pipeline.yaml` 의 `owns` 를 이 입력으로 확인하지 못했다). QA 가 도구를 더해야 하면 TASK-0d 가 그 줄을 요청한다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md

### blocked 사유 (2026-11-05)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #1 · head f660cb2 · scope: {"foreign": [{"path": ".planning/ultra-logs/market-settlement-check-worker98872.log", "repo": "source"}], "git_only": [], "own": [".planning/epics/market-settlement-check/impl/TASK-0a.md"], "partial": false, "paths": 34, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "apps/web/tsconfig.json", "repo": "source"}]} · 검증: sdlc_task_verify (2026-11-05)

### blocked 사유 (2026-11-06)

멈춘 이유: PR 의 CI 필수 체크가 green 이 아니거나 필수 체크가 하나도 없다 (`ci_red`)
재개 조건: CI 를 green 으로 돌리거나 필수 체크를 마련한 뒤(브랜치 보호 적용은 ci_required.py 출력. 보호를 걸 수 없으면 PR head 의 workflow 에 acceptance 밖 job 이 있어야 한다) todo 로 되돌린다
근거: PR #1 · head f660cb2 · ci: {"buckets": {}, "excluded": [], "ref": "f660cb2690088bf80375e27f0d72b3eefe34cc78", "required": 0, "required_source": "workflow", "why": "필수 체크가 하나도 없다(브랜치 보호가 없고 PR head 의 workflow 에도 없다)"} · 검증: sdlc_task_verify (2026-11-06)

### blocked 사유 (2026-11-06)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #1 · head f660cb2 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "30d73c4c843f4e27ac0d87a5770da50bcb2135fabd74465e5a67590111810479", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/4dbdb7e69055"], "survivors": ["TASK-market-settlement-check-0a|bui… · 검증: sdlc_task_verify (2026-11-06)
