// integration 시험(Playwright)이 함께 쓰는 헬퍼.
// 화면 요소는 data-ux-key 속성으로만 찾고, 고정 파일은 widget 시험과 같은 생성기에서 가져온다.
import { readFile } from 'node:fs/promises'
import {
  test as base,
  expect as baseExpect,
  type Browser,
  type BrowserContext,
  type Download,
  type Locator,
  type Page,
} from '@playwright/test'
import {
  emptyCsv,
  encryptedXlsx,
  f36SettleCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  fnodiffOrderXlsx,
  fnodiffSettleCsv,
  funkCsv,
  reportPdf,
} from '../../test/acceptance/fixtures/build-fixtures'

export * from '../../test/acceptance/fixtures/build-fixtures'

// web-first 단언의 제한 시간. 스텁처럼 요소가 없을 때 5초 안에 단언 실패로 끝나게 한다.
export const EXPECT_TIMEOUT_MS = 5000
export const expect = baseExpect.configure({ timeout: EXPECT_TIMEOUT_MS })

/** `01.drop_zone` 꼴 key 를 속성 선택자로 바꾼다. */
export function ux(key: string): string {
  return `[data-ux-key="ux.market_settlement_check.${key}"]`
}

// 동의 배너가 아래 바를 가리지 않게 거절 상태로 시작한다. TC-039 만 이 호출을 하지 않는다.
export async function denyConsent(target: Page | BrowserContext): Promise<void> {
  await target.addInitScript(() => {
    window.localStorage.setItem('msc-consent', 'denied')
  })
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await denyConsent(page)
    await provide(page)
  },
})

/** 거절 상태로 시작하는 새 컨텍스트. 설정의 baseURL 을 그대로 쓴다. */
export async function newDeniedContext(browser: Browser): Promise<BrowserContext> {
  const baseURL = base.info().project.use.baseURL
  const context = await browser.newContext({ baseURL })
  await denyConsent(context)
  return context
}

// ---------------------------------------------------------------------------
// 고정 파일

export interface UploadFile {
  name: string
  mimeType: string
  buffer: Buffer
}

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const CSV_MIME = 'text/csv'

const toFile = (name: string, mimeType: string, bytes: Uint8Array): UploadFile => ({
  name,
  mimeType,
  buffer: Buffer.from(bytes),
})

export const fixture = {
  fmixOrder: () => toFile('fmix-order.xlsx', XLSX_MIME, fmixOrderXlsx()),
  fmixSettle: () => toFile('fmix-settle.csv', CSV_MIME, fmixSettleCsv()),
  f36Settle: () => toFile('f36-settle.csv', CSV_MIME, f36SettleCsv()),
  fnodiffOrder: () => toFile('fnodiff-order.xlsx', XLSX_MIME, fnodiffOrderXlsx()),
  fnodiffSettle: () => toFile('fnodiff-settle.csv', CSV_MIME, fnodiffSettleCsv()),
  fcpOrder: () => toFile('fcp-order.xlsx', XLSX_MIME, fcpOrderXlsx()),
  fcpSettle: () => toFile('fcp-settle.csv', CSV_MIME, fcpSettleCsv()),
  unknown: () => toFile('unknown.csv', CSV_MIME, funkCsv()),
  empty: () => toFile('empty.csv', CSV_MIME, emptyCsv()),
  report: () => toFile('report.pdf', 'application/pdf', reportPdf()),
  encrypted: () => toFile('encrypted.xlsx', XLSX_MIME, encryptedXlsx()),
}

export const fmixPair = (): UploadFile[] => [fixture.fmixOrder(), fixture.fmixSettle()]
export const fnodiffPair = (): UploadFile[] => [fixture.fnodiffOrder(), fixture.fnodiffSettle()]
export const fcpPair = (): UploadFile[] => [fixture.fcpOrder(), fixture.fcpSettle()]

/** 같은 내용을 다른 이름으로 올릴 때 쓴다. */
export const renamed = (file: UploadFile, name: string): UploadFile => ({ ...file, name })

// ---------------------------------------------------------------------------
// 파일 올리기

/** `01.drop_zone` 에 drop 이벤트(DataTransfer 에 File 여럿)를 보낸다. */
export async function dropFiles(page: Page, files: UploadFile[]): Promise<void> {
  const zone = page.locator(ux('01.drop_zone'))
  await expect(zone).toBeVisible()
  const items = files.map((f) => ({
    name: f.name,
    mimeType: f.mimeType,
    base64: f.buffer.toString('base64'),
  }))
  const dataTransfer = await page.evaluateHandle((list) => {
    const dt = new DataTransfer()
    for (const item of list) {
      const bytes = Uint8Array.from(atob(item.base64), (c) => c.charCodeAt(0))
      dt.items.add(new File([bytes], item.name, { type: item.mimeType }))
    }
    return dt
  }, items)
  await zone.dispatchEvent('drop', { dataTransfer })
  await dataTransfer.dispose()
}

/**
 * `01.file_pick` 의 파일 입력으로 고른다.
 * 실제 `<input type=file>` 위치가 명세에 없어 페이지 전체에서 찾는다. 시험이 스텁에서 먼저 실패하도록 `01.drop_zone` 보임은 먼저 단언한다.
 */
export async function pickFiles(page: Page, files: UploadFile[]): Promise<void> {
  await expect(page.locator(ux('01.drop_zone'))).toBeVisible()
  const input = page.locator('input[type="file"]')
  await expect(input).toHaveCount(1)
  await input.setInputFiles(files)
}

// ---------------------------------------------------------------------------
// 반복 요소와 열 확인 줄

/**
 * 반복 요소의 줄을 고른다. 목록 `listKey` 안에서 `text` 가 든 요소 가운데 `buttonKey` 를 품은 가장 깊은 요소다.
 * 항목마다 빼기·근거 보기 버튼이 있다는 명세에 기댄다. 정렬 순서에는 기대지 않는다.
 */
export function rowOf(page: Page, listKey: string, buttonKey: string, text: string): Locator {
  return page
    .locator(ux(listKey))
    .locator('*')
    .filter({ hasText: text, has: page.locator(ux(buttonKey)) })
    .last()
}

/** 열 확인의 열 선택(`<select>`). key 가 select 자신이거나 그 감싸개여도 찾는다. */
export function mapSelect(page: Page, key: string): Locator {
  return page.locator(`select${ux(key)}, ${ux(key)} select`)
}

/**
 * 열 확인의 한 항목 줄. 이 항목의 열 선택을 품고 다른 항목의 열 선택은 품지 않는 가장 바깥 요소다.
 * 미리보기는 이 줄 안에서 찾는다.
 */
export function mapRow(page: Page, key: string): Locator {
  const others = page.locator(`[data-ux-key^="ux.market_settlement_check.01.map_"]:not(${ux(key)})`)
  return page.locator('*').filter({ has: page.locator(ux(key)), hasNot: others }).first()
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * 미리보기 값 여럿이 차례로 든 줄을 가리키는 정규식. `numeric` 이면 천 단위 쉼표는 있어도 없어도 같은 값으로 본다.
 */
export function previewPattern(values: readonly string[], numeric = false): RegExp {
  const fragment = (value: string): string => {
    const escaped = escapeRegExp(value)
    return numeric ? escaped.replace(/\B(?=(\d{3})+(?!\d))/g, ',?') : escaped
  }
  return new RegExp(values.map(fragment).join('[\\s\\S]*'))
}

// ---------------------------------------------------------------------------
// 흐름

/**
 * 두 파일을 올리고 열 연결을 확인한 뒤 대조를 시작해 결과 화면에 닿을 때까지 간다.
 * 차이 0건이면 기본 거르기에 따라 표 자리가 빈 문구일 수 있어 표가 아니라 주소와 `02.diff_count` 로 도착을 본다.
 */
export async function reachResult(page: Page, files: UploadFile[]): Promise<void> {
  await page.goto('/')
  await pickFiles(page, files)
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeEnabled()
  await start.click()
  await expect(page).toHaveURL(/\/result\/?$/)
  await expect(page.locator(ux('02.diff_count'))).toBeVisible()
}

/**
 * 이미 열린 `/` 에서 두 파일을 올려 대조를 시작하고 결과 화면에 닿을 때까지 간다.
 * `reachResult` 와 달리 페이지를 새로 열지 않아 연결이 끊긴 채로도 쓸 수 있다.
 */
export async function uploadAndReconcile(page: Page, files: UploadFile[]): Promise<void> {
  await pickFiles(page, files)
  await expect(page.locator(ux('01.col_map'))).toBeVisible()
  const start = page.locator(ux('01.start_button'))
  await expect(start).toBeEnabled()
  await start.click()
  await expect(page).toHaveURL(/\/result\/?$/)
  await expect(page.locator(ux('02.diff_count'))).toBeVisible()
}

/** 내려받은 파일의 바이트를 읽는다. */
export async function readDownload(download: Download): Promise<Buffer> {
  return readFile(await download.path())
}

/** 결과 화면의 `02.csv_download` 를 눌러 받은 CSV 바이트를 돌려준다. */
export async function downloadCsv(page: Page): Promise<Buffer> {
  const button = page.locator(ux('02.csv_download'))
  await expect(button).toBeVisible()
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()])
  return readDownload(download)
}
