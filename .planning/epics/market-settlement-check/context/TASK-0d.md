# TASK-0d 작업 맥락

테스트 계획 4절 「실행 환경」 원문은 `context/TASK-0b.md` 4절에 있다. 이 task 가 보는 줄만 추린다.

- widget: `apps/web/test/acceptance/`(vitest, 환경 jsdom). 설정은 QA 소유 `apps/web/vitest.config.ts`·`apps/web/vitest.setup.ts`.
- integration: `apps/web/e2e/`(Playwright chromium). 설정은 QA 소유 `apps/web/playwright.config.ts` 이고 `webServer` 가 `out/` 을 정적으로 띄운다. CI 는 CIC-0003 이 Firestore 에뮬레이터 안에서 돌린다.
- `IntersectionObserver` 는 setup 에서 대역을 전역에 둔다(jsdom 에 없다). TC-049 가 관찰 대상에 `intersectionRatio` 를 알린다.
- `@/` 는 `apps/web/` 을 가리키는 경로 별칭이다.
- 도구 판은 `apps/web/package-lock.json` 으로 고정한다. Node 24(2026-11-06 22 에서 올림, 저장소 루트 `.tool-versions`).
- CIC-0002 명령 `npx vitest run --exclude '**/acceptance/**' --exclude 'e2e/**'` 는 진입 웨이브 동안 단위 시험이 0개다. vitest 는 시험이 없으면 1 로 끝나므로 `passWithNoTests: true` 를 둔다.
- 통합 TC 의 baseURL 은 `http://127.0.0.1:3000` 이다(CIC-0003 빌드 `SDLC_SITE_URL=http://127.0.0.1:3000`).
