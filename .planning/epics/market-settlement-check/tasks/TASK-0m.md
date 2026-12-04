<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: market-settlement-check
task-id: TASK-0m
kind: gate
owner_function: null
risk: low
deps: [TASK-0a, TASK-0b, TASK-0c, TASK-0d]
input-docs:
  - .planning/epics/market-settlement-check/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-market-settlement-check-TASK-0m
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(스텁·인수 테스트·CI·테스트 실행 환경)가 모두 epic root 에 머지된 뒤에만 구현 웨이브를 연다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 인수 테스트 동결 시점(S5 가 테스트 실행 환경 잠금으로 읽는다)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 구현 task 가 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음(코드 변경 없음)
- 명시적 제외 (non-goals): 코드·시험 쓰기
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0c, TASK-0d
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TASK-0a·0b·0c·0d 의 PR 머지 커밋이 모두 원격 `origin/epic/market-settlement-check` 끝의 조상이다.
- [ ] V2: L0 가 테스트 실행 환경 잠금(`stages/market-settlement-check/S4b.lock.json`)과 원장 `gate_task_done` 행(id `gate-market-settlement-check-TASK-0m`)을 쓴 뒤 `--evidence` 로 done 을 쓴다.

## N. Notes

_N/A_
