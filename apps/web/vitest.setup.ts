import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// 드레인이 여러 worker 와 시험을 함께 돌리면 jsdom 시험이 기본 5초를 넘겨 흔들린다. 시간 제한만 늘린다.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 })

// jsdom 에는 IntersectionObserver 가 없다. 관찰 대상과 콜백을 기록하는 대역을 전역에 둔다.
// 시험은 notifyIntersection(target, ratio) 로 관찰 대상에 intersectionRatio 를 알린다.
export class MockIntersectionObserver {
  static readonly instances: MockIntersectionObserver[] = []

  readonly root: Element | Document | null
  readonly rootMargin: string
  readonly thresholds: ReadonlyArray<number>
  readonly targets = new Set<Element>()

  constructor(
    readonly callback: IntersectionObserverCallback,
    options: IntersectionObserverInit = {},
  ) {
    this.root = options.root ?? null
    this.rootMargin = options.rootMargin ?? '0px'
    const threshold = options.threshold ?? 0
    this.thresholds = Array.isArray(threshold) ? threshold : [threshold]
    MockIntersectionObserver.instances.push(this)
  }

  observe(target: Element): void {
    this.targets.add(target)
  }

  unobserve(target: Element): void {
    this.targets.delete(target)
  }

  disconnect(): void {
    this.targets.clear()
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  // 이 관찰자가 target 을 보고 있으면 intersectionRatio 를 담은 항목으로 콜백을 부른다.
  trigger(target: Element, intersectionRatio: number): void {
    if (!this.targets.has(target)) return
    const rect = target.getBoundingClientRect()
    const entry = {
      target,
      intersectionRatio,
      isIntersecting: intersectionRatio > 0,
      boundingClientRect: rect,
      intersectionRect: rect,
      rootBounds: null,
      time: performance.now(),
    } as IntersectionObserverEntry
    this.callback([entry], this as unknown as IntersectionObserver)
  }
}

// target 을 관찰하는 모든 대역 관찰자에 intersectionRatio 를 알린다.
export function notifyIntersection(target: Element, intersectionRatio: number): void {
  for (const observer of MockIntersectionObserver.instances) {
    observer.trigger(target, intersectionRatio)
  }
}

Object.defineProperty(globalThis, 'IntersectionObserver', {
  configurable: true,
  writable: true,
  value: MockIntersectionObserver,
})

// jsdom 에는 ResizeObserver 도 없다. 관찰을 시작해도 콜백을 부르지 않는 빈 대역을 없을 때만 전역에 둔다.
class NoopResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: NoopResizeObserver,
  })
}

afterEach(() => {
  cleanup()
  MockIntersectionObserver.instances.length = 0
})
