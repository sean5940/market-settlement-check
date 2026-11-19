// 첫 화면 구성 인수 시험(TC-001·002·003·007). 동의 전이고 올린 파일이 없는 상태에서 시작한다.
// 이 에픽의 새 Key 는 locator 로 기다리지 않고 probe 값으로 견준다. 요소가 없어도 시간 초과가 아니라 단언 불일치로 끝난다.
import { test } from '@playwright/test'
import {
  NARROW,
  WIDE,
  epic,
  expect,
  expectClear,
  fmixPair,
  hydrated,
  msc,
  pickWithChooser,
  probe,
  reveal,
  scrollEnd,
} from './helpers'

test.describe('375×667', () => {
  test.use({ viewport: NARROW })

  test('TC-epic-20261119-001 좁은 폭 스크롤 전 화면에 서비스 이름·설명·파일 선택이 띠에 가리지 않고 보인다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    const p = await probe(page, {
      title: epic('service_title'),
      lead: epic('lead'),
      pick: msc('01.file_pick'),
    })

    expect(p.scrollY, '스크롤하지 않은 상태다').toBe(0)
    expect(p.h1Count, '문서의 h1 은 하나다').toBe(1)
    expect(p.els.title.count, 'service_title 이 문서에 있다').toBeGreaterThan(0)
    expect(p.els.title.tag, 'service_title 이 h1 이다').toBe('H1')
    expect(p.els.title.text, 'service_title 의 글자').toBe('정산 맞춤표')
    expect(p.els.lead.count, 'lead 가 문서에 있다').toBeGreaterThan(0)
    expect(p.els.lead.text, 'lead 의 글자').toBe(
      '스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다.',
    )
    expectClear(p.els.title, 'service_title')
    expectClear(p.els.lead, 'lead')
    expectClear(p.els.pick, '01.file_pick')
    expect(p.fixed.length, 'F 는 비어 있지 않다(동의 띠가 떠 있다)').toBeGreaterThan(0)
  })

  test('TC-epic-20261119-002 결과 예시 하나 안에 「예시」 이름표와 네 분류 이름이 보인다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    await scrollEnd(page)
    const targets = {
      sample: epic('sample'),
      label: epic('sample_label'),
      unsettled: epic('sample_unsettled'),
      deduction: epic('sample_deduction'),
      duplicate: epic('sample_duplicate'),
      orphan: epic('sample_orphan'),
    }
    await reveal(page, targets.sample)
    const p = await probe(page, targets)

    expect(p.els.sample.count, 'sample 이 문서에 하나다').toBe(1)
    expect(p.els.sample.text, 'sample 안의 글자').toContain('대조하면 이렇게 나옵니다')
    expect(p.els.label.text, 'sample_label 의 글자').toBe('예시')

    const categories = [
      ['unsettled', '미정산'],
      ['deduction', '공제액 차이'],
      ['duplicate', '중복 정산'],
      ['orphan', '주문 없는 정산'],
    ] as const
    for (const [name, text] of categories) {
      const info = p.els[name]
      expect(info.count, `${name} 이 문서에 있다`).toBeGreaterThan(0)
      expect(info.text, `${name} 의 글자`).toBe(text)
      expect(info.tag, `${name} 이 th 다`).toBe('TH')
      expect(info.scope, `${name} 의 scope 가 row 다`).toBe('row')
    }

    for (const name of ['label', 'unsettled', 'deduction', 'duplicate', 'orphan'] as const) {
      expect(p.els[name].containedBy, `${name} 이 sample 의 자손이다`).toContain('sample')
    }
    for (const value of ['23,000', '17,500', '40,000', '12,000']) {
      expect(p.els.sample.text, `sample 의 보이는 글자에 예시 값 ${value} 이 있다`).toContain(value)
    }

    // 다섯 요소를 차례로 화면에 들여 각각 보이고 고정 요소에 가리지 않는지 본다.
    for (const name of ['label', 'unsettled', 'deduction', 'duplicate', 'orphan'] as const) {
      await reveal(page, targets[name])
      const q = await probe(page, targets)
      expectClear(q.els[name], name)
    }
  })

  test('TC-epic-20261119-003 좁은 폭에는 끌어다 놓기 문구가 없고 파일 선택으로 올린 파일 이름이 목록에 보인다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    const targets = { hint: epic('drop_hint'), lead: epic('lead'), sample: epic('sample') }
    const before = await probe(page, targets)

    expect(before.bodyText, '파일을 고르기 전 body 의 보이는 글자에 끌어다 가 없다').not.toContain('끌어다')
    expect(before.els.hint.visible, '파일을 고르기 전 drop_hint 는 보이지 않는다').toBe(false)
    // 파일을 고른 뒤 없어졌다는 단언이 빈 화면에서 저절로 통과하지 않게, 파일 0개일 때는 있다는 것을 먼저 견준다.
    expect(before.els.lead.count, '파일을 고르기 전 lead 가 문서에 있다').toBe(1)
    expect(before.els.sample.count, '파일을 고르기 전 sample 이 문서에 있다').toBe(1)

    await pickWithChooser(page, [fmixPair()[0]])
    await expect
      .poll(async () => (await probe(page, { list: msc('01.file_list') })).els.list.text, {
        message: '01.file_list 에 올린 파일 이름이 보인다',
        timeout: 10_000,
      })
      .toContain('fmix-order.xlsx')

    const after = await probe(page, { list: msc('01.file_list'), ...targets })
    expect(after.els.list.visible, '01.file_list 가 보인다').toBe(true)
    expect(after.bodyText, '파일을 고른 뒤 body 의 보이는 글자에 끌어다 가 없다').not.toContain('끌어다')
    expect(after.els.lead.count, '파일을 고른 뒤 lead 가 문서에 없다').toBe(0)
    expect(after.els.sample.count, '파일을 고른 뒤 sample 이 문서에 없다').toBe(0)
  })
})

test.describe('1280×800', () => {
  test.use({ viewport: WIDE })

  test('TC-epic-20261119-007 넓은 폭 스크롤 전 화면에 올리기 영역과 결과 예시가 함께 있고 왼쪽 기준선이 맞는다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    const p = await probe(page, {
      zone: msc('01.drop_zone'),
      sample: epic('sample'),
      title: epic('service_title'),
      lead: epic('lead'),
      hint: epic('drop_hint'),
    })

    expect(p.scrollY, '스크롤하지 않은 상태다').toBe(0)
    expectClear(p.els.zone, '01.drop_zone')
    expectClear(p.els.sample, 'sample')
    // 박스가 없으면 NaN 이 되어 아래 견줌이 저절로 통과하지 않는다.
    const lowest = Math.max(p.els.zone.box?.bottom ?? NaN, p.els.sample.box?.bottom ?? NaN)
    expect(lowest, '두 사각형의 아래 끝 가운데 큰 값이 480 보다 크다').toBeGreaterThan(480)

    expect(p.els.title.count, 'service_title 이 문서에 있다').toBeGreaterThan(0)
    expect(p.els.lead.count, 'lead 가 문서에 있다').toBeGreaterThan(0)
    const leftGap = Math.abs((p.els.title.box?.left ?? NaN) - (p.els.lead.box?.left ?? NaN))
    expect(leftGap, 'service_title 과 lead 의 왼쪽 끝 차이가 1 이하다').toBeLessThanOrEqual(1)

    expect(p.els.hint.count, 'drop_hint 가 문서에 있다').toBeGreaterThan(0)
    expect(p.els.hint.visible, 'drop_hint 가 보인다').toBe(true)
    expect(p.els.hint.text, 'drop_hint 의 글자').toBe('파일을 여기로 끌어다 놓으세요')
  })
})
