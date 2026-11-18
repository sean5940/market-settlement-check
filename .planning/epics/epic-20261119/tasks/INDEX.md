<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119 — Task Index

## 1. 개요

승인된 lite spec(마감 결함 여섯)과 S3 설계(ADR-0003 아래 고정 요소 하나·높이 변수·첫 화면 머리 바와 결과 예시, UXDR-0002, 화면 셋)를 구현한다. 진입 웨이브는 스텁(TASK-0a), CI job 정의(TASK-0c), 테스트 실행 환경과 인수 테스트(TASK-0d, QA)이고 셋이 머지되면 TASK-0m 이 열린다. 구현은 아래 고정 요소(TASK-1) 다음에 첫 화면(TASK-2)이다. 테스트 계획의 TC 열하나가 모두 어느 task 의 V 에 있다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 작업 맥락(Product 를 읽지 못하는 워커용 상류 원문 사본): `../context/TASK-<n>.md`

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 공개 시그니처 스텁(ADR-0003 6절) | todo | _N/A_ | 4 |
| [TASK-0c](./TASK-0c.md) | CI 정의에 마감 인수 테스트 job(CIC-0004)을 더한다 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경과 인수 테스트(Playwright 8, 회귀 보존 vitest 3, jsdom ResizeObserver 대역) | todo | TASK-0a | 10 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 아래 고정 요소를 동의 상태 하나로 고르고 높이만큼 본문 끝 여백을 둔다(동의 띠·행동 바) | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 첫 화면에 서비스 이름 머리 바·설명 문장·결과 예시를 두고 좁은 폭 안내와 넓은 폭 2단을 맞춘다(통합 확인 포함) | todo | TASK-0m, TASK-1 | 11 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m   (진입 웨이브 머지 게이트, L0 가 연다)
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

- lite 경로다. TASK-0b 를 만들지 않는다. 게이트를 뺀 task 는 다섯이다(상한 다섯).
- lite 규칙과 다른 점(직전 반복 게이트 `task_owns_check` 의 `task_path_foreign` 을 고쳤다): lite 규칙은 TASK-0a(엔지니어)가 스텁과 인수 테스트를 함께 쓰게 하지만 이 프로젝트는 `apps/web/e2e/epic-20261119/**` 가 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 task 가 쓰면 S4b 검증이 `foreign_owned` 로 막는다. 그래서 인수 테스트와 회귀 보존 시험 작성을 이미 있던 QA task TASK-0d 로 옮기고 TASK-0d 가 TASK-0a(스텁)에 기대게 했다. task 수는 그대로 다섯이다. TASK-0a 는 스텁만 쓰고 `apps/web/e2e/**`·`apps/web/test/**` 를 건드리지 않는다. lite 게이트가 TASK-0a 의 `authors` 를 요구해 이 배치를 막으면 계획으로는 풀 수 없고 `owns.qa.source` 에서 이 에픽 시험 glob 을 빼야 한다.
- TC 배정(tested-by): TASK-1 은 004·005·006·010·011, TASK-2 는 001·002·003·007·008·009 다. 작성(authors)은 열하나 모두 TASK-0d 다. device_manual TC 는 없다. TC-009·010·011 은 승인된 테스트 계획이 `baseline: green` 을 단 회귀 보존 TC 다.
- AC 와 task V: AC-001(TASK-2 V1), AC-002(TASK-2 V2), AC-003(TASK-2 V3), AC-004(TASK-1 V1), AC-005(TASK-1 V2), AC-006(TASK-1 V3), AC-007(TASK-2 V4), AC-008(TASK-2 V5·V10, TASK-1 V7).
- TASK-2 가 TASK-1 에 기대는 이유: TC-epic-20261119-008 이 TASK-1 이 Key 를 다는 `consent_band` 의 위 구분선과 TASK-2 가 만드는 머리 바(`header`)의 아래 구분선을 한 시험에서 단언한다. 뒤 화면 요소를 단언하는 TC 는 뒤 task 에 두고 값을 채우는 task 를 deps 에 넣었다(체크리스트 `plan-qa-07`). TC-001·007 의 「고정 요소에 가리지 않는다」 도 TASK-1 뒤의 띠 하나 기준으로 잰다. 구현 task 가 둘뿐이라 TASK-0m 다음 줄이 하나다.
- 두 구현 task 의 영향 경로는 겹치지 않는다. 행동 바는 `app/_upload/start-bar.tsx` 안에서 `ActionBar` 로 바꾸므로 TASK-1 은 `upload-screen.tsx` 를 고치지 않는다. `globals.css` 의 `--container-frame` 토큰 자리는 TASK-0a 가 미리 만들어 TASK-2 가 그 파일을 고치지 않는다.
- 웹 venture 기본 task 셋(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 앞 에픽이 이미 구현해 배포했고 이 에픽은 그 파일을 바꾸지 않는다(ADR-0003 2.4). lite 상한(다섯) 안에서 따로 세우지 않고 보존 확인을 구현 task 의 V 에 실었다. 지표 이벤트와 동의 배너는 TASK-1 V4(TC-010·011)와 TASK-2 V6(TC-009), SEO 파일과 바닥 법적 링크는 TASK-2 V9(`seo_static.py` 의 `page_h1_not_one`·`legal_link_missing` 등)다. 이벤트 TC 셋은 인수 테스트 task(TASK-0d)의 V5·V7 에 있다.
- 드레인 설정: 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있어 읽기만 했다. `gates` 다섯 줄은 ADR-0003 7절 표·N절 「로컬 게이트 맞춤」 과 같고 인수 테스트(Playwright·`**/acceptance/**`)를 돌리지 않는다. `tc_runners` 의 Playwright 실행기는 `apps/web` 에서 정적 빌드를 `prepare` 로 만들고 `firebase-tools emulators:exec` 로 감싼다. 이 에픽 시험은 에뮬레이터가 필요 없지만 그대로 돈다.
- 열린 점(사람이 S4b 앞에 볼 것, 이 세션은 있는 `ultra.config.json` 을 고치지 못한다):
  - `allowlist` 에 `Bash(npx playwright test:*)` 와 `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)` 가 없다. TASK-0d V6 와 TASK-2 V9 의 명령을 워커가 직접 돌리려면 더해야 한다. 없으면 워커는 그 명령을 건너뛰고 PR 본문에 적으며 판정은 task 검증(`tc_runners`)과 S6 가 한다. `web_preview` 가 있으므로 `seo_static.py` 항목은 템플릿 규칙으로도 필요하다.
  - `tc_runners` 의 vitest 실행기가 TC 를 `test/acceptance` 아래에서만 찾으면 `apps/web/test/regression/epic-20261119/` 의 TC-009~011 을 찾도록 경로를 더한다(테스트 계획 N절의 같은 요청).
  - `gates` 마지막 줄은 `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build` 이고 `release.json` 의 `build.command`(`npm --prefix apps/web ci && npm --prefix apps/web run build`)와 글자는 다르지만 같은 설치와 같은 `next build` 를 돈다. 그대로 둬도 운영 빌드 실패는 게이트가 잡는다.
- 상류 확인 요청(테스트 계획 N절에서 이어짐): Product `pipeline.yaml` 의 `trace.test_roots` 가 `apps/web/test/`·`apps/web/e2e/` 를 품지 않으면 S4b 의 TC 앵커(anchored-by) 판정이 빈다. 앞 에픽에서 어떻게 풀렸는지는 이 세션 입력에 없다.
- 상류와 Source 가 어긋난 곳(구현을 막지 않는다. 각 task Notes 와 context 에 적었다): ADR-0003 7절·테스트 계획 4절의 「Node 22」 와 저장소 `.tool-versions` 의 Node 24, ADR 6절이 화면 본체를 `app/page.tsx` 로 적은 것과 실제 본체 `app/_upload/upload-screen.tsx`, ADR 2.2 의 `CATEGORY_LABELS` 라는 이름이 Source 에 없는 것, 다크 `--border` 가 이미 #2C3935 인 것(값 변경 없음), `release.json` 의 `adr` 칸이 임시 번호 `ADR-9001` 인 것.
- 가정: 소유 범위는 앞 에픽 INDEX 와 같이 보았다. `apps/web/vitest.setup.ts`·`vitest.config.ts`·`playwright.config.ts` 는 QA, `.github/workflows/**` 는 인프라, `apps/web/app/**`·`components/**`·`lib/**` 와 그 옆 `__tests__` 는 엔지니어 소유다. 인수 테스트 자리(`apps/web/e2e/**`·`apps/web/test/**`)는 QA 소유라 QA task TASK-0d 만 쓴다(게이트가 지적한 것은 `apps/web/e2e/epic-20261119/**` 이고 `apps/web/test/regression/**` 도 같은 소유로 보아 함께 옮겼다).
- TASK-0c 는 CI 가 이미 있는 저장소에서도 세웠다. ADR-0003 7절이 CI 정의에 job 하나(CIC-0004)를 더하라고 했고 CI 정의는 인프라 소유라 엔지니어 task 에 넣을 수 없다.
