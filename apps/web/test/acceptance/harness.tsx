// widget 하네스. 화면 시험(TC 014·035·036·047~052)이 같이 쓴다.
// vi.mock 은 호이스팅되므로 시험 파일 맨 위에서 부르고, 대역 본체는 여기서 낸다:
//   vi.mock('@/lib/analytics', () => import('./harness').then((h) => h.analyticsMockFactory()))
// 세션·화면 모듈은 renderApp 안에서 늦게 불러온다. 정적으로 불러오면 대역 팩토리가 이 파일을
// 다시 불러오는 순환이 생긴다.
import { act, render } from '@testing-library/react'
import { createElement, useEffect, useState, type JSX } from 'react'
import { expect, vi } from 'vitest'
import type { AnalyticsEvent } from '@/lib/analytics'
import { detectFormat } from '@/lib/reconcile/detect'
import { readTable } from '@/lib/reconcile/read'
import { reconcile, type Progress, type ReconcileInput } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import type { WorkerResponse } from '@/lib/reconcile/worker-protocol'
import type { SubmitOutcome } from '@/lib/preregister'
import { notifyIntersection } from '../../vitest.setup'
import {
  emptyCsv,
  fcpOrderXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  fnodiffOrderXlsx,
  fnodiffSettleCsv,
  funkCsv,
  reportPdf,
} from './fixtures/build-fixtures'
import { toArrayBuffer } from './helpers'

export { notifyIntersection }

// ---------------------------------------------------------------------------
// 공유 대역

export const routerMock = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  prefetch: vi.fn(),
}

export const trackMock = vi.fn<(event: AnalyticsEvent) => void>()

export const submitMock = vi.fn<(email: string) => Promise<SubmitOutcome>>()

type ReconcileInWorker = (input: ReconcileInput, onProgress: (p: Progress) => void) => Promise<ReconcileResult>

/** 시험이 대신 넣을 reconcileInWorker 구현. null 이면 같은 스레드에서 reconcile 을 부른다. */
export const clientHooks: { reconcileInWorker: ReconcileInWorker | null } = { reconcileInWorker: null }

/** 시험마다 beforeEach 에서 부른다. */
export function resetHarness(): void {
  routerMock.push.mockReset()
  routerMock.replace.mockReset()
  routerMock.back.mockReset()
  routerMock.prefetch.mockReset()
  trackMock.mockReset()
  submitMock.mockReset()
  submitMock.mockResolvedValue({ ok: true })
  clientHooks.reconcileInWorker = null
}

// ---------------------------------------------------------------------------
// vi.mock 팩토리

export function navigationMockFactory() {
  return { useRouter: () => routerMock }
}

export async function analyticsMockFactory() {
  const actual = await vi.importActual<typeof import('@/lib/analytics')>('@/lib/analytics')
  return { ...actual, track: trackMock }
}

export async function preregisterMockFactory() {
  const actual = await vi.importActual<typeof import('@/lib/preregister')>('@/lib/preregister')
  return { ...actual, submitPreregistration: submitMock }
}

// jsdom 의 File 은 arrayBuffer() 지원이 불확실해서 바이트를 따로 적어 둔다.
const fileBytes = new WeakMap<File, Uint8Array>()

export function makeFile(name: string, bytes: Uint8Array): File {
  const file = new File([toArrayBuffer(bytes)], name)
  fileBytes.set(file, bytes)
  return file
}

export function clientMockFactory() {
  return {
    getReconcileWorker: (): never => {
      throw new Error('시험 하네스는 워커를 쓰지 않는다')
    },
    readFileInWorker: async (file: File): Promise<WorkerResponse & { type: 'read_done' }> => {
      const bytes = fileBytes.get(file)
      if (bytes === undefined) throw new Error(`시험 도구 오류: makeFile 로 만들지 않은 파일 ${file.name}`)
      const outcome = readTable(file.name, toArrayBuffer(bytes))
      const detected = outcome.ok ? detectFormat(outcome.table.headers) : null
      return { type: 'read_done', fileId: file.name, outcome, detected }
    },
    reconcileInWorker: (input: ReconcileInput, onProgress: (p: Progress) => void): Promise<ReconcileResult> =>
      clientHooks.reconcileInWorker !== null
        ? clientHooks.reconcileInWorker(input, onProgress)
        : Promise.resolve(reconcile(input, onProgress)),
  }
}

// ---------------------------------------------------------------------------
// 고정 파일 묶음

export const fmixFiles = (): File[] => [
  makeFile('fmix-order.xlsx', fmixOrderXlsx()),
  makeFile('fmix-settle.csv', fmixSettleCsv()),
]

export const fcpFiles = (): File[] => [
  makeFile('fcp-order.xlsx', fcpOrderXlsx()),
  makeFile('fcp-settle.csv', fcpSettleCsv()),
]

export const fnodiffFiles = (): File[] => [
  makeFile('fnodiff-order.xlsx', fnodiffOrderXlsx()),
  makeFile('fnodiff-settle.csv', fnodiffSettleCsv()),
]

export const unknownCsvFile = (): File => makeFile('unknown.csv', funkCsv())
export const emptyCsvFile = (): File => makeFile('empty.csv', emptyCsv())
export const pdfFile = (): File => makeFile('report.pdf', reportPdf())

// ---------------------------------------------------------------------------
// 렌더

export type Screen = 'upload' | 'result' | 'pricing'

type Session = ReturnType<typeof import('@/lib/session/reconcile-session').useReconcileSession>

export interface App {
  container: HTMLElement
  /** 가장 최근 렌더에서 본 세션 상태와 동작 */
  session(): Session
  /** 화면 하나를 그린다. Provider 는 그대로라 세션이 이어진다. */
  show(screen: Screen): void
  /** 화면을 내린다(가격 안내로 갔다가 돌아오는 흐름을 만들 때 쓴다). */
  hide(): void
  add(files: File[]): Promise<void>
  unmount(): void
}

export async function renderApp(initial: Screen | null = 'upload'): Promise<App> {
  const { ReconcileSessionProvider, useReconcileSession } = await import('@/lib/session/reconcile-session')
  const pages = {
    upload: (await import('@/app/page')).default,
    result: (await import('@/app/result/page')).default,
    pricing: (await import('@/app/pricing/page')).default,
  }
  const probe: { session: Session | null; setScreen: (screen: Screen | null) => void } = {
    session: null,
    setScreen: () => {},
  }

  function Probe(): null {
    const session = useReconcileSession()
    useEffect(() => {
      probe.session = session
    })
    return null
  }

  function Stage(): JSX.Element | null {
    const [screen, setScreen] = useState<Screen | null>(initial)
    useEffect(() => {
      probe.setScreen = setScreen
    }, [])
    return screen === null ? null : createElement(pages[screen])
  }

  const view = render(
    <ReconcileSessionProvider>
      <Probe />
      <Stage />
    </ReconcileSessionProvider>,
  )

  const session = (): Session => {
    expect(probe.session, '세션 훅 값').not.toBeNull()
    return probe.session as Session
  }

  return {
    container: view.container,
    session,
    show: (screen) => {
      act(() => probe.setScreen(screen))
    },
    hide: () => {
      act(() => probe.setScreen(null))
    },
    add: async (files) => {
      await act(async () => {
        await session().addFiles(files)
      })
    },
    unmount: () => view.unmount(),
  }
}

/** 파일을 올리고 대조를 시작해 세션에 결과가 생기게 한다. 결과 화면은 그리지 않는다. */
export async function reachResult(app: App, files: File[]): Promise<void> {
  await app.add(files)
  expect(app.session().files).toHaveLength(files.length)
  let block: Awaited<ReturnType<Session['start']>> = null
  await act(async () => {
    block = await app.session().start()
  })
  expect(block).toBeNull()
  expect(app.session().result).not.toBeNull()
}

// ---------------------------------------------------------------------------
// 조회·대기

const UX_PREFIX = 'ux.market_settlement_check.'

const selectorOf = (key: string): string => `[data-ux-key="${UX_PREFIX}${key}"]`

/** 요소가 없으면 AssertionError 로 멈춘다(getBy* 의 다른 오류 종류를 피한다). */
export function must(container: HTMLElement, key: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(selectorOf(key))
  expect(element, `${key} 요소`).not.toBeNull()
  return element as HTMLElement
}

/** 요소가 없으면 null. 없다는 단언은 같은 시험에서 다른 요소가 있다는 단언 뒤에 둔다. */
export function maybe(container: HTMLElement, key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(selectorOf(key))
}

/** 마이크로태스크를 비워 await 중인 상태 갱신이 끝나게 한다. 타이머는 건드리지 않는다. */
export async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i += 1) await Promise.resolve()
  })
}

/** track 대역이 받은 호출 중 이름이 같은 것만 차례로 돌려준다. */
export function tracked<N extends AnalyticsEvent['name']>(name: N): Extract<AnalyticsEvent, { name: N }>[] {
  return trackMock.mock.calls
    .map((call) => call[0])
    .filter((event): event is Extract<AnalyticsEvent, { name: N }> => event.name === name)
}
