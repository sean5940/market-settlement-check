# Graph Report - wt-market-settlement-check-TASK-5  (2026-11-11)

## Corpus Check
- 132 files · ~87,772 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .rules 1)

## Summary
- 1061 nodes · 2557 edges · 73 communities (62 shown, 11 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 435 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d8e75816`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.tsx
- signatures.test.ts
- preregister.ts
- client.test.ts
- 2. 테스트 케이스
- rows.ts
- agile-encryption.ts
- format.ts
- test/acceptance/helpers.ts
- 6. 자가검증 기록
- ux
- e2e/acceptance/helpers.ts
- reconcile-session.tsx
- compilerOptions
- app/page.tsx
- react
- package.json
- types.ts
- devDependencies
- file-list.tsx
- preregister-form.tsx
- result.spec.ts
- track
- analytics.ts
- IsoDate
- MockIntersectionObserver
- ConsentBanner
- upload-start.spec.ts
- layout.tsx
- reconcile.ts
- 5. UX 요지
- 스텁 값 규칙(batch 3~5 공통)
- csv.ts
- intake.ts
- Session
- 3a. 시그니처 단위 확인과 지표 이벤트
- col-map.tsx
- TASK-0b 작업 맥락(테스트 계획 사본)
- TASK-0c 작업 맥락(ADR-0001 7절 사본)
- Impl: TASK-0c CI 골격과 로컬 게이트
- Impl: TASK-2 대조·분류 엔진과 결과 CSV
- privacy.spec.ts
- Impl: TASK-0b 인수 테스트(widget·integration)와 고정 파일
- TASK-1 작업 맥락(ADR-0002 2.1~2.4 사본)
- TASK-0a: apps/web 앱 골격과 공개 API 스텁
- TASK-0b: 인수 테스트(widget·integration)와 고정 파일
- TASK-0c: CI 골격과 로컬 게이트
- TASK-0d: 테스트 실행 환경(vitest·Playwright 설정)
- TASK-0m: 진입 웨이브 머지 게이트
- TASK-5: 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내
- TASK-7: SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)
- TASK-8: 바닥 법적 링크(/privacy·/operator)
- TASK-9: 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간)
- SourceRow
- dependencies
- scripts
- TASK-3 작업 맥락
- INDEX.md
- TASK-3: 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션
- reconcile-scale.test.ts
- vitest.config.ts
- TASK-0a 작업 맥락
- TASK-2: 대조·분류 엔진과 결과 CSV
- TASK-5 작업 맥락
- _result/keys.ts
- engines
- postcss.config.mjs
- context/TASK-0d.md
- context/TASK-7.md
- context/TASK-8.md
- context/TASK-9.md
- product-ref.md
- README.md

## God Nodes (most connected - your core abstractions)
1. `batch 별 구현 노트` - 50 edges
2. `스텁 값 규칙(batch 3~5 공통)` - 40 edges
3. `2. 테스트 케이스` - 38 edges
4. `reconcile()` - 35 edges
5. `vitest` - 30 edges
6. `6. 자가검증 기록` - 29 edges
7. `ReconcileSessionProvider()` - 26 edges
8. `readTable()` - 25 edges
9. `react` - 22 edges
10. `ux()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `TC-market-settlement-check-050 pricing_view 가 가격 안내가 열릴 때마다 한 번 나간다` --references--> `PricingPage()`  [INFERRED]
  .planning/epics/market-settlement-check/context/TASK-0b.md → apps/web/app/pricing/page.tsx
- `스텁 값 규칙(batch 3~5 공통)` --references--> `setConsent()`  [INFERRED]
  .planning/epics/market-settlement-check/impl/TASK-0a.md → apps/web/lib/analytics.ts
- `4. 검증 매핑` --references--> `track()`  [INFERRED]
  .planning/epics/market-settlement-check/impl/TASK-0b.md → apps/web/lib/analytics.ts
- `TC-market-settlement-check-045 사전 등록 입력 검사가 빈칸·꼴·동의를 가른다` --references--> `validatePreregistration()`  [INFERRED]
  .planning/epics/market-settlement-check/context/TASK-0b.md → apps/web/lib/preregister.ts
- `TC-market-settlement-check-014 대조가 1초를 넘으면 단계 이름과 진행률을 보이고 끝나면 결과로 간다` --references--> `reconcileInWorker()`  [INFERRED]
  .planning/epics/market-settlement-check/context/TASK-0b.md → apps/web/lib/reconcile/client.ts

## Import Cycles
- None detected.

## Communities (73 total, 11 thin omitted)

### Community 0 - "harness.tsx"
Cohesion: 0.05
Nodes (92): chooseColumn(), errorOf(), fileInput(), fileRow(), keyIn(), mapSelect(), orderFile(), pick() (+84 more)

### Community 1 - "signatures.test.ts"
Cohesion: 0.05
Nodes (71): buildKnownHeaderNames(), defaultOrderMapping(), defaultSettlementMapping(), detectFormat(), findHeaderRow(), KNOWN_HEADER_NAMES, mapByAliases(), CP_ORDER (+63 more)

### Community 2 - "preregister.ts"
Cohesion: 0.05
Nodes (45): fill(), find(), keyed(), press(), router, submit, classify(), connectFirestore() (+37 more)

### Community 3 - "client.test.ts"
Cohesion: 0.09
Nodes (19): PendingRead, pendingReads, PendingReconcile, pendingReconciles, ReadDone, rejectAllPending(), ReadOutcome, Progress (+11 more)

### Community 4 - "2. 테스트 케이스"
Cohesion: 0.06
Nodes (35): 2. 테스트 케이스, TC-market-settlement-check-001 주문 XLSX 와 정산 CSV 를 끌어다 놓으면 목록에 두 파일이 인식 결과와 함께 보인다, TC-market-settlement-check-002 PDF 파일은 목록에 넣지 않고 확장자 거절 문구를 보인다, TC-market-settlement-check-003 주문 파일 둘째와 정산 파일 여섯째를 받지 않는다, TC-market-settlement-check-004 한 종류만 있으면 대조 시작이 눌리지 않고 빠진 종류를 말한다, TC-market-settlement-check-005 네 표본 형식을 마켓과 종류로 알아본다, TC-market-settlement-check-006 모르는 형식은 마켓과 종류를 고른 뒤 열 확인으로 넘어간다, TC-market-settlement-check-007 마켓이 섞이면 대조를 막고 다른 마켓 파일 이름을 보인다 (+27 more)

### Community 5 - "rows.ts"
Cohesion: 0.11
Nodes (32): Cell, ColumnKind, CP_ORDER_KINDS, CpOrderSpec, ExpectedRow, ExpectedSummary, F36_EXTRA_SETTLE_ROW, FCP_EXPECTED (+24 more)

### Community 6 - "agile-encryption.ts"
Cohesion: 0.15
Nodes (24): aesCbc(), b64(), BLOCK_KEY_HMAC_KEY, BLOCK_KEY_HMAC_VALUE, BLOCK_KEY_KEY_VALUE, BLOCK_KEY_VERIFIER_INPUT, BLOCK_KEY_VERIFIER_VALUE, blockKey() (+16 more)

### Community 7 - "format.ts"
Cohesion: 0.13
Nodes (19): diffText(), dotted(), expectedText(), formatWon(), MARKET_NAMES, rangeText(), sortResultRows(), SUMMARY_ORDER (+11 more)

### Community 8 - "test/acceptance/helpers.ts"
Cohesion: 0.16
Nodes (23): reconcileWithAnchor(), anchorLines(), CP_NAMES, fcpInput(), fixedInput(), fmixInput(), fnodiffInput(), HAND_ORDER_HEADERS (+15 more)

### Community 9 - "6. 자가검증 기록"
Cohesion: 0.16
Nodes (20): UploadPage(), ColMap(), Tabs(), TabsContent(), TabsContext, TabsList(), TabsState, TabsTrigger() (+12 more)

### Community 10 - "ux"
Cohesion: 0.24
Nodes (17): clearPreregistrations(), emulatorFetch(), FirestoreField, FirestoreListResponse, HEADERS, PreregistrationDoc, readPreregistrations(), downloadCsv() (+9 more)

### Community 11 - "e2e/acceptance/helpers.ts"
Cohesion: 0.18
Nodes (16): denyConsent(), dropFiles(), EXPECT_TIMEOUT_MS, fcpPair(), fixture, fmixPair(), newDeniedContext(), renamed() (+8 more)

### Community 12 - "reconcile-session.tsx"
Cohesion: 0.19
Nodes (19): getReconcileWorker(), readFileInWorker(), reconcileInWorker(), checkKindLimit(), hasAcceptedExtension(), IntakeRejection, buildInput(), groupRejections() (+11 more)

### Community 13 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "app/page.tsx"
Cohesion: 0.19
Nodes (13): REJECTION_TEXT, BLOCK_TEXT, BlockNotice(), UX, countFormat, ProgressPanel(), STEP_INDEX, STEP_NAMES (+5 more)

### Community 15 - "react"
Cohesion: 0.24
Nodes (10): DropZone(), DropZoneProps, buttonVariants(), Variant, VARIANT_CLASSES, CheckboxProps, Progress(), Select() (+2 more)

### Community 16 - "package.json"
Cohesion: 0.12
Nodes (16): name, private, eslint, eslint-config-next, firebase-tools, jsdom, react-dom, serve (+8 more)

### Community 17 - "types.ts"
Cohesion: 0.18
Nodes (14): ORDER_MAPPING, SETTLEMENT_MAPPING, settlementFile(), settlementsOf(), ReconcileInput, ColumnMapping, OrderField, REQUIRED_ORDER_FIELDS (+6 more)

### Community 18 - "devDependencies"
Cohesion: 0.11
Nodes (18): devDependencies, eslint, eslint-config-next, firebase-tools, jsdom, @playwright/test, serve, tailwindcss (+10 more)

### Community 19 - "file-list.tsx"
Cohesion: 0.20
Nodes (13): ColMapProps, countFormat, FileList(), FileListProps, KIND_LABELS, MARKET_LABELS, READ_ERROR_TEXT, Tag() (+5 more)

### Community 20 - "preregister-form.tsx"
Cohesion: 0.23
Nodes (11): FEATURES, PricingPage(), UX3, EMAIL_ERROR_TEXT, Phase, PreregisterForm(), router, Button() (+3 more)

### Community 21 - "result.spec.ts"
Cohesion: 0.13
Nodes (13): escapeRegExp(), fnodiffPair(), previewPattern(), readDownload(), pairPatterns(), REPLACEMENT_CHARACTER, resultRows(), rowByKey() (+5 more)

### Community 22 - "track"
Cohesion: 0.13
Nodes (14): AnalyticsEvent, track(), TC-market-settlement-check-035 reconcile_complete 매개변수가 마켓과 차이 건수 구간을 맞게 싣는다, TC-market-settlement-check-036 이벤트 매개변수 전체에 파일·거래·이메일 값이 없다, 1. 지표 이벤트와 동의(ADR-0001 2.5 원문), 2. 시점(PRD REQ-016), 3. 배너 문구(ADR-0001 N절), TASK-6 작업 맥락 (+6 more)

### Community 23 - "analytics.ts"
Cohesion: 0.15
Nodes (8): CONSENT_STORAGE_KEY, ConsentState, diffBucket, rowsBucket, setConsent(), gtagWindow, loadFresh(), analyticsMockFactory()

### Community 24 - "IsoDate"
Cohesion: 0.19
Nodes (10): classifyShortfall(), OrderFacts, Window, OrderEntry, SettlementLine, MarketRule, OrderStatusClass, ADR-0002 (+2 more)

### Community 25 - "MockIntersectionObserver"
Cohesion: 0.13
Nodes (8): MockIntersectionObserver, 1. 가정·전제, 2. 영향 파일, 3. batch, 4. 검증 매핑, 6. 자가검증 기록, Impl: TASK-0d 테스트 실행 환경(vitest·Playwright 설정), 판정 요약

### Community 26 - "ConsentBanner"
Cohesion: 0.18
Nodes (13): RootLayout(), ConsentBanner(), getConsent(), TC-market-settlement-check-052 동의 전에는 GA4 를 넣지 않고 동의 전 이벤트를 나중에 보내지 않는다, 3. Commit 로드맵, 5. 리스크·트레이드오프, 6. 자가검증 기록, batch 1 구현 메모 (+5 more)

### Community 27 - "upload-start.spec.ts"
Cohesion: 0.21
Nodes (12): mapRow(), mapSelect(), expectMapped(), expectTags(), fileRow(), firstThree(), MapExpectation, ORDER_MAPS (+4 more)

### Community 28 - "layout.tsx"
Cohesion: 0.17
Nodes (5): metadata, dynamic, dynamic, nextConfig, next

### Community 29 - "reconcile.ts"
Cohesion: 0.32
Nodes (11): CATEGORIES, cellOf(), emptyRecord(), matchKeyOf(), newResultId(), reconcile(), settlementPeriod(), sourceRowOf() (+3 more)

### Community 30 - "5. UX 요지"
Cohesion: 0.17
Nodes (11): 1. 승인, 2. S1 대상 파일, 3. S2 대상 파일, 4. S3 대상 파일, 5.1 UX-market-settlement-check-01 파일 올리기·열 확인, 5.2 UX-market-settlement-check-02 대조 결과 표·내려받기, 5.3 UX-market-settlement-check-03 가격 안내·사전 등록, 5.4 UXDR-0001: 결과 요약 칸을 곧 분류 거르기로 쓰고 열 확인은 올리기와 한 화면에 둔다 (+3 more)

### Community 31 - "스텁 값 규칙(batch 3~5 공통)"
Cohesion: 0.49
Nodes (11): classifyOrder(), classifyOrphan(), csvFileName(), downloadResultCsv(), resultToCsv(), filterRows(), 스텁 값 규칙(batch 3~5 공통), 1. 가정·전제 (+3 more)

### Community 32 - "csv.ts"
Cohesion: 0.20
Nodes (7): BOM, CSV_HEADERS, csvCell(), MARKET_NAMES, sourceLabel(), BOM, ADR-0001

### Community 33 - "intake.ts"
Cohesion: 0.25
Nodes (10): checkStartScope(), FIELD_LABELS, MAX_ORDER_FILES, MAX_SETTLEMENT_FILES, missingFieldLabels(), readSettleDates(), ReadyFile, readyFiles() (+2 more)

### Community 34 - "Session"
Cohesion: 0.24
Nodes (6): StartBlock, Category, Session, 4. 실행 환경, TC-market-settlement-check-047 file_upload 가 받은 파일의 인식이 끝날 때마다 한 번 나간다, 2. 범위

### Community 35 - "3a. 시그니처 단위 확인과 지표 이벤트"
Cohesion: 0.25
Nodes (9): ResultPage(), 3a. 시그니처 단위 확인과 지표 이벤트, TC-market-settlement-check-043 CSV 를 UTF-8·EUC-KR 로 풀고 16자리 번호를 문자열 그대로 읽는다, TC-market-settlement-check-045 사전 등록 입력 검사가 빈칸·꼴·동의를 가른다, TC-market-settlement-check-048 reconcile_complete 가 대조 결과 하나마다 한 번만 나간다, TC-market-settlement-check-049 upsell_impression 이 안내의 절반 이상이 처음 보일 때 결과마다 한 번 나간다, TC-market-settlement-check-050 pricing_view 가 가격 안내가 열릴 때마다 한 번 나간다, TC-market-settlement-check-053 쿠팡 결과 표가 정산 대기 행에 남은 금액을 보인다 (+1 more)

### Community 36 - "col-map.tsx"
Cohesion: 0.29
Nodes (7): Field, FieldRow, FieldRows(), MapHandler, ORDER_ROWS, SETTLEMENT_ROWS, shown()

### Community 37 - "TASK-0b 작업 맥락(테스트 계획 사본)"
Cohesion: 0.25
Nodes (7): 1. 범위와 전략, 3. 비기능 검증, TASK-0b 작업 맥락(테스트 계획 사본), TC-market-settlement-check-038 기준 PC 에서 주문 3,000행·정산 10,000행 대조가 10초 안에 끝난다, TC-market-settlement-check-039 파일 올리기부터 CSV 까지 어떤 요청에도 파일 내용이 없다, TC-market-settlement-check-040 세 화면의 Lighthouse 데스크톱 접근성 점수가 90 이상이다, TC-market-settlement-check-041 세 화면이 1280px 와 375px 폭에서 가로로 넘치지 않는다

### Community 38 - "TASK-0c 작업 맥락(ADR-0001 7절 사본)"
Cohesion: 0.25
Nodes (7): 1. 공통, 2. CIC-0001 타입 검사·린트·정적 빌드 (checks: NFR-market-settlement-check-02), 3. CIC-0002 단위 테스트(인수 테스트 제외) (checks: AC-015, AC-021, AC-022), 4. CIC-0003 인수 테스트(acceptance, 비필수) (checks: AC-031, AC-033, NFR-02), 5. 로컬 게이트(ADR-0001 N절), 6. 운영 항목, TASK-0c 작업 맥락(ADR-0001 7절 사본)

### Community 39 - "Impl: TASK-0c CI 골격과 로컬 게이트"
Cohesion: 0.25
Nodes (7): 1. 가정·전제, 2. 영향 파일, 3. batch, 4. 검증 매핑, 6. 자가검증 기록, Impl: TASK-0c CI 골격과 로컬 게이트, 판정 요약

### Community 40 - "Impl: TASK-2 대조·분류 엔진과 결과 CSV"
Cohesion: 0.25
Nodes (7): 3. Commit 로드맵, 4. 검증 매핑, 5. 리스크·트레이드오프, 6. 자가검증 기록, Impl: TASK-2 대조·분류 엔진과 결과 CSV, N. Notes, 판정 요약

### Community 41 - "privacy.spec.ts"
Cohesion: 0.29
Nodes (3): FORBIDDEN, RecordedRequest, @playwright/test

### Community 42 - "Impl: TASK-0b 인수 테스트(widget·integration)와 고정 파일"
Cohesion: 0.29
Nodes (6): Probe(), 3. Commit 로드맵, 4. 검증 매핑, 5. 리스크·트레이드오프, Impl: TASK-0b 인수 테스트(widget·integration)와 고정 파일, 판정 요약

### Community 43 - "TASK-1 작업 맥락(ADR-0002 2.1~2.4 사본)"
Cohesion: 0.29
Nodes (6): 1. 머리 행과 형식 인식(REQ-002), 2. 기본 열 연결(REQ-004), 3. 값 읽기, 4. 주문 상태 값, 5. 파일 읽기(ADR-0001 2.2), TASK-1 작업 맥락(ADR-0002 2.1~2.4 사본)

### Community 44 - "TASK-0a: apps/web 앱 골격과 공개 API 스텁"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0a: apps/web 앱 골격과 공개 API 스텁

### Community 45 - "TASK-0b: 인수 테스트(widget·integration)와 고정 파일"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0b: 인수 테스트(widget·integration)와 고정 파일

### Community 46 - "TASK-0c: CI 골격과 로컬 게이트"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0c: CI 골격과 로컬 게이트

### Community 47 - "TASK-0d: 테스트 실행 환경(vitest·Playwright 설정)"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0d: 테스트 실행 환경(vitest·Playwright 설정)

### Community 48 - "TASK-0m: 진입 웨이브 머지 게이트"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0m: 진입 웨이브 머지 게이트

### Community 49 - "TASK-5: 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-5: 대조 결과 화면(UX-02)·근거 줄 시트·CSV 내려받기·유료 안내

### Community 50 - "TASK-7: SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-7: SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)

### Community 51 - "TASK-8: 바닥 법적 링크(/privacy·/operator)"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-8: 바닥 법적 링크(/privacy·/operator)

### Community 52 - "TASK-9: 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간)"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-9: 통합 흐름과 비기능 확인(오프라인·비전송·접근성·화면 폭·처리 시간)

### Community 53 - "SourceRow"
Cohesion: 0.33
Nodes (5): SourceRow, 1. 정산 예정일(ADR-0002 2.5), 2. 분류 순서(ADR-0002 2.6), 3. 대조와 CSV(ADR-0001 2.2), TASK-2 작업 맥락(ADR-0002 2.5·2.6, ADR-0001 2.2 사본)

### Community 54 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, firebase, next, react, react-dom, xlsx

### Community 55 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, test, typecheck

### Community 56 - "TASK-3 작업 맥락"
Cohesion: 0.33
Nodes (5): 1. 화면 상태와 경로(ADR-0001 2.1·2.3 원문 요지), 2. 진입·닫힘(UX-01 1·5절), 3. Key 동작 메모(UX-01 4절), 4. brief 에서 잘린 문구(UX-01 3절 끝 세 줄), TASK-3 작업 맥락

### Community 57 - "INDEX.md"
Cohesion: 0.33
Nodes (5): 1. 개요, 2. Task 목록, 3. 실행 순서, market-settlement-check — Task Index, N. Notes

### Community 58 - "TASK-3: 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션"
Cohesion: 0.33
Nodes (5): 1. 목적, 3. 의존성, 4. 검증 기준, N. Notes, TASK-3: 파일 올리기·열 확인 화면(UX-01)과 Web Worker·세션

### Community 59 - "reconcile-scale.test.ts"
Cohesion: 0.90
Nodes (4): buildInput(), itemNoOf(), orderNoOf(), pad()

### Community 61 - "TASK-0a 작업 맥락"
Cohesion: 0.40
Nodes (4): 1. 스텁 규칙, 2. 앱 결정 요지(ADR-0001 2절), 3. 6절 시그니처(ADR-0001 6절 원문), TASK-0a 작업 맥락

### Community 62 - "TASK-2: 대조·분류 엔진과 결과 CSV"
Cohesion: 0.40
Nodes (4): 1. 목적, 3. 의존성, N. Notes, TASK-2: 대조·분류 엔진과 결과 CSV

## Knowledge Gaps
- **15 isolated node(s):** `ADR-0002`, `ADR-0001`, `ADR-0002`, `RFC-4180`, `react-dom` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 419 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `harness.tsx` to `csv.ts`, `signatures.test.ts`, `preregister.ts`, `client.test.ts`, `format.ts`, `test/acceptance/helpers.ts`, `package.json`, `types.ts`, `preregister-form.tsx`, `analytics.ts`, `IsoDate`, `reconcile-scale.test.ts`, `vitest.config.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 49 inferred relationships involving `batch 별 구현 노트` (e.g. with `PricingPage()` and `dropFiles()`) actually correct?**
  _`batch 별 구현 노트` has 49 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `ADR-0001`, `ADR-0002` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `harness.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.051544791181493556 - nodes in this community are weakly interconnected._
- **Why does `reconcile()` connect `reconcile.ts` to `harness.tsx`, `signatures.test.ts`, `client.test.ts`, `2. 테스트 케이스`, `TASK-0b 작업 맥락(테스트 계획 사본)`, `test/acceptance/helpers.ts`, `6. 자가검증 기록`, `e2e/acceptance/helpers.ts`, `reconcile-session.tsx`, `types.ts`, `reconcile-scale.test.ts`, `TASK-2: 대조·분류 엔진과 결과 CSV`, `스텁 값 규칙(batch 3~5 공통)`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 39 inferred relationships involving `스텁 값 규칙(batch 3~5 공통)` (e.g. with `ConsentBanner()` and `getConsent()`) actually correct?**
  _`스텁 값 규칙(batch 3~5 공통)` has 39 INFERRED edges - model-reasoned connections that need verification._
- **Should `signatures.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05005107252298264 - nodes in this community are weakly interconnected._