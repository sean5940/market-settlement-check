# TASK-0a 작업 맥락

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 상류 문서에서 이 task 와 뒤 task 가 쓸 원문을 옮긴 사본이다. 정본은 Product `decisions/adr/0001-web-app-architecture.md`(승인 blob `9e896207f661910f97f4a9510e36e0ab2af4094c`)와 `decisions/adr/0002-market-formats-settlement-rules.md`(승인 blob `7de414cb9a1f99f5ce9b41414dbebc8bd5cef179`)다.

## 1. 스텁 규칙

- 아래 6절 시그니처를 경로·이름·타입 그대로 만든다. 이름을 더하거나 빼거나 바꾸지 않는다.
- 함수 몸통은 타입 기본값만 돌려준다: `string` → `''`, `number` → `0`, `boolean` → `false`, 배열 → `[]`, `| null` → `null`, 객체 → 필드마다 기본값, 판별 유니온 → 첫 갈래(예: `ReadOutcome` 은 `{ ok: false, error: 'encrypted' }` 가 아니라 정의 순서의 첫 갈래 `{ ok: true, table: <빈 SheetTable> }`). `Promise` 는 그 기본값으로 푼 Promise. `void` 함수는 아무것도 하지 않는다.
- 상수는 주석 값 그대로 둔다(`MAX_FILE_BYTES = 20 * 1024 * 1024`, `DIFF_CATEGORIES`, `CATEGORY_LABELS` 의 한국어 이름, `CSV_HEADERS`, `EMAIL_PATTERN`, `REQUIRED_*_FIELDS`, `MAX_ORDER_FILES = 1`, `MAX_SETTLEMENT_FILES = 5`, `CONSENT_STORAGE_KEY = 'msc-consent'`, `PREREGISTER_COLLECTION = 'preregistrations'`, `PREREGISTER_TIMEOUT_MS = 10000`). 규칙표(`FORMAT_SIGNATURES`·`COLUMN_ALIASES`·`MARKET_RULES`·`*_STATUSES`)는 빈 값으로 둔다(구현 task 몫).
- 페이지 컴포넌트는 빈 `<main />` 이고 `data-ux-key` 를 두지 않는다. `ReconcileSessionProvider` 는 children 만 그린다. `ConsentBanner` 는 null 이다.
- `app/sitemap.ts` 는 `[]`, `app/robots.ts` 는 `{ rules: { userAgent: '*' } }`, `public/llms.txt` 는 서비스 이름 한 줄이다. CIC-0001 이 `out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 를 확인하므로 진입 웨이브부터 있어야 한다.
- `firestore.rules`(저장소 루트): `rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } } }`.

## 2. 앱 결정 요지(ADR-0001 2절)

- `apps/web/` 에 Next.js App Router 앱, `output: 'export'` 정적 파일. 경로 셋 `/`(UX-01)·`/result`(UX-02)·`/pricing`(UX-03).
- 파일·열 연결·결과·거르기는 루트 레이아웃의 `ReconcileSessionProvider` 메모리에만 둔다. localStorage·IndexedDB·서버에 저장하지 않는다.
- 파일 읽기와 대조는 Web Worker(`reconcile.worker.ts`) 안의 순수 TypeScript 모듈이 한다.
- XLSX 는 SheetJS Community Edition(`xlsx`, Apache-2.0)을 cdn.sheetjs.com tarball 판으로 package.json 에 고정한다. npm 레지스트리의 옛 판은 쓰지 않는다.
- 사전 등록은 `firebase/firestore/lite` 의 `addDoc` 하나. 설정은 Firebase Hosting 예약 주소 `/__/firebase/init.json` 에서 받는다. 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 ID `demo-market-settlement-check` 로 에뮬레이터에 붙는다.
- 측정 ID 는 빌드 환경 변수 `GA4_MEASUREMENT_ID` 를 `next.config.ts` 의 `env` 로 넣는다. 운영 주소는 `SDLC_SITE_URL`.
- UI 부품은 shadcn/ui(Button·Checkbox·Input·Select·Tabs·Sheet·Progress)를 `apps/web/components/ui/` 에 복사해 쓴다(TASK-3 부터).
- 빌드 명령 `npm --prefix apps/web ci && npm --prefix apps/web run build`, 출력 `apps/web/out`.

## 3. 6절 시그니처(ADR-0001 6절 원문)

경로는 Source 저장소 기준이다. TypeScript 이고 내보내는 이름만 적는다.

```text
apps/web/lib/reconcile/types.ts
  export type Market = 'smartstore' | 'coupang'
  export type FileKind = 'order' | 'settlement'
  export type Category = 'matched' | 'pending' | 'out_of_window' | 'unsettled' | 'deduction' | 'duplicate' | 'orphan'
  export const DIFF_CATEGORIES: readonly Category[]                     // ['unsettled', 'deduction', 'duplicate', 'orphan']
  export const CATEGORY_LABELS: Record<Category, string>                // 일치·정산 대기·대조 기간 밖·미정산·공제액 차이·중복 정산·주문 없는 정산
  export type OrderField = 'orderNo' | 'itemNo' | 'amount' | 'confirmDate' | 'status' | 'orderDate'
  export type SettlementField = 'orderNo' | 'itemNo' | 'amount' | 'settleDate' | 'orderDate'
  export const REQUIRED_ORDER_FIELDS: readonly OrderField[]             // orderNo, itemNo, amount, confirmDate
  export const REQUIRED_SETTLEMENT_FIELDS: readonly SettlementField[]   // orderNo, itemNo, amount, settleDate
  export type ColumnMapping<F extends string> = Record<F, number | null> // 머리 행 열 index, null 은 「없음」
  export interface SheetTable { fileName: string; headers: string[]; headerRowNumber: number; rows: { rowNumber: number; cells: string[] }[] }
  export interface SourceRow { fileName: string; rowNumber: number; values: { header: string; value: string }[] }
  export interface ResultRow { id: string; category: Category; matchKey: string; expected: number | null; settledSum: number; diff: number; remaining: number | null; settlementLineCount: number; orderRow: SourceRow | null; settlementRows: SourceRow[] }
  export interface Summary { counts: Record<Category, number>; amounts: Record<Category, number>; diffCount: number; total: number }
  export interface ReconcileResult { resultId: string; market: Market; windowStart: IsoDate; windowEnd: IsoDate; rows: ResultRow[]; summary: Summary }

apps/web/lib/reconcile/read.ts
  export const MAX_FILE_BYTES: number                                   // 20 * 1024 * 1024
  export type ReadError = 'encrypted' | 'corrupt' | 'too_large' | 'no_data_rows'
  export type ReadOutcome = { ok: true; table: SheetTable } | { ok: false; error: ReadError }
  export function readTable(fileName: string, bytes: ArrayBuffer): ReadOutcome
  export function decodeCsvBytes(bytes: Uint8Array): string             // UTF-8, 실패하면 EUC-KR

apps/web/lib/reconcile/intake.ts
  export const MAX_ORDER_FILES: 1
  export const MAX_SETTLEMENT_FILES: 5
  export type IntakeRejection = 'extension' | 'order_limit' | 'settlement_limit'
  export interface UploadedFile { id: string; fileName: string; rowCount: number; market: Market | null; kind: FileKind | null; readError: ReadError | null; table: SheetTable | null; mapping: ColumnMapping<OrderField> | ColumnMapping<SettlementField> | null }
  export function hasAcceptedExtension(fileName: string): boolean      // .xlsx, .csv (대소문자 무시)
  export function checkKindLimit(files: UploadedFile[], kind: FileKind): IntakeRejection | null
  export type StartHint = { reason: 'no_files' } | { reason: 'missing_kind'; missing: FileKind } | { reason: 'missing_fields'; fields: string[] }
  export function startHint(files: UploadedFile[]): StartHint | null    // null 이면 「대조 시작」 활성
  export type StartBlock = { reason: 'mixed_market'; otherMarketFiles: string[] } | { reason: 'window_too_long'; days: number } | { reason: 'no_settle_date' }
  export function checkStartScope(files: UploadedFile[]): StartBlock | null  // 「대조 시작」 을 누를 때

apps/web/lib/reconcile/reconcile.ts
  export interface ReconcileInput { market: Market; order: { table: SheetTable; mapping: ColumnMapping<OrderField> }; settlements: { table: SheetTable; mapping: ColumnMapping<SettlementField> }[] }
  export type ProgressStep = 'read' | 'map' | 'match' | 'build'
  export interface Progress { step: ProgressStep; done: number; total: number; percent: number }
  export function reconcile(input: ReconcileInput, onProgress?: (p: Progress) => void): ReconcileResult
  export function summarize(rows: ResultRow[]): Summary
  export function filterRows(rows: ResultRow[], filter: Category | 'all'): ResultRow[]

apps/web/lib/reconcile/csv.ts
  export const CSV_HEADERS: readonly string[]                           // 분류, 묶음 키, 기대 금액, 정산 금액 합, 차액, 주문 행 번호, 정산 행 번호
  export function resultToCsv(result: ReconcileResult): string          // 앞에 '﻿'
  export function csvFileName(result: ReconcileResult): string
  export function downloadResultCsv(result: ReconcileResult): void

apps/web/lib/reconcile/worker-protocol.ts
  export type WorkerRequest = { type: 'read'; fileId: string; fileName: string; bytes: ArrayBuffer } | { type: 'reconcile'; requestId: string; input: ReconcileInput }
  export type WorkerResponse = { type: 'read_done'; fileId: string; outcome: ReadOutcome; detected: { market: Market; kind: FileKind } | null } | { type: 'progress'; requestId: string; progress: Progress } | { type: 'reconcile_done'; requestId: string; result: ReconcileResult } | { type: 'failed'; requestId: string; message: string }
apps/web/lib/reconcile/reconcile.worker.ts
  self.onmessage(event: MessageEvent<WorkerRequest>)                    // WorkerResponse 를 postMessage
apps/web/lib/reconcile/client.ts
  export function getReconcileWorker(): Worker                          // 첫 진입 때 하나 만든다
  export function readFileInWorker(file: File): Promise<WorkerResponse & { type: 'read_done' }>
  export function reconcileInWorker(input: ReconcileInput, onProgress: (p: Progress) => void): Promise<ReconcileResult>

apps/web/lib/session/reconcile-session.tsx
  export function ReconcileSessionProvider(props: { children: React.ReactNode }): JSX.Element
  export function useReconcileSession(): { files: UploadedFile[]; result: ReconcileResult | null; filter: Category | 'all'; addFiles(files: File[]): Promise<void>; removeFile(id: string): void; pickFormat(id: string, market: Market | null, kind: FileKind | null): void; setMapping(id: string, field: OrderField | SettlementField, column: number | null): void; start(): Promise<StartBlock | null>; setFilter(f: Category | 'all'): void; reset(): void }

apps/web/lib/analytics.ts
  export type RowsBucket = '0-99' | '100-499' | '500+'
  export type DiffBucket = '0' | '1-4' | '5+'
  export function rowsBucket(rows: number): RowsBucket
  export function diffBucket(diffCount: number): DiffBucket
  export type AnalyticsEvent =
    | { name: 'file_upload'; params: { file_kind: FileKind | 'unknown'; market: Market | 'unknown'; parse_ok: boolean; order_rows_bucket?: RowsBucket; settle_rows_bucket?: RowsBucket } }
    | { name: 'reconcile_complete'; params: { market: Market; order_rows_bucket: RowsBucket; settle_rows_bucket: RowsBucket; diff_count_bucket: DiffBucket } }
    | { name: 'upsell_impression'; params: { market: Market } }
    | { name: 'pricing_view'; params: Record<string, never> }
    | { name: 'preregister_submit'; params: Record<string, never> }
  export const CONSENT_STORAGE_KEY: 'msc-consent'
  export type ConsentState = 'granted' | 'denied' | 'unset'
  export function getConsent(): ConsentState
  export function setConsent(state: 'granted' | 'denied'): void         // granted 면 gtag.js 를 넣는다
  export function track(event: AnalyticsEvent): void                    // 동의 전·측정 ID 없음이면 버린다

apps/web/components/consent-banner.tsx
  export function ConsentBanner(): JSX.Element | null                   // 수락 data-sdlc-consent="accept", 거절 data-sdlc-consent="reject"

apps/web/lib/preregister.ts
  export const EMAIL_PATTERN: RegExp                                    // /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  export type FieldErrors = { email?: 'empty' | 'format'; consent?: 'missing' }
  export function validatePreregistration(email: string, consent: boolean): FieldErrors
  export const PREREGISTER_COLLECTION: 'preregistrations'
  export const PREREGISTER_TIMEOUT_MS: 10000
  export type SubmitOutcome = { ok: true } | { ok: false; error: 'network' | 'store' }
  export function submitPreregistration(email: string): Promise<SubmitOutcome>

apps/web/app/layout.tsx       export default function RootLayout(props: { children: React.ReactNode }): JSX.Element; export const metadata: Metadata
apps/web/app/page.tsx         export default function UploadPage(): JSX.Element      // UX-market-settlement-check-01
apps/web/app/result/page.tsx  export default function ResultPage(): JSX.Element      // UX-market-settlement-check-02, noindex
apps/web/app/pricing/page.tsx export default function PricingPage(): JSX.Element     // UX-market-settlement-check-03
apps/web/app/sitemap.ts       export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts        export default function robots(): MetadataRoute.Robots
apps/web/public/llms.txt
firestore.rules               match /preregistrations/{id} { allow create: if <2.4 조건>; allow read, update, delete: if false; }
```

- 화면 요소는 `data-ux-key` 속성으로 찾는다(2.1). 값은 `ux/keys.md` 의 Key 에서 `uxkey:` 를 뗀 문자열 그대로다.
- 진행률 막대는 `role="progressbar"` 와 `aria-valuenow`(0~100 정수), 근거 줄 시트는 `role="dialog"`, 막음 안내는 `role="alert"`, 완료 문구는 `role="status"` 다(화면 명세 4절).
- `IsoDate` 는 ADR-0002 6절의 `apps/web/lib/reconcile/values.ts` 에 있다.

## 4. 6절 시그니처(ADR-0002 6절 원문)

```text
apps/web/lib/reconcile/rules.ts
  export type OrderStatusClass = 'completed' | 'requested' | 'other'
  export interface FormatSignature { market: Market; kind: FileKind; required: string[]; anyOf?: string[]; forbidden?: string[] }
  export const FORMAT_SIGNATURES: readonly FormatSignature[]          // 2.1 표의 순서
  export const COLUMN_ALIASES: Record<Market, { order: Record<OrderField, string[]>; settlement: Record<SettlementField, string[]> }>
  export const COMPLETED_STATUSES: readonly string[]
  export const REQUESTED_STATUSES: readonly string[]
  export interface MarketRule { firstPaymentDate(confirmDate: IsoDate): IsoDate; remainderDate(confirmDate: IsoDate): IsoDate | null; remainderMaxRatio: number | null }
  export const MARKET_RULES: Record<Market, MarketRule>
  export function normalizeHeader(name: string): string
  export function classifyStatus(value: string): OrderStatusClass

apps/web/lib/reconcile/detect.ts
  export function findHeaderRow(rows: string[][]): number             // 0 부터 센 시트 행 index
  export function detectFormat(headers: string[]): { market: Market; kind: FileKind } | null
  export function defaultOrderMapping(market: Market, headers: string[]): ColumnMapping<OrderField>
  export function defaultSettlementMapping(market: Market, headers: string[]): ColumnMapping<SettlementField>

apps/web/lib/reconcile/values.ts
  export type IsoDate = string                                        // 'YYYY-MM-DD'
  export function parseAmount(cell: string): number                   // 읽지 못하면 0
  export function parseDate(cell: string): IsoDate | null
  export function daysInclusive(start: IsoDate, end: IsoDate): number
  export function addDays(date: IsoDate, days: number): IsoDate
  export function normalizeKeyPart(cell: string): string

apps/web/lib/reconcile/classify.ts
  export interface OrderFacts { expected: number; settledSum: number; lineAmounts: number[]; confirmDate: IsoDate | null; status: OrderStatusClass | null }
  export interface Window { start: IsoDate; end: IsoDate }
  export function classifyOrder(market: Market, facts: OrderFacts, window: Window): { category: Category; remaining: number | null }
  export function classifyOrphan(lineOrderDate: IsoDate | null, earliestOrderDate: IsoDate | null): 'orphan' | 'out_of_window'
```

`Market`·`FileKind`·`Category`·`OrderField`·`SettlementField`·`ColumnMapping` 은 ADR-0001 6절의 `apps/web/lib/reconcile/types.ts` 에 있다. `classifyOrphan` 의 `earliestOrderDate` 는 두 주문일 열 가운데 하나라도 「없음」 이면 null 로 넘긴다.
