// 세 화면 공통 바닥 줄. 법적 링크 둘의 이동 경로와 그 밖의 글자가 없는지 본다.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiteFooter } from '@/components/site-footer'

describe('바닥 줄', () => {
  it('「개인정보처리방침」을 누르면 /privacy, 「운영자 정보」를 누르면 /operator 로 간다', () => {
    render(<SiteFooter />)

    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByRole('link', { name: '개인정보처리방침' })).toHaveAttribute('href', '/privacy')
    expect(footer.getByRole('link', { name: '운영자 정보' })).toHaveAttribute('href', '/operator')
  })

  it('바닥 줄에는 두 링크 글자 말고 운영자 이름·번호 같은 다른 글자가 없다', () => {
    render(<SiteFooter />)

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getAllByRole('link')).toHaveLength(2)
    expect(footer.textContent).toBe('개인정보처리방침운영자 정보')
  })
})
