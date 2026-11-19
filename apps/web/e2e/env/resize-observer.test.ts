// 시험 환경 확인(vitest). jsdom 에 없는 ResizeObserver 를 setup 이 빈 대역으로 채우는지 본다.
// 제품 코드를 부르지 않는다.
import { describe, expect, it } from 'vitest'

describe('jsdom ResizeObserver 대역', () => {
  it('env: ResizeObserver 가 함수이고 관찰과 해제가 오류 없이 돈다', () => {
    expect(typeof ResizeObserver).toBe('function')
    const observer = new ResizeObserver(() => {})
    expect(() => observer.observe(document.body)).not.toThrow()
    expect(() => observer.disconnect()).not.toThrow()
  })

  it('env: 관찰을 시작해도 콜백은 불리지 않는다', async () => {
    let calls = 0
    const observer = new ResizeObserver(() => {
      calls += 1
    })
    observer.observe(document.body)
    observer.unobserve(document.body)
    await new Promise((resolve) => setTimeout(resolve, 0))
    observer.disconnect()
    expect(calls).toBe(0)
  })
})
