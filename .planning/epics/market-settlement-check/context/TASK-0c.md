# TASK-0c 작업 맥락(ADR-0001 7절 사본)

정본은 Product `decisions/adr/0001-web-app-architecture.md`(승인 blob `9e896207f661910f97f4a9510e36e0ab2af4094c`) 7절과 N절이다. 아래는 원문을 옮긴 것이다.

## 1. 공통

workflow 는 `.github/workflows/ci.yml` 하나다. 트리거는 `pull_request`(모든 base)·`push`(main)·`workflow_dispatch` 다. `workflow_dispatch` 는 S5 가 epic 브랜치 끝에서 인수 리포트를 받으려고 띄우는 길이라 빼지 않는다. 세 job 모두 `runs-on: ubuntu-latest`, `actions/setup-node`(Node 24 를 저장소 루트 `.tool-versions` 에서 `node-version-file` 로 읽는다. 2026-11-06 22 에서 올림, `cache: npm`, `cache-dependency-path: apps/web/package-lock.json`), `defaults.run.working-directory: apps/web` 이다. 명령은 그 디렉토리 기준이다.

필수 체크는 CIC-0001·CIC-0002 둘이다. 인수 테스트(`test/acceptance/**`·`e2e/**`)는 TASK-0b 가 쓴 뒤 구현 task 가 끝날 때까지 red 가 정상이라 필수 체크에서 빼고 job id 에 acceptance 가 든 비필수 job(CIC-0003)으로 둔다(ADR-0009 2.2·2.3).

## 2. CIC-0001 타입 검사·린트·정적 빌드 (checks: NFR-market-settlement-check-02)

- job: .github/workflows/ci.yml#static
- job name: `CIC-0001 static`
- 필수: 예
- 명령:
  - `npm ci`
  - `npx tsc --noEmit`
  - `npx eslint .`
  - `SDLC_SITE_URL=https://ci.invalid npm run build`
  - `test -f out/index.html && test -f out/sitemap.xml && test -f out/robots.txt && test -f out/llms.txt`
- `GA4_MEASUREMENT_ID` 는 넣지 않는다.

## 3. CIC-0002 단위 테스트(인수 테스트 제외) (checks: AC-015, AC-021, AC-022)

- job: .github/workflows/ci.yml#unit
- job name: `CIC-0002 unit`
- 필수: 예
- 명령:
  - `npm ci`
  - `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`
- 인수 테스트 제외 꼴 `--exclude '**/acceptance/**'` 는 하네스 시험 실행기(`task_checks.default_run_tc`)의 vitest 태그 제외와 같다. `e2e/**` 는 Playwright 파일(`*.spec.ts`)이 vitest 기본 include 에 걸리지 않게 함께 뺀다.

## 4. CIC-0003 인수 테스트(acceptance, 비필수) (checks: AC-031, AC-033, NFR-02)

- job: .github/workflows/ci.yml#acceptance
- job name: `CIC-0003 acceptance`
- 필수: 아니오
- 명령:
  - `npm ci`
  - `npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=ultra-acceptance-report.json`
  - `npx playwright install --with-deps chromium`(이전 단계가 실패해도 `if: success() || failure()` 로 돈다)
  - `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:3000 npm run build`
  - `PLAYWRIGHT_JSON_OUTPUT_NAME=ultra-acceptance-e2e-report.json npx firebase-tools emulators:exec --only firestore --project demo-market-settlement-check "npx playwright test --reporter=list,json"`
- 리포트: 업로드 단계는 `if: always()` 다. `actions/upload-artifact` 로 `apps/web/ultra-acceptance-report.json` 을 artifact `ultra-acceptance-report` 로, `apps/web/ultra-acceptance-e2e-report.json` 을 artifact `ultra-acceptance-e2e-report` 로 올린다.
- Firestore 에뮬레이터에 Java 가 필요해 이 job 에만 `actions/setup-java`(temurin 21)를 더한다. 프로젝트 ID `demo-` 접두는 에뮬레이터 전용이다.
- Playwright 의 `webServer` 는 `out/` 을 정적으로 띄우는 명령(QA 소유 `playwright.config.ts`)이다.

## 5. 로컬 게이트(ADR-0001 N절)

Source 루트 `ultra.config.json` 의 `gates` 를 7절 CI 명령과 같게 둔다.

- `cd apps/web && npx tsc --noEmit`
- `cd apps/web && npx eslint .`
- `cd apps/web && npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'`
- `cd apps/web && SDLC_SITE_URL=https://ci.invalid npm run build`

Flutter 템플릿 게이트와 `format` 의 `dart format` 줄은 뺀다.

## 6. 운영 항목

- 시크릿: CI 는 시크릿을 쓰지 않는다. 운영 배포 job 은 이 workflow 에 두지 않는다.
- `firebase.json`: Hosting `public` 은 `apps/web/out`(ADR-0001 2.6), Firestore 규칙 `firestore.rules`(저장소 루트), 에뮬레이터 firestore 포트 8080. CIC-0003 은 `apps/web` 에서 `npx firebase-tools emulators:exec` 를 부른다. firebase-tools 는 작업 디렉토리에서 위로 올라가며 `firebase.json` 을 찾으므로 저장소 루트에 두면 `apps/web` 에서도 잡힌다. TASK-0c V7 이 그것을 확인한다.
