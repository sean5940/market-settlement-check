<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: market-settlement-check
input-docs:
  - .planning/epics/market-settlement-check/brief.md
related: []
supersedes: null
superseded-by: null
---

# market-settlement-check — Task Index

## 1. 개요

승인된 S3 설계(ADR-0001 정적 내보내기 Next.js 앱·Web Worker 대조·Firestore 사전 등록, ADR-0002 마켓 규칙표, UXDR-0001, 화면 셋)를 구현한다. 진입 웨이브(스텁·인수 테스트·CI·테스트 실행 환경)가 머지되면 TASK-0m 이 열리고, 순수 함수(파일 읽기·대조) → 세 화면 → 지표 이벤트·동의 → SEO·바닥 법적 링크 → 통합 비기능 확인 순으로 간다. 테스트 계획의 TC 55개가 모두 어느 task 의 V 에 있다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 작업 맥락(Product 를 읽지 못하는 워커용 상류 원문 사본): `../context/TASK-<n>.md`

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync market-settlement-check     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify market-settlement-check   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | apps/web 앱 골격과 공개 API 스텁 | done | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | 인수 테스트(widget·integration)와 고정 파일 | done | TASK-0a, TASK-0d | 7 |
| [TASK-0c](./TASK-0c.md) | CI 골격과 로컬 게이트 | done | TASK-0a, TASK-0d | 7 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경(vitest·Playwright 설정) | done | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 파일 읽기·형식 인식·받기 규칙 | done | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 대조·분류 엔진과 결과 CSV | done | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션 | done | TASK-0m, TASK-2 | 6 |
| [TASK-4](./TASK-4.md) | 가격 안내·사전 등록 화면(UX-03)과 Firestore 규칙 | done | TASK-0m, TASK-3 | 6 |
| [TASK-5](./TASK-5.md) | 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내 | done | TASK-0m, TASK-3, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 지표 이벤트 다섯과 동의 배너 | done | TASK-0m, TASK-5 | 5 |
| [TASK-7](./TASK-7.md) | SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt) | in_progress | TASK-0m, TASK-6 | 5 |
| [TASK-8](./TASK-8.md) | 바닥 법적 링크(/privacy·/operator) | todo | TASK-0m, TASK-7 | 5 |
| [TASK-9](./TASK-9.md) | 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간) | todo | TASK-0m, TASK-8 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0b  ‖  TASK-0c
  ↓
TASK-0m   (진입 웨이브 머지 게이트, L0 가 연다)
  ↓
TASK-1
  ↓
TASK-2
  ↓
TASK-3
  ↓
TASK-4
  ↓
TASK-5
  ↓
TASK-6
  ↓
TASK-7
  ↓
TASK-8
  ↓
TASK-9
```

## N. Notes

- TC 배정(tested-by): TASK-1 042·043·044·055, TASK-2 015~024·046, TASK-3 001~007·009·011~014, TASK-4 030~033·045, TASK-5 008·010·025~029·053, TASK-6 034·035·036·047~052, TASK-7 041, TASK-8 041, TASK-9 037·038·039·040·054. 작성(authors)은 자동 TC 51개 모두 TASK-0b 다. device_manual TC(034·038·040·054)는 S5 서명이다.
- TC-008·010 은 `/` 의 동작(막음·연결 변경)을 끝까지 보려면 결과 화면이 필요해 UX-01 task 가 아니라 결과 화면 task(TASK-5)에 배정했다.
- 구현 웨이브를 거의 한 줄로 이은 것은 세 화면이 `app/layout.tsx`·세션 Provider·`components/ui/` 를 함께 고치고, 결과 화면 TC-029 가 가격 화면까지 가며, 이벤트·SEO·바닥 링크가 세 화면 파일을 다시 고치기 때문이다. 겹치지 않는 병렬 자리는 TASK-1·2(순수 함수)뿐인데 TASK-2 가 TASK-1 의 `values.ts`·`rules.ts` 를 함께 써서 잇는다.
- 웹 venture 기본 task 셋은 TASK-6(지표·동의), TASK-7(SEO), TASK-8(바닥 법적 링크)이다. TASK-7·8 은 상류 REQ 가 없어 `derived: true` 다.
- 상류 확인 요청(ADR-0001·테스트 계획 N절에서 이어짐): Product `pipeline.yaml` 의 `trace.test_roots` 가 `["test/", "integration_test/"]` 라 이 앱의 시험 자리(`apps/web/test/acceptance/`·`apps/web/e2e/`)를 찾지 못하면 S4b 의 TC 앵커(anchored-by) 판정이 빈다. S4b 진입 전에 `apps/web/test/`·`apps/web/e2e/` 를 더해야 한다(`sdlc model-config-set`).
- 상류 확인 요청: S6 가 `firestore.rules` 와 Firestore 데이터베이스까지 배포하는지(ADR-0001 N절). 이 계획은 `firebase.json` 에 규칙 경로를 적는 것(TASK-0c)까지만 한다.
- 가정: `apps/web/package.json` 은 엔지니어 소유, `vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`·`test/acceptance/**`·`e2e/**` 는 QA 소유, `.github/workflows/**`·`ultra.config.json`·`firebase.json` 은 인프라 소유로 봤다. Product `pipeline.yaml` 의 `owns` 가 다르면 해당 task 의 범위를 그 소유에 맞춘다.
