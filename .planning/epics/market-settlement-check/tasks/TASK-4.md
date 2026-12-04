<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-4
kind: impl
owner_function: engineer
risk: high
deps: [TASK-0m, TASK-3]
implements: [REQ-market-settlement-check-014, REQ-market-settlement-check-015, UX-market-settlement-check-03]
tested-by: [TC-market-settlement-check-030, TC-market-settlement-check-031, TC-market-settlement-check-032, TC-market-settlement-check-033, TC-market-settlement-check-045]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
  - .planning/epics/market-settlement-check/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
evidence: verify-market-settlement-check-TASK-4-fe68c88d628b
---

# TASK-4: 가격 안내·사전 등록 화면(UX-03)과 Firestore 규칙

## 1. 목적

`/pricing` 에 월 9,900원과 출시 전·결제 없음 문장을 보이고, 이메일과 수집 동의를 검사한 뒤 Firestore `preregistrations` 에 문서 하나를 만든다. 보안 규칙은 만들기만 허용한다.

- 연결되는 brief 능력 (Capability): UX-market-settlement-check-03, REQ-market-settlement-check-014(가격 안내), 015(사전 등록)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 셀러가 가격을 보고 이메일을 사전 등록하며, 실패하면 같은 이메일로 다시 시도할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/app/pricing/page.tsx` 와 그 부품, `apps/web/lib/preregister.ts`(`validatePreregistration`·`submitPreregistration`, `firebase/firestore/lite` `addDoc`, `/__/firebase/init.json` 에서 설정 받기, `PREREGISTER_EMULATOR_HOST` 면 에뮬레이터), 저장소 루트 `firestore.rules`
- 명시적 제외 (non-goals): 결과 화면과 「가격 보기」 링크(TASK-5). `pricing_view`·`preregister_submit` 이벤트(TASK-6). 운영 프로젝트 규칙 배포(S6 또는 사람, ADR-0001 N절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-3 의 레이아웃·테마·`components/ui/`. TC-001~007·009·011~014 가 green 그대로여야 한다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(공용 UI 부품·테마·레이아웃을 함께 쓴다)
- 외부 자원·결정: ADR-0001 2.3·2.4(context/TASK-4.md), UX-03 화면 명세(brief.md 5.3절)

## 4. 검증 기준

- [ ] V1: [integration] TC 030·031·032·033 이 green 이다(명령은 TASK-3 N절, 패턴 `TC-market-settlement-check-03[0-3]`). 에뮬레이터 `preregistrations` 에 성공 때만 1건이 생기고 입력 오류 때는 0건이다.
- [ ] V2: [widget] `cd apps/web && npx vitest run test/acceptance -t "TC-market-settlement-check-045"` 가 green 이다.
- [ ] V3: `firestore.rules` 가 `match /preregistrations/{id}` 에서 `create` 만 허용하고 필드가 `email`·`consent`·`createdAt`·`source` 넷뿐이며 `email` 이 254자 이하이고 `@` 와 도메인을 가진 문자열, `consent == true` 일 때만 받는다. `allow read, update, delete: if false;` 줄이 있고 다른 경로는 모두 거부한다(`grep -c "allow read, update, delete: if false" firestore.rules` 가 1, `grep -c "keys().hasOnly" firestore.rules` 가 1 이상). 에뮬레이터에 필드 다섯인 문서와 `consent: false` 문서를 REST 로 만들면 둘 다 403 이다(명령과 응답 코드를 구현 문서 6절에 남긴다).
- [ ] V4: Firebase 웹 설정과 측정 ID 가 코드에 적혀 있지 않다(`grep -rnE "apiKey|projectId:\s*'|G-[A-Z0-9]{6,}" apps/web/app apps/web/lib apps/web/components` 0건). 오프라인이면 바로, 아니면 `PREREGISTER_TIMEOUT_MS` 10초 안에 응답이 없을 때 `{ ok: false, error: 'network' }` 다.
- [ ] V5: UX-03 4절 Key 11개가 모두 `data-ux-key` 로 있고 보이는 문구가 UX-03 3절과 같다. `input` 은 이메일(`type=email`·`autocomplete=email`)과 동의 체크 둘뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 0 이다.
- [ ] V6: [static] `cd apps/web && npx tsc --noEmit && npx eslint . && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**' && SDLC_SITE_URL=https://ci.invalid npm run build` 가 성공한다.

## N. Notes

- 이메일은 앞뒤 공백을 지우고 소문자로 저장한다(ADR-0001 2.4). 이메일은 이벤트·로그에 싣지 않는다.
- 동의 라벨 옆 처리방침 링크는 S6 문서가 생긴 뒤 더한다(UX-03 N절). 이 task 는 넣지 않는다.
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md

### blocked 사유 (2026-11-10)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #9 · head 223244d · tests: {"assigned": ["TC-market-settlement-check-030", "TC-market-settlement-check-031", "TC-market-settlement-check-032", "TC-market-settlement-check-033", "TC-market-settlement-check-045"], "counts": {"TC-market-settlement-check-001": {"run": 1, "skipped": 0}, "TC-market-settlement-check-002": {"run": 1, "skipped": 0}, "TC-market-settlement-check-003": {"run": 1, "skipped": 0}, "TC-market-settlement-ch… · 검증: sdlc_task_verify (2026-11-10)

### blocked 사유 (2026-11-11)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 배정 TC 031~033 은 Firestore 에뮬레이터와 PREREGISTER_EMULATOR_HOST 빌드가 있어야 green 인데 task 검증의 playwright 실행(ultra.config.json 에 tc_runners 없음)은 둘 다 띄우지 않고 PR CI 는 결제 문제로 시작하지 못했다. 고칠 곳이 잠긴 시험 실행 환경(ultr · 세션 374cc908-5f56-4a62-a868-eb410cabefb4 · 기록: ultra_run_one (2026-11-11)

### 검토 지적 재작업 (2026-11-11)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #9 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #9 · head e3a4a4a · 검증: sdlc_task_verify (2026-11-11)
- F-1 · build-engineer-01 · 차단 · 문서결함
  task V3 는 "에뮬레이터에 필드 다섯인 문서와 consent: false 문서를 REST 로 만들면 둘 다 403 이다(명령과 응답 코드를 구현 문서 6절에 남긴다)" 를 요구한다. artifacts/head/.planning/epics/market-settlement-check/impl/TASK-4.md:124 (6절 batch 2 행) 은 "V3 integration(REST 403 둘) 미실행 ... satisfied: not-yet" 이고, :127 리뷰 반영 행도 "여전히 PR CI·사람 몫, 미실행", :156 N절도 "이 세션에서는 ... 돌리지 못했다" 이다. 6절 어디에도 200·403·403 응답 코드가 없다. firestore.rules:5-13 의 hasOnly·consent == true 는 글자로는 조건을 충족하지만 거절 경로는 에뮬레이터에서 한 번도 실행되지 않았고(firestore-rules.test.ts 는 규칙 파일을 정규식으로 읽는 대조일 뿐이다), 생산자 스스로 V3 를 not-yet 으로 적었다. risk:high 보안 규칙의 명시 요구가 빠졌다. N절 :153-155 의 세 명령을 에뮬레이터에서 돌려 응답 코드를 6절에 적으면 닫힌다.

### blocked 사유 (2026-11-11)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: 검토 지적 F-1(V3 의 에뮬레이터 REST 200·403·403 기록)은 맞는 지적인데 `npx firebase-tools emulators:exec` 와 `curl` 이 워커 allowlist 밖이라 거부됐고 PR #9 의 CI 세 체크도 2~3초 만에 fail 이라 응답 코드를 얻을 길이 없다 · 세션 6355d0b9-bcea-4231-a7e6-d803103df36d · 기록: ultra_run_one (2026-11-11)

### blocked 사유 (2026-11-11)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: 검토 지적 F-1(V3 에뮬레이터 REST 200·403·403 기록)은 맞는 지적인데 `npx firebase-tools emulators:exec` 가 여전히 거부된다. 더한 allowlist 규칙이 `cd apps/web && …` 꼴뿐이라 조각 단위 매칭에 걸리지 않고 맨 규칙 `Bash(npx firebase-tools emulator · 세션 da471283-ecea-4132-9ac8-371d83823f43 · 기록: ultra_run_one (2026-11-11)
