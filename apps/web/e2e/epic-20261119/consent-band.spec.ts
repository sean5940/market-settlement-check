// 동의 띠 인수 시험(TC-005·008). 동의 전 상태에서 시작하고 요소는 probe 값으로 견준다.
// 동의 띠의 세 문구는 배포본을 따르므로 글자는 견주지 않고 data-sdlc-consent 속성과 Key 로만 찾는다.
import { test } from '@playwright/test'
import { NARROW, epic, expect, hydrated, overlapArea, probe } from './helpers'

test.describe('375×667', () => {
  test.use({ viewport: NARROW })

  test('TC-epic-20261119-005 동의 띠 안에 수락·거절 버튼이 둘 다 보이고 각각 44px 이상이다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    const p = await probe(page, {
      band: epic('consent_band'),
      accept: epic('consent_accept'),
      reject: epic('consent_reject'),
    })

    expect(p.els.band.count, 'consent_band 가 문서에 하나다').toBe(1)
    expect(p.els.band.visible, 'consent_band 가 보인다').toBe(true)
    expect(p.els.accept.count, 'consent_accept 가 문서에 하나다').toBe(1)
    expect(p.els.reject.count, 'consent_reject 가 문서에 하나다').toBe(1)
    expect(p.els.accept.containedBy, 'consent_accept 가 consent_band 의 자손이다').toContain('band')
    expect(p.els.reject.containedBy, 'consent_reject 가 consent_band 의 자손이다').toContain('band')
    expect(p.els.accept.sdlc, 'consent_accept 의 data-sdlc-consent').toBe('accept')
    expect(p.els.reject.sdlc, 'consent_reject 의 data-sdlc-consent').toBe('reject')

    for (const name of ['accept', 'reject'] as const) {
      const info = p.els[name]
      expect(info.visible, `${name} 버튼이 보인다`).toBe(true)
      expect(info.inViewport, `${name} 버튼의 사각형이 뷰포트 안에 통째로 든다`).toBe(true)
      // 박스가 없으면 0 이 되어 아래 견줌이 통과하지 않는다.
      expect(info.box?.height ?? 0, `${name} 버튼의 높이가 44 이상이다`).toBeGreaterThanOrEqual(44)
    }

    const acceptBox = p.els.accept.box
    const rejectBox = p.els.reject.box
    expect(acceptBox, 'consent_accept 의 사각형이 있다').not.toBeNull()
    expect(rejectBox, 'consent_reject 의 사각형이 있다').not.toBeNull()
    if (acceptBox !== null && rejectBox !== null) {
      expect(overlapArea(acceptBox, rejectBox), '두 버튼의 사각형이 겹치지 않는다').toBe(0)
    }
  })
})

test.describe('375×667 다크 색 구성표', () => {
  test.use({ viewport: NARROW, colorScheme: 'dark' })

  test('TC-epic-20261119-008 다크 모드에서 동의 띠 위 구분선 색이 DESIGN.md 의 dark-rule 값이다', async ({ page }) => {
    await page.goto('/')
    await hydrated(page, 'band')
    const p = await probe(page, {
      band: epic('consent_band'),
      title: epic('service_title'),
    })

    expect(p.els.band.count, 'consent_band 가 문서에 하나다').toBe(1)
    expect(p.els.band.style.borderTopColor, 'consent_band 의 border-top-color 가 dark-rule 값이다').toBe('rgb(44, 57, 53)')
    expect(p.els.band.style.borderTopWidth, 'consent_band 의 border-top-width 가 0 이 아니다').not.toBe('0px')
    expect(p.els.title.count, 'service_title 이 문서에 있다').toBe(1)
    expect(p.els.title.closestHeader, 'service_title 을 품은 header 가 있다').not.toBeNull()
    expect(p.els.title.closestHeader?.borderBottomColor ?? '', 'header 의 border-bottom-color 가 dark-rule 값이다').toBe(
      'rgb(44, 57, 53)',
    )
  })
})
