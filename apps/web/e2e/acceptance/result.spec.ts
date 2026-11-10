// 결과 화면 TC 025~029·053 (UX-market-settlement-check-02).
// 관측 결과와 문구는 context/TASK-0b.md 2절 원문 그대로 단언한다.
// 결과 표 정렬 순서에는 기대지 않고 묶음 키 문자열이 든 행으로 고른다.
import {
  expect,
  fcpPair,
  fmixPair,
  fnodiffPair,
  previewPattern,
  reachResult,
  readDownload,
  rowOf,
  test,
  ux,
} from './helpers'
import {
  FMIX_DIFF_COUNT,
  FMIX_ORDER_ROWS,
  FMIX_SETTLE_ROWS,
  FMIX_SUMMARY,
  FMIX_TOTAL_COUNT,
  SS_ORDER_HEADERS,
  SS_SETTLE_HEADERS,
  fcpKey,
  fmixKey,
  type CategoryLabel,
  type Row,
} from '../../test/acceptance/fixtures/rows'
import type { Page } from '@playwright/test'

const RESULT_URL = /\/result\/?$/
const PRICING_URL = /\/pricing\/?$/
const CSV_HEADER_LINE = '분류,묶음 키,기대 금액,정산 금액 합,차액,주문 행 번호,정산 행 번호'
const REPLACEMENT_CHARACTER = String.fromCharCode(0xfffd)

// 분류 이름마다 요약 칸(거르기 버튼)의 UX Key.
const SUMMARY_KEYS: Readonly<Record<CategoryLabel, string>> = {
  미정산: '02.filter_unsettled',
  '공제액 차이': '02.filter_deduction',
  '중복 정산': '02.filter_duplicate',
  '주문 없는 정산': '02.filter_orphan',
  일치: '02.filter_matched',
  '정산 대기': '02.filter_pending',
  '대조 기간 밖': '02.filter_out_of_window',
}

// 금액 표시: 천 단위 쉼표와 「원」, 음수는 앞에 `-`.
const won = (amount: number): string => `${amount < 0 ? '-' : ''}${Math.abs(amount).toLocaleString('en-US')}원`

const resultRows = (page: Page) => page.locator(ux('02.result_table')).locator(ux('02.row_open'))
const rowByKey = (page: Page, matchKey: string) => rowOf(page, '02.result_table', '02.row_open', matchKey)

// 같은 줄에 원래 열 이름과 값이 차례로 보이는지 본다. 값은 원본 셀 문자열이다.
function pairPatterns(headers: readonly string[], row: Row): RegExp[] {
  return headers.flatMap((header, index) => {
    const cell = row[index]
    return cell === null ? [] : [previewPattern([header, String(cell)])]
  })
}

// 따옴표를 풀어 주는 한 줄 CSV 분해기. 칸 안에 쉼표가 있어도 따옴표로 묶여 있으면 한 칸으로 읽는다.
function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else if (ch === '"') {
        quoted = false
      } else {
        current += ch
      }
    } else if (ch === '"') {
      quoted = true
    } else if (ch === ',') {
      cells.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current)
  return cells
}

test('TC-market-settlement-check-025 요약 건수·금액이 표와 맞고 거르기와 빈 분류 문구가 돈다', async ({ page }) => {
  await reachResult(page, fmixPair())

  for (const label of Object.keys(FMIX_SUMMARY) as CategoryLabel[]) {
    const cell = page.locator(ux(SUMMARY_KEYS[label]))
    await expect(cell).toContainText(label)
    await expect(cell).toContainText(`${FMIX_SUMMARY[label].count}건`)
    await expect(cell).toContainText(won(FMIX_SUMMARY[label].amount))
  }
  const all = page.locator(ux('02.filter_all'))
  await expect(all).toContainText('전체')
  await expect(all).toContainText(`${FMIX_TOTAL_COUNT}건`)
  await expect(page.locator(ux('02.diff_count'))).toContainText(`차이 ${FMIX_DIFF_COUNT}건`)

  const deduction = page.locator(ux('02.filter_deduction'))
  await deduction.click()
  await expect(deduction).toHaveAttribute('aria-pressed', 'true')
  await expect(resultRows(page)).toHaveCount(1)
  await expect(rowByKey(page, fmixKey(4))).toBeVisible()

  await all.click()
  await expect(resultRows(page)).toHaveCount(FMIX_TOTAL_COUNT)

  const newReconcile = page.locator(ux('02.new_reconcile'))
  await expect(newReconcile).toBeVisible()
  await newReconcile.click()
  await expect(page).toHaveURL((url) => url.pathname === '/')
  await expect(page.locator(ux('01.drop_zone'))).toBeVisible()

  // 새로 대조한 결과가 F-NODIFF 의 것임을 보이려고 처음부터 다시 연다. 이전 세션의 파일 목록이 남았는지에 기대지 않는다.
  await reachResult(page, fnodiffPair())
  const unsettled = page.locator(ux('02.filter_unsettled'))
  await expect(unsettled).toBeVisible()
  await unsettled.click()
  await expect(page.locator(ux('02.empty_filtered'))).toContainText('고른 분류의 건이 없습니다.')
})

test('TC-market-settlement-check-026 차이 0건이면 차이 없음 문구와 정산 대기 건수, 내려받기와 유료 안내가 보인다', async ({ page }) => {
  await reachResult(page, fnodiffPair())

  await expect(page.locator(ux('02.diff_count'))).toContainText('차이 0건')
  const noDiff = page.locator(ux('02.no_diff'))
  await expect(noDiff).toContainText('차이가 없습니다.')
  await expect(noDiff).toContainText('정산 대기 1건은 정산 예정일이 지난 뒤 다시 대조해 보세요.')
  await expect(page.locator(ux('02.csv_download'))).toBeVisible()
  await expect(page.locator(ux('02.upsell'))).toBeVisible()
})

test('TC-market-settlement-check-027 공제액 차이 행의 근거 줄이 원본 파일의 그 행 값과 같다', async ({ page }) => {
  await reachResult(page, fmixPair())
  const open = rowByKey(page, fmixKey(4)).locator(ux('02.row_open'))
  await expect(open).toBeVisible()

  await open.click()

  const panel = page.locator(ux('02.detail_panel'))
  await expect(panel).toBeVisible()
  await expect(panel).toHaveAttribute('role', 'dialog')
  await expect(panel).toContainText('주문 줄')
  await expect(panel).toContainText('fmix-order.xlsx, 5행')
  for (const pattern of pairPatterns(SS_ORDER_HEADERS, FMIX_ORDER_ROWS[3])) {
    await expect(panel).toContainText(pattern)
  }
  await expect(panel).toContainText('정산 줄 1개')
  await expect(panel).toContainText('fmix-settle.csv, 5행')
  for (const pattern of pairPatterns(SS_SETTLE_HEADERS, FMIX_SETTLE_ROWS[3])) {
    await expect(panel).toContainText(pattern)
  }

  const close = page.locator(ux('02.detail_close'))
  await expect(close).toBeVisible()
  await close.click()

  await expect(panel).not.toBeVisible()
  await expect(open).toBeFocused()
})

test('TC-market-settlement-check-028 내려받은 CSV 가 결과 표 전체와 정한 열을 담고 BOM 으로 시작한다', async ({ page }) => {
  await reachResult(page, fmixPair())
  const deduction = page.locator(ux('02.filter_deduction'))
  await expect(deduction).toBeVisible()
  await deduction.click()
  await expect(deduction).toHaveAttribute('aria-pressed', 'true')
  const download = page.locator(ux('02.csv_download'))
  await expect(download).toBeVisible()

  const [file] = await Promise.all([page.waitForEvent('download'), download.click()])

  const bytes = await readDownload(file)
  expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(3))
  expect(text).not.toContain(REPLACEMENT_CHARACTER)
  const lines = text.split(/\r?\n/).filter((line) => line !== '')
  expect(lines[0]).toBe(CSV_HEADER_LINE)
  expect(lines.length - 1).toBe(FMIX_TOTAL_COUNT)
  const line = lines.find((l) => l.includes(fmixKey(4)))
  expect(line).toBeDefined()
  const cells = parseCsvLine(line ?? '')
  const number = (cell: string | undefined): number => Number((cell ?? '').replace(/,/g, ''))
  expect(cells[0]).toBe('공제액 차이')
  expect(cells[1]).toBe(fmixKey(4))
  expect(number(cells[2])).toBe(18000)
  expect(number(cells[3])).toBe(17500)
  expect(number(cells[4])).toBe(-500)
  expect(cells[5]).toBe('fmix-order.xlsx:5')
  expect(cells[6]).toBe('fmix-settle.csv:5')
})

test('TC-market-settlement-check-029 결과 화면의 유료 기능 안내에서 가격 안내로 간다', async ({ page }) => {
  await reachResult(page, fmixPair())
  const upsell = page.locator(ux('02.upsell'))
  await expect(upsell).toBeVisible()
  await upsell.scrollIntoViewIfNeeded()
  await expect(upsell).toContainText('여러 마켓 한 번에·지난달과 비교')
  const link = page.locator(ux('02.upsell_pricing'))
  await expect(link).toBeVisible()

  await link.click()

  await expect(page).toHaveURL(PRICING_URL)
  await expect(page.locator(ux('03.price'))).toBeVisible()
  const back = page.locator(ux('03.back_to_result'))
  await expect(back).toBeVisible()
  await back.click()
  await expect(page).toHaveURL(RESULT_URL)
  await expect(page.locator(ux('02.diff_count'))).toContainText(`차이 ${FMIX_DIFF_COUNT}건`)
})

test('TC-market-settlement-check-053 쿠팡 결과 표가 정산 대기 행에 남은 금액을 보인다', async ({ page }) => {
  await reachResult(page, fcpPair())
  const pending = page.locator(ux('02.filter_pending'))
  await expect(pending).toBeVisible()

  await pending.click()

  await expect(resultRows(page)).toHaveCount(1)
  const row = rowByKey(page, fcpKey(1))
  await expect(row).toBeVisible()
  await expect(row).toContainText('정산 대기')
  await expect(row).toContainText('남은 금액 3,000원')
  await expect(page.locator(ux('02.diff_count'))).toContainText('차이 1건')
})
