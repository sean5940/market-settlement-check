// 이 에픽 인수 시험(Playwright)이 함께 쓰는 도우미.
// 이 에픽의 새 Key·속성은 locator 로 기다리지 않는다. 요소가 없을 때 시간 초과가 아니라 값 단언으로 떨어지게
// probe 가 page.evaluate 한 번으로 값을 모두 뽑아 오고, 시험은 그 값을 일반 expect 로 견준다.
// 앞 에픽 e2e/acceptance/helpers.ts 에서는 아무것도 가져오지 않는다(그 test 는 동의를 denied 로 미리 넣는다).
import { expect as baseExpect, type Page } from '@playwright/test'
import { fmixOrderXlsx, fmixSettleCsv } from '../../test/acceptance/fixtures/build-fixtures'

// 단언의 제한 시간. 앞 에픽 도우미와 같은 값이다.
export const expect = baseExpect.configure({ timeout: 5000 })

export const NARROW = { width: 375, height: 667 } as const
export const WIDE = { width: 1280, height: 800 } as const

/** 앞 에픽 Key. `01.file_pick` 꼴로 넘긴다. */
export const msc = (key: string): string => `[data-ux-key="ux.market_settlement_check.${key}"]`
/** 이 에픽 Key. `service_title` 꼴로 넘긴다. */
export const epic = (name: string): string => `[data-ux-key="ux.epic_20261119.01.${name}"]`

// 사각형이 맞닿는 줄에서 소수점 반올림 오차가 겹침으로 읽히지 않게 하는 여유(px).
const EDGE_TOLERANCE = 0.5
// 고정 요소 판정에서 100px 스크롤 뒤에도 사각형이 그대로라고 볼 오차(px).
const SAME_RECT_TOLERANCE = 0.5

export interface Box {
  top: number
  left: number
  right: number
  bottom: number
  width: number
  height: number
}

export interface Host {
  position: string
  borderBottomColor: string
  hasBottomFixedAttr: boolean
}

export interface ElInfo {
  /** 선택자가 문서에서 찾은 개수. 없으면 0 */
  count: number
  /** 첫 요소의 사각형이 0 이 아니고 계산된 visibility 가 visible */
  visible: boolean
  /** 사각형이 0~너비, 0~높이 안에 통째로 든다 */
  inViewport: boolean
  box: Box | null
  /** innerText 의 공백을 하나로 접고 앞뒤를 자른 값 */
  text: string
  /** 대문자 태그 이름. 없으면 '' */
  tag: string
  scope: string | null
  /** data-sdlc-consent 속성값 */
  sdlc: string | null
  /** 다른 대상 이름 가운데 이 요소를 품은 것 */
  containedBy: string[]
  style: { position: string; borderTopColor: string; borderTopWidth: string }
  closestFooter: Host | null
  closestHeader: Host | null
  /** 고정 요소 집합 F 의 어느 사각형과도 겹친 넓이가 0 보다 크다 */
  overlapsFixed: boolean
}

export interface FixedInfo {
  tag: string
  position: string
  box: Box
  /** 동의 띠(epic('consent_band'))와 같거나 조상·자손 관계다 */
  relatedToBand: boolean
}

export interface Probe {
  viewport: { width: number; height: number }
  scrollY: number
  h1Count: number
  /** document.body.innerText */
  bodyText: string
  /** 고정 요소 집합 F */
  fixed: FixedInfo[]
  /** F 사각형 가운데 뷰포트 안 부분의 높이 합 */
  coverHeight: number
  /** [data-bottom-fixed] 요소들. 속성은 읽기만 하고 F 를 구하는 데 쓰지 않는다 */
  bottomFixed: {
    count: number
    values: Array<string | null>
    positions: string[]
    heights: number[]
    hasStartButton: boolean[]
  }
  /** documentElement 의 --bottom-fixed-h 계산값 */
  rootVar: string
  bodyPaddingBottom: number
  /** targets 의 키마다 하나. 없는 요소도 count 0 으로 채운다 */
  els: Record<string, ElInfo>
}

interface MeasureArg {
  targets: Record<string, string>
  bandSelector: string
  startSelector: string
  edgeTolerance: number
  sameRectTolerance: number
}

// page.evaluate 로 브라우저에 직렬화되어 가는 함수다. 바깥 심볼(상수·다른 함수·import)을 참조하지 않는다.
// 어느 줄에서도 던지지 않는다. 요소가 없으면 빈 값으로 채운다.
const measure = async (arg: MeasureArg): Promise<Probe> => {
  const nextFrame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()))
  await nextFrame()
  await nextFrame()

  const toBox = (r: DOMRect): Box => ({
    top: r.top,
    left: r.left,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  })
  const span = (a0: number, a1: number, b0: number, b1: number): number => {
    const s = Math.min(a1, b1) - Math.max(a0, b0)
    return s > arg.edgeTolerance ? s : 0
  }
  const overlap = (a: Box, b: Box): number =>
    span(a.left, a.right, b.left, b.right) * span(a.top, a.bottom, b.top, b.bottom)
  const shown = (el: Element): boolean => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility === 'visible'
  }
  const textOf = (el: Element): string => {
    const raw = (el as HTMLElement).innerText
    return (typeof raw === 'string' ? raw : el.textContent || '').replace(/\s+/g, ' ').trim()
  }

  const viewW = window.innerWidth
  const viewH = window.innerHeight
  const scrollY0 = window.scrollY
  const scrollMax = document.documentElement.scrollHeight - viewH

  // 고정 요소 집합 F: 계산된 position 이 fixed·sticky 이고 보이는 요소.
  const candidates: Array<{ el: Element; box: Box }> = []
  for (const el of Array.from(document.querySelectorAll('*'))) {
    const position = getComputedStyle(el).position
    if ((position === 'fixed' || position === 'sticky') && shown(el)) {
      candidates.push({ el, box: toBox(el.getBoundingClientRect()) })
    }
  }

  let kept: Array<{ el: Element; box: Box }>
  // 1px 도 못 움직이는 문서는 스크롤되지 않는 것으로 본다. 그만큼만 움직이면 모든 사각형이 오차 안에서 그대로로 읽힌다.
  if (scrollMax >= 1) {
    // 문서가 스크롤되면 갈 수 있는 쪽으로 100px(모자라면 갈 수 있는 만큼) 움직여 사각형이 그대로인 것만 남긴다.
    const down = Math.min(100, scrollMax - scrollY0)
    const delta = down > 0 ? down : -Math.min(100, scrollY0)
    window.scrollTo({ top: scrollY0 + delta, behavior: 'instant' })
    kept = candidates.filter(({ el, box }) => {
      const now = toBox(el.getBoundingClientRect())
      const tol = arg.sameRectTolerance
      return (
        Math.abs(now.top - box.top) <= tol &&
        Math.abs(now.left - box.left) <= tol &&
        Math.abs(now.right - box.right) <= tol &&
        Math.abs(now.bottom - box.bottom) <= tol
      )
    })
    window.scrollTo({ top: scrollY0, behavior: 'instant' })
  } else {
    // 스크롤되지 않는 문서는 fixed 만 든다.
    kept = candidates.filter(({ el }) => getComputedStyle(el).position === 'fixed')
  }
  // 그런 조상이 있는 요소는 뺀다.
  const fixedSet = kept.filter(({ el }) => !kept.some((other) => other.el !== el && other.el.contains(el)))

  const band = document.querySelector(arg.bandSelector)
  const fixed: FixedInfo[] = fixedSet.map(({ el, box }) => ({
    tag: el.tagName,
    position: getComputedStyle(el).position,
    box,
    relatedToBand: band !== null && (el === band || el.contains(band) || band.contains(el)),
  }))
  let coverHeight = 0
  for (const { box } of fixedSet) {
    coverHeight += Math.max(0, Math.min(box.bottom, viewH) - Math.max(box.top, 0))
  }

  // [data-bottom-fixed] 는 개수·값·높이를 읽기만 한다.
  const marked = Array.from(document.querySelectorAll('[data-bottom-fixed]'))
  const bottomFixed = {
    count: marked.length,
    values: marked.map((el) => el.getAttribute('data-bottom-fixed')),
    positions: marked.map((el) => getComputedStyle(el).position),
    heights: marked.map((el) => el.getBoundingClientRect().height),
    hasStartButton: marked.map((el) => el.querySelector(arg.startSelector) !== null),
  }

  const host = (el: Element | null): Host | null =>
    el === null
      ? null
      : {
          position: getComputedStyle(el).position,
          borderBottomColor: getComputedStyle(el).borderBottomColor,
          hasBottomFixedAttr: el.hasAttribute('data-bottom-fixed'),
        }

  const names = Object.keys(arg.targets)
  const firsts: Record<string, Element | null> = {}
  const counts: Record<string, number> = {}
  for (const name of names) {
    const found = document.querySelectorAll(arg.targets[name])
    counts[name] = found.length
    firsts[name] = found.length > 0 ? found[0] : null
  }

  const els: Record<string, ElInfo> = {}
  for (const name of names) {
    const el = firsts[name]
    if (el === null) {
      els[name] = {
        count: 0,
        visible: false,
        inViewport: false,
        box: null,
        text: '',
        tag: '',
        scope: null,
        sdlc: null,
        containedBy: [],
        style: { position: '', borderTopColor: '', borderTopWidth: '' },
        closestFooter: null,
        closestHeader: null,
        overlapsFixed: false,
      }
      continue
    }
    const rect = el.getBoundingClientRect()
    const box = toBox(rect)
    const style = getComputedStyle(el)
    const visible = rect.width > 0 && rect.height > 0 && style.visibility === 'visible'
    els[name] = {
      count: counts[name],
      visible,
      inViewport: box.left >= 0 && box.top >= 0 && box.right <= viewW && box.bottom <= viewH,
      box,
      text: textOf(el),
      tag: el.tagName,
      scope: el.getAttribute('scope'),
      sdlc: el.getAttribute('data-sdlc-consent'),
      containedBy: names.filter((other) => {
        const outer = firsts[other]
        return other !== name && outer !== null && outer.contains(el)
      }),
      style: {
        position: style.position,
        borderTopColor: style.borderTopColor,
        borderTopWidth: style.borderTopWidth,
      },
      closestFooter: host(el.closest('footer')),
      closestHeader: host(el.closest('header')),
      overlapsFixed: fixedSet.some((f) => overlap(box, f.box) > 0),
    }
  }

  return {
    viewport: { width: viewW, height: viewH },
    scrollY: scrollY0,
    h1Count: document.querySelectorAll('h1').length,
    bodyText: document.body.innerText,
    fixed,
    coverHeight,
    bottomFixed,
    rootVar: getComputedStyle(document.documentElement).getPropertyValue('--bottom-fixed-h').trim(),
    bodyPaddingBottom: Number.parseFloat(getComputedStyle(document.body).paddingBottom),
    els,
  }
}

/** 요소 이름 → 선택자 목록을 받아 현재 화면의 값을 한 번에 뽑는다. 요소가 없어도 던지지 않는다. */
export async function probe(page: Page, targets: Record<string, string>): Promise<Probe> {
  return page.evaluate(measure, {
    targets,
    bandSelector: epic('consent_band'),
    startSelector: msc('01.start_button'),
    edgeTolerance: EDGE_TOLERANCE,
    sameRectTolerance: SAME_RECT_TOLERANCE,
  })
}

/**
 * 첫 화면이 hydration 된 것으로 볼 요소가 보일 때까지 최대 5초 기다린다.
 * 시간이 지나도 던지지 않는다. 요소가 없으면 뒤의 값 단언이 떨어진다.
 */
export async function hydrated(page: Page, kind: 'band' | 'start'): Promise<void> {
  const selector = kind === 'band' ? '[data-sdlc-consent="accept"]' : msc('01.start_button')
  await page
    .locator(selector)
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => undefined)
}

export async function scrollTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

export async function scrollEnd(page: Page): Promise<void> {
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  )
}

/** 선택자의 첫 요소를 화면 가운데로 스크롤한다. 요소가 없으면 false. */
export async function reveal(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel)
    if (el === null) return false
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    return true
  }, selector)
}

/** 스크롤 위치 맨 위와 맨 아래에서 차례로 잰다. */
export async function probeEdges(
  page: Page,
  targets: Record<string, string>,
): Promise<{ top: Probe; bottom: Probe }> {
  await scrollTop(page)
  const top = await probe(page, targets)
  await scrollEnd(page)
  const bottom = await probe(page, targets)
  return { top, bottom }
}

/** 두 사각형이 겹친 넓이. 맞닿은 줄의 반올림 오차(0.5px 이하)는 겹침으로 세지 않는다. */
export function overlapArea(a: Box, b: Box): number {
  const span = (a0: number, a1: number, b0: number, b1: number): number => {
    const s = Math.min(a1, b1) - Math.max(a0, b0)
    return s > EDGE_TOLERANCE ? s : 0
  }
  return span(a.left, a.right, b.left, b.right) * span(a.top, a.bottom, b.top, b.bottom)
}

/** 있다 → 보인다 → 뷰포트 안에 든다 → 고정 요소에 가리지 않는다 순서로 견준다. */
export function expectClear(info: ElInfo, label: string): void {
  expect(info.count, `${label} 이 문서에 있다`).toBeGreaterThan(0)
  expect(info.visible, `${label} 이 보인다`).toBe(true)
  expect(info.inViewport, `${label} 이 뷰포트 안에 통째로 든다`).toBe(true)
  expect(info.overlapsFixed, `${label} 이 고정 요소에 가리지 않는다`).toBe(false)
}

/**
 * [data-bottom-fixed] 가 하나이고 --bottom-fixed-h 가 그 높이를 올림한 정수와 같은지 견준다.
 * 단위 글자는 따지지 않고 parseFloat 로 읽는다. bodyPadding 이 true 면 body 의 padding-bottom 도 같은 값인지 본다.
 */
export function expectBottomVar(p: Probe, label: string, opts: { bodyPadding: boolean } = { bodyPadding: true }): void {
  expect(p.bottomFixed.count, `${label}: [data-bottom-fixed] 요소가 하나다`).toBe(1)
  const expected = Math.ceil(p.bottomFixed.heights[0])
  expect(Number.parseFloat(p.rootVar), `${label}: --bottom-fixed-h 가 고정 요소 높이를 올림한 값이다`).toBe(expected)
  if (opts.bodyPadding) {
    expect(p.bodyPaddingBottom, `${label}: body 의 padding-bottom 이 같은 값이다`).toBe(expected)
  }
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

export const fmixPair = (): UploadFile[] => [
  { name: 'fmix-order.xlsx', mimeType: XLSX_MIME, buffer: Buffer.from(fmixOrderXlsx()) },
  { name: 'fmix-settle.csv', mimeType: CSV_MIME, buffer: Buffer.from(fmixSettleCsv()) },
]

/** `01.file_pick` 을 눌러 열리는 파일 선택 창(filechooser 이벤트)에 파일을 준다. */
export async function pickWithChooser(page: Page, files: UploadFile[]): Promise<void> {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator(msc('01.file_pick')).first().click(),
  ])
  await chooser.setFiles(files)
}
