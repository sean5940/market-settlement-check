<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-8
kind: impl
owner_function: engineer
risk: low
deps: [TASK-0m, TASK-7]
derived: true
derived-reason: 웹 venture 바닥 법적 링크 기본 task(ADR-0026). 문서 자체는 S6 가 만들고 앱은 링크만 둔다(PRD 5절)
tested-by: [TC-market-settlement-check-041]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-8-e0bfbda73a58
---

# TASK-8: 바닥 법적 링크(/privacy·/operator)

## 1. 목적

첫 화면(그리고 세 화면 공통) 바닥에 개인정보처리방침 `/privacy` 와 운영자 정보 `/operator` 링크를 둔다. 두 페이지는 S6 가 배포 때 만든다.

- 연결되는 brief 능력 (Capability): S6 SEO 정적 검사의 법적 링크 조건(ADR-0026), 사전 등록 이메일 수집의 고지 자리
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 방문자가 어느 화면에서든 바닥에서 처리방침과 운영자 표기로 갈 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/app/layout.tsx` 또는 바닥 부품 `components/site-footer.tsx`
- 명시적 제외 (non-goals): `app/privacy/`·`app/operator/` 경로와 문서 내용(S6, ADR-0001 2.6). 운영자 이름·연락처 값(이 task 에 적지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): UX-01 아래 고정 바(「대조 시작」)를 바닥 링크가 가리지 않는다. 375px 가로 넘침 0(TC-041). 동의 배너 자리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-7(`layout.tsx` 를 함께 고친다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `cd apps/web && SDLC_SITE_URL=https://example.test npm run build && python3 ~/.ai-config/scripts/sdlc/seo_static.py out --base-url https://example.test --no-faq` 출력에 `legal_link_missing` 이 없고 ERROR 0 이다. `--base-url` 은 필수 인자이고 `--no-faq` 는 ADR-0001 2.6 이 FAQPage 를 두지 않기로 해서 붙인다(TASK-7 V1 과 같다).
- [ ] V2: `out/index.html`·pricing HTML·result HTML 에 `href="/privacy"` 와 `href="/operator"` 가 각각 1 이상 있다(`grep -c 'href="/privacy"' apps/web/out/index.html` 1 이상). 링크 글자는 「개인정보처리방침」·「운영자 정보」 다.
- [ ] V3: `test ! -e apps/web/app/privacy && test ! -e apps/web/app/operator` 가 참이고 코드에 운영자 이름·사업자 번호·주소 값이 없다.
- [ ] V4: [integration] TC-market-settlement-check-041 이 green 이다(바닥 링크를 더한 세 화면이 1280·375px 에서 넘치지 않는다). TASK-3~7 이 받은 integration TC(특히 아래 고정 바를 쓰는 001~007·009·011~013)가 green 그대로다(명령은 TASK-3 N절). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다.
- [ ] V5: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 가 성공한다.

## N. Notes

- 링크는 `next/link` 대신 일반 `<a>` 로 둔다. 정적 내보내기에 없는 경로를 미리 받으려다 콘솔 오류를 내지 않게 하려는 것이다(S6 스모크가 콘솔 오류 0 을 본다).
- 링크 글자는 승인된 화면 명세에 없는 문구다. 법정 문서 이름을 그대로 쓴다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
