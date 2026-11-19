// 아래 고정 요소 인수 시험(TC-004·006). 동의 전 상태에서 시작한다.
// 고정 요소 집합 F 는 도우미 probe 가 계산된 position 과 100px 스크롤 뒤 사각형으로 구한다.
// [data-bottom-fixed] 는 이 파일이 개수와 값을 견주는 데만 쓴다.
import { test } from '@playwright/test'
import {
  NARROW,
  epic,
  expect,
  expectBottomVar,
  fmixPair,
  hydrated,
  msc,
  pickWithChooser,
  probe,
  probeEdges,
  scrollEnd,
  scrollTop,
  type Probe,
} from './helpers'

test.use({ viewport: NARROW })

// 고정 요소가 동의 띠 하나뿐이고 덮는 높이가 133px 이하이며 [data-bottom-fixed] 가 consent 하나인지 견준다.
function expectOnlyBand(p: Probe, label: string): void {
  expect(p.fixed.length, `${label}: F 의 원소가 하나다`).toBe(1)
  expect(p.fixed[0]?.relatedToBand ?? false, `${label}: F 의 원소가 consent_band 와 같은 띠다`).toBe(true)
  expect(p.coverHeight, `${label}: 덮는 높이가 133px 이하다`).toBeLessThanOrEqual(133)
  expect(p.bottomFixed.count, `${label}: [data-bottom-fixed] 요소가 문서에 하나다`).toBe(1)
  expect(p.bottomFixed.values[0], `${label}: [data-bottom-fixed] 의 값이 consent 다`).toBe('consent')
  expect(p.bottomFixed.positions[0], `${label}: [data-bottom-fixed] 의 position 이 fixed 다`).toBe('fixed')
}

// 대조 시작 버튼을 품은 footer 가 아래에 고정되어 있지 않고 [data-bottom-fixed] 도 없는지 견준다.
function expectPlainFooter(p: Probe, label: string): void {
  expect(p.els.start.count, `${label}: 01.start_button 이 문서에 있다`).toBeGreaterThan(0)
  const footer = p.els.start.closestFooter
  expect(footer, `${label}: 01.start_button 을 품은 footer 가 있다`).not.toBeNull()
  if (footer !== null) {
    expect(footer.position, `${label}: footer 의 position 이 fixed 가 아니다`).not.toBe('fixed')
    expect(footer.position, `${label}: footer 의 position 이 sticky 가 아니다`).not.toBe('sticky')
    expect(footer.hasBottomFixedAttr, `${label}: footer 에 [data-bottom-fixed] 가 없다`).toBe(false)
  }
}

test('TC-epic-20261119-004 동의 전 세 화면에서 고정 요소는 동의 띠 하나이고 133px 이하만 덮는다', async ({ page }) => {
  test.setTimeout(60_000)
  const targets = { band: epic('consent_band'), start: msc('01.start_button') }

  // (가) 첫 화면
  await page.goto('/')
  await hydrated(page, 'band')
  const first = await probeEdges(page, targets)
  expectOnlyBand(first.top, '(가) 맨 위')
  expectOnlyBand(first.bottom, '(가) 맨 아래')
  expectPlainFooter(first.top, '(가) 맨 위')
  expectPlainFooter(first.bottom, '(가) 맨 아래')

  // (나) 두 파일을 올린 뒤
  await pickWithChooser(page, fmixPair())
  await expect
    .poll(
      async () => {
        const text = (await probe(page, { list: msc('01.file_list') })).els.list.text
        return text.includes('fmix-order.xlsx') && text.includes('fmix-settle.csv')
      },
      { message: '01.file_list 에 두 파일 이름이 보인다', timeout: 10_000 },
    )
    .toBe(true)
  const uploaded = await probeEdges(page, targets)
  expectOnlyBand(uploaded.top, '(나) 맨 위')
  expectOnlyBand(uploaded.bottom, '(나) 맨 아래')
  expectPlainFooter(uploaded.top, '(나) 맨 위')
  expectPlainFooter(uploaded.bottom, '(나) 맨 아래')

  // (다) 대조 시작 버튼을 화면에 들여 눌러 /result 로 간다. 앞의 단언이 먼저 깨지므로 구현 전에는 이 클릭에 닿지 않는다.
  await scrollTop(page)
  const start = page.locator(msc('01.start_button'))
  await start.scrollIntoViewIfNeeded()
  await expect(start).toBeEnabled()
  await start.click()
  // 파일 읽기와 대조를 거쳐 넘어가므로 기본 5초보다 길게 기다린다.
  await expect(page).toHaveURL(/\/result\/?$/, { timeout: 15_000 })
  await hydrated(page, 'band')
  const result = await probeEdges(page, targets)
  expectOnlyBand(result.top, '(다) 맨 위')
  expectOnlyBand(result.bottom, '(다) 맨 아래')
  expect(result.top.bottomFixed.values, '(다) 맨 위: action-bar 가 없다').not.toContain('action-bar')
  expect(result.bottom.bottomFixed.values, '(다) 맨 아래: action-bar 가 없다').not.toContain('action-bar')

  // (라) 새 문서로 가격 안내를 연다.
  await page.goto('/pricing')
  await hydrated(page, 'band')
  const pricing = await probeEdges(page, targets)
  expectOnlyBand(pricing.top, '(라) 맨 위')
  expectOnlyBand(pricing.bottom, '(라) 맨 아래')
  expect(pricing.top.bottomFixed.values, '(라) 맨 위: action-bar 가 없다').not.toContain('action-bar')
  expect(pricing.bottom.bottomFixed.values, '(라) 맨 아래: action-bar 가 없다').not.toContain('action-bar')

  // 덧붙임: 동의를 고른 뒤에는 띠가 없고 행동 바 하나만 아래에 고정된다.
  for (const value of ['denied', 'granted']) {
    await page.evaluate((v) => window.localStorage.setItem('msc-consent', v), value)
    await page.goto('/')
    await hydrated(page, 'start')
    const p = await probe(page, targets)
    expect(p.els.band.count, `${value}: consent_band 가 문서에 없다`).toBe(0)
    expect(p.bottomFixed.count, `${value}: [data-bottom-fixed] 요소가 문서에 하나다`).toBe(1)
    expect(p.bottomFixed.values[0], `${value}: [data-bottom-fixed] 의 값이 action-bar 다`).toBe('action-bar')
    expect(p.bottomFixed.positions[0], `${value}: [data-bottom-fixed] 의 position 이 fixed 다`).toBe('fixed')
    expect(p.bottomFixed.hasStartButton[0], `${value}: [data-bottom-fixed] 가 01.start_button 을 품는다`).toBe(true)
    expectBottomVar(p, value, { bodyPadding: false })
  }
})

test('TC-epic-20261119-006 가격 안내의 사전 등록 버튼이 띠와 겹치지 않고 뷰포트 안에 통째로 보인다', async ({ page }) => {
  await page.goto('/pricing')
  await hydrated(page, 'band')
  const targets = { submit: msc('03.preregister_submit') }

  // 버튼이 있을 때만 화면에 들인다. 없으면 기다리지 않고 아래 값 단언으로 넘어간다.
  const submit = page.locator(targets.submit)
  if ((await submit.count()) > 0) {
    await submit.first().scrollIntoViewIfNeeded()
  }
  const nearby = await probe(page, targets)
  expectSubmitClear(nearby, '(가) 화면에 들인 뒤')

  // (나) 문서 끝까지 내린다.
  await scrollEnd(page)
  const end = await probe(page, targets)
  expectSubmitClear(end, '(나) 문서 끝')
  const bandTop = Math.min(...end.fixed.map((f) => f.box.top))
  expect(end.els.submit.box?.bottom ?? NaN, '(나) 버튼의 아래 끝이 F 의 위 끝보다 위다').toBeLessThan(bandTop)
})

// 사전 등록 버튼이 보이고 글자가 사전 등록이며 뷰포트 안에 통째로 들고 F 에 가리지 않는지, 아래 여백 값이 맞는지 견준다.
function expectSubmitClear(p: Probe, label: string): void {
  const info = p.els.submit
  expect(info.count, `${label}: 03.preregister_submit 이 문서에 있다`).toBeGreaterThan(0)
  expect(info.visible, `${label}: 버튼이 보인다`).toBe(true)
  expect(info.text, `${label}: 버튼의 글자`).toBe('사전 등록')
  expect(info.inViewport, `${label}: 버튼의 사각형이 뷰포트(0~375, 0~667) 안에 통째로 든다`).toBe(true)
  expect(info.overlapsFixed, `${label}: 버튼이 F 에 가리지 않는다`).toBe(false)
  expect(p.fixed.length, `${label}: F 는 비어 있지 않다`).toBeGreaterThan(0)
  expectBottomVar(p, label)
}
