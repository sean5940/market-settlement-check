// 세션 Provider. 워커 창구는 하네스 대역(같은 스레드에서 읽고 대조한다)으로 바꾸고 훅 값을 직접 읽는다.
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StartBlock } from '@/lib/reconcile/intake'
import type { ColumnMapping, OrderField, ReconcileResult, SettlementField } from '@/lib/reconcile/types'
import { clientHooks, makeFile, resetHarness } from '@/test/acceptance/harness'
import {
  encryptedXlsx,
  fcpSettleCsv,
  fmixOrderXlsx,
  fmixSettleCsv,
  funkCsv,
} from '@/test/acceptance/fixtures/build-fixtures'
import { reconcile } from '@/lib/reconcile/reconcile'
import { fmixInput } from '@/test/acceptance/helpers'
import { ReconcileSessionProvider, useReconcileSession, useReconcileStatus } from '../reconcile-session'

// 읽기 응답을 붙들어 두는 스위치. 값이 있는 동안 readFileInWorker 는 그 Promise 가 풀릴 때까지 끝나지 않는다.
const readHold = vi.hoisted(() => ({ until: null as Promise<void> | null, failing: new Set<string>() }))

vi.mock('@/lib/reconcile/client', async () => {
  const base = (await import('@/test/acceptance/harness')).clientMockFactory()
  return {
    ...base,
    readFileInWorker: async (file: File) => {
      if (readHold.until !== null) await readHold.until
      if (readHold.failing.has(file.name)) throw new Error('NotReadableError')
      return base.readFileInWorker(file)
    },
  }
})

function renderSession() {
  const view = renderHook(() => ({ session: useReconcileSession(), status: useReconcileStatus() }), {
    wrapper: ReconcileSessionProvider,
  })
  const add = async (files: File[]): Promise<void> => {
    await act(async () => {
      await view.result.current.session.addFiles(files)
    })
  }
  return { ...view, add }
}

const orderFile = (name = 'order.xlsx') => makeFile(name, fmixOrderXlsx())
const settleFile = (name = 'settle.csv') => makeFile(name, fmixSettleCsv())
const unknownFile = (name = 'unknown.csv') => makeFile(name, funkCsv())

describe('세션: 파일 접수', () => {
  beforeEach(() => {
    resetHarness()
    readHold.failing.clear()
  })

  it('주문 xlsx 와 정산 csv 를 올리면 파일 둘이 마켓·종류·행 수·기본 열 연결과 함께 목록에 들어간다', async () => {
    const { result, add } = renderSession()
    await add([orderFile(), settleFile()])

    const [order, settle] = result.current.session.files
    expect(order).toMatchObject({ fileName: 'order.xlsx', market: 'smartstore', kind: 'order', readError: null })
    expect(settle).toMatchObject({ fileName: 'settle.csv', market: 'smartstore', kind: 'settlement', readError: null })
    expect(order?.rowCount).toBe(order?.table?.rows.length)
    expect((order?.mapping as ColumnMapping<OrderField>).orderNo).not.toBeNull()
    expect((settle?.mapping as ColumnMapping<SettlementField>).settleDate).not.toBeNull()
    expect(result.current.status.rejections).toEqual([])
  })

  it('확장자가 xlsx·csv 가 아닌 파일은 목록에 넣지 않고 extension 거절에 파일 이름을 담는다', async () => {
    const { result, add } = renderSession()
    await add([makeFile('report.pdf', new Uint8Array([1, 2, 3])), orderFile()])

    expect(result.current.session.files.map((file) => file.fileName)).toEqual(['order.xlsx'])
    expect(result.current.status.rejections).toEqual([{ reason: 'extension', fileNames: ['report.pdf'] }])
  })

  it('주문 파일 둘을 한꺼번에 올리면 먼저 온 파일만 들어가고 둘째는 order_limit 으로 거절된다', async () => {
    const { result, add } = renderSession()
    await add([orderFile('first.xlsx'), orderFile('second.xlsx')])

    expect(result.current.session.files.map((file) => file.fileName)).toEqual(['first.xlsx'])
    expect(result.current.status.rejections).toEqual([{ reason: 'order_limit', fileNames: ['second.xlsx'] }])
  })

  it('이미 주문 파일이 있을 때 주문 파일을 하나 더 올리면 목록은 그대로고 order_limit 으로 거절된다', async () => {
    const { result, add } = renderSession()
    await add([orderFile('first.xlsx')])
    await add([orderFile('second.xlsx')])

    expect(result.current.session.files.map((file) => file.fileName)).toEqual(['first.xlsx'])
    expect(result.current.status.rejections).toEqual([{ reason: 'order_limit', fileNames: ['second.xlsx'] }])
  })

  it('정산 파일 여섯 개를 한꺼번에 올리면 앞 다섯 개만 들어가고 여섯째는 settlement_limit 으로 거절된다', async () => {
    const { result, add } = renderSession()
    await add([1, 2, 3, 4, 5, 6].map((n) => settleFile(`settle-${n}.csv`)))

    expect(result.current.session.files.map((file) => file.fileName)).toEqual([1, 2, 3, 4, 5].map((n) => `settle-${n}.csv`))
    expect(result.current.status.rejections).toEqual([{ reason: 'settlement_limit', fileNames: ['settle-6.csv'] }])
  })

  it('거절이 있던 뒤 정상 파일만 올리면 거절 목록이 비워진다', async () => {
    const { result, add } = renderSession()
    await add([makeFile('report.pdf', new Uint8Array([1]))])
    expect(result.current.status.rejections).toHaveLength(1)

    await add([settleFile()])
    expect(result.current.status.rejections).toEqual([])
  })

  it('암호가 걸린 xlsx 는 encrypted 읽기 오류로 목록에 들어가고 마켓·종류·열 연결은 비어 있다', async () => {
    const { result, add } = renderSession()
    await add([makeFile('locked.xlsx', encryptedXlsx())])

    expect(result.current.session.files).toHaveLength(1)
    expect(result.current.session.files[0]).toMatchObject({
      fileName: 'locked.xlsx',
      readError: 'encrypted',
      market: null,
      kind: null,
      table: null,
      mapping: null,
    })
  })

  it('머리 행으로 마켓·종류를 알아보지 못한 파일은 목록에 들어가고 직접 고르기 대상으로 표시된다', async () => {
    const { result, add } = renderSession()
    await add([unknownFile()])

    const [file] = result.current.session.files
    expect(file).toMatchObject({ readError: null, market: null, kind: null, mapping: null })
    expect(result.current.status.manualFormat).toEqual([file?.id])
  })

  it('파일 하나를 읽다 실패하면 그 파일만 corrupt 읽기 오류로 목록에 들어가고 나머지 파일은 정상으로 들어간다', async () => {
    readHold.failing.add('broken.csv')
    const { result, add } = renderSession()
    await add([orderFile(), settleFile('broken.csv'), settleFile('ok.csv')])

    const [order, broken, ok] = result.current.session.files
    expect(broken).toMatchObject({ fileName: 'broken.csv', readError: 'corrupt', market: null, kind: null, table: null, mapping: null })
    expect(order).toMatchObject({ fileName: 'order.xlsx', readError: null, kind: 'order' })
    expect(ok).toMatchObject({ fileName: 'ok.csv', readError: null, kind: 'settlement' })
  })

  it('파일을 빼면 목록과 직접 고르기 대상에서 모두 사라진다', async () => {
    const { result, add } = renderSession()
    await add([unknownFile(), settleFile()])
    const unknownId = result.current.session.files[0]?.id ?? ''

    act(() => result.current.session.removeFile(unknownId))

    expect(result.current.session.files.map((file) => file.fileName)).toEqual(['settle.csv'])
    expect(result.current.status.manualFormat).toEqual([])
  })
})

describe('세션: 직접 고르기와 열 연결', () => {
  beforeEach(() => {
    resetHarness()
  })

  async function withUnknownFile() {
    const rendered = renderSession()
    await rendered.add([unknownFile()])
    const id = rendered.result.current.session.files[0]?.id ?? ''
    const pick = (market: 'smartstore' | 'coupang' | null, kind: 'order' | 'settlement' | null) =>
      act(() => rendered.result.current.session.pickFormat(id, market, kind))
    const file = () => rendered.result.current.session.files[0]
    return { ...rendered, id, pick, file }
  }

  it('형식을 못 알아본 파일에 마켓과 종류를 둘 다 고르면 그 종류의 기본 열 연결이 만들어진다', async () => {
    const { pick, file } = await withUnknownFile()
    pick('coupang', 'order')

    expect(file()).toMatchObject({ market: 'coupang', kind: 'order' })
    expect(file()?.mapping).not.toBeNull()
  })

  it('마켓만 고르고 종류를 아직 고르지 않으면 열 연결은 비어 있다', async () => {
    const { pick, file } = await withUnknownFile()
    pick('coupang', null)

    expect(file()).toMatchObject({ market: 'coupang', kind: null, mapping: null })
  })

  it('같은 마켓·종류를 다시 고르면 사용자가 바꾼 열 연결이 그대로 남는다', async () => {
    const { result, id, pick, file } = await withUnknownFile()
    pick('smartstore', 'settlement')
    act(() => result.current.session.setMapping(id, 'amount', 0))
    pick('smartstore', 'settlement')

    expect((file()?.mapping as ColumnMapping<SettlementField>).amount).toBe(0)
  })

  it('마켓·종류 쌍을 바꿔 고르면 열 연결이 기본값으로 다시 만들어진다', async () => {
    const { result, id, pick, file } = await withUnknownFile()
    pick('smartstore', 'settlement')
    act(() => result.current.session.setMapping(id, 'amount', 0))
    pick('coupang', 'settlement')

    expect((file()?.mapping as ColumnMapping<SettlementField>).amount).not.toBe(0)
  })

  it('고른 쌍을 풀어 하나라도 비우면 열 연결이 비워진다', async () => {
    const { pick, file } = await withUnknownFile()
    pick('smartstore', 'settlement')
    pick('smartstore', null)

    expect(file()?.mapping).toBeNull()
  })

  it('읽기에 실패한 파일에 마켓·종류를 고르려 해도 아무것도 바뀌지 않는다', async () => {
    const { result, add } = renderSession()
    await add([makeFile('locked.xlsx', encryptedXlsx())])
    const [before] = result.current.session.files

    act(() => result.current.session.pickFormat(before?.id ?? '', 'smartstore', 'order'))

    expect(result.current.session.files[0]).toEqual(before)
  })

  it('열 연결을 바꾸면 그 필드만 바뀌고 나머지 필드는 그대로다', async () => {
    const { result, add } = renderSession()
    await add([orderFile()])
    const [file] = result.current.session.files
    const before = file?.mapping as ColumnMapping<OrderField>

    act(() => result.current.session.setMapping(file?.id ?? '', 'status', null))

    expect(result.current.session.files[0]?.mapping).toEqual({ ...before, status: null })
  })

  it('직접 고르기로 종류를 바꾸면 개수 한도를 넘는 경우 바꾸지 않고 거절을 알린다', async () => {
    const { result, add } = renderSession()
    await add([orderFile(), unknownFile()])
    const unknown = result.current.session.files[1]

    act(() => result.current.session.pickFormat(unknown?.id ?? '', 'smartstore', 'order'))

    expect(result.current.session.files[1]).toMatchObject({ market: null, kind: null })
    expect(result.current.status.rejections).toEqual([{ reason: 'order_limit', fileNames: ['unknown.csv'] }])
  })

  it('한도 안에서 직접 고르기로 종류를 정하면 거절 없이 바뀐다', async () => {
    const { result, add } = renderSession()
    await add([orderFile(), unknownFile()])
    const unknown = result.current.session.files[1]

    act(() => result.current.session.pickFormat(unknown?.id ?? '', 'smartstore', 'settlement'))

    expect(result.current.session.files[1]).toMatchObject({ market: 'smartstore', kind: 'settlement' })
    expect(result.current.status.rejections).toEqual([])
  })
})

describe('세션: 대조 시작', () => {
  beforeEach(() => {
    resetHarness()
  })

  afterEach(() => {
    vi.useRealTimers()
    readHold.until = null
  })

  // 파일을 올리고 start 를 부른다. 시계를 바꾸려는 시험은 파일을 올린 뒤 clock 을 켠다.
  async function withFiles(files: File[]) {
    const rendered = renderSession()
    await rendered.add(files)
    const startNow = (): Promise<StartBlock | null> => {
      let pending: Promise<StartBlock | null> = Promise.resolve(null)
      act(() => {
        pending = rendered.result.current.session.start()
      })
      return pending
    }
    const startAndWait = async (): Promise<StartBlock | null> => {
      let block: StartBlock | null = null
      await act(async () => {
        block = await rendered.result.current.session.start()
      })
      return block
    }
    return { ...rendered, startNow, startAndWait }
  }

  const fakeClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] })

  // 끝나지 않는 대조. 풀려면 반환한 release 를 부른다.
  function holdReconcile(progress?: { step: 'match'; done: number; total: number; percent: number }) {
    const handle: { release: (result: ReconcileResult) => void; fail: (error: Error) => void } = {
      release: () => {},
      fail: () => {},
    }
    const worker = vi.fn((_input: unknown, onProgress: (p: NonNullable<typeof progress>) => void) => {
      if (progress !== undefined) onProgress(progress)
      return new Promise<ReconcileResult>((resolve, reject) => {
        handle.release = resolve
        handle.fail = reject
      })
    })
    clientHooks.reconcileInWorker = worker as unknown as NonNullable<typeof clientHooks.reconcileInWorker>
    return { handle, worker }
  }

  it('주문 파일만 올린 채 시작하면 null 을 돌려주고 대조를 요청하지 않는다', async () => {
    const worker = vi.fn()
    clientHooks.reconcileInWorker = worker
    const { result, startAndWait } = await withFiles([orderFile()])

    expect(await startAndWait()).toBeNull()
    expect(worker).not.toHaveBeenCalled()
    expect(result.current.session.result).toBeNull()
  })

  it('마켓이 섞인 파일로 시작하면 mixed_market 막음을 돌려주고 대조를 요청하지 않는다', async () => {
    const worker = vi.fn()
    clientHooks.reconcileInWorker = worker
    const { result, startAndWait } = await withFiles([orderFile(), makeFile('coupang-settle.csv', fcpSettleCsv())])

    expect(await startAndWait()).toEqual({ reason: 'mixed_market', otherMarketFiles: ['coupang-settle.csv'] })
    expect(worker).not.toHaveBeenCalled()
    expect(result.current.session.result).toBeNull()
  })

  it('주문 파일 하나와 정산 파일 둘로 시작하면 대조 입력에 주문 파일과 정산 파일 둘이 담긴다', async () => {
    let received: { market: string; settlements: unknown[]; order: { table: { fileName: string } } } | null = null
    clientHooks.reconcileInWorker = (input) => {
      received = input as unknown as NonNullable<typeof received>
      return Promise.resolve(reconcile(fmixInput()))
    }
    const { startAndWait } = await withFiles([orderFile('order-a.xlsx'), settleFile('settle-a.csv'), settleFile('settle-b.csv')])
    await startAndWait()

    expect(received).toMatchObject({ market: 'smartstore', order: { table: { fileName: 'order-a.xlsx' } } })
    expect((received as unknown as { settlements: unknown[] }).settlements).toHaveLength(2)
  })

  it('대조가 끝나면 start 가 null 을 돌려주고 결과가 세션에 들어간다', async () => {
    const { result, startAndWait } = await withFiles([orderFile(), settleFile()])

    expect(await startAndWait()).toBeNull()
    expect(result.current.session.result).not.toBeNull()
  })

  it('거르기를 바꿔 둔 뒤 새로 대조하면 거르기가 전체로 돌아간다', async () => {
    const { result, startAndWait } = await withFiles([orderFile(), settleFile()])
    await startAndWait()
    act(() => result.current.session.setFilter('unsettled'))
    expect(result.current.session.filter).toBe('unsettled')

    await startAndWait()
    expect(result.current.session.filter).toBe('all')
  })

  it('대조가 끝나지 않은 채 999ms 가 지나도 처리 중 상태가 아니다', async () => {
    holdReconcile({ step: 'match', done: 4000, total: 10000, percent: 40 })
    const { result, startNow } = await withFiles([orderFile(), settleFile()])
    fakeClock()
    void startNow()
    act(() => {
      vi.advanceTimersByTime(999)
    })

    expect(result.current.status).toMatchObject({ busy: null, progress: null })
  })

  it('대조가 끝나지 않은 채 1000ms 가 지나면 처리 중 상태가 되고 가장 최근 진행이 담긴다', async () => {
    holdReconcile({ step: 'match', done: 4000, total: 10000, percent: 40 })
    const { result, startNow } = await withFiles([orderFile(), settleFile()])
    fakeClock()
    void startNow()
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.status).toMatchObject({
      busy: 'reconcile',
      progress: { step: 'match', done: 4000, total: 10000, percent: 40 },
    })
  })

  it('진행 알림이 아직 없을 때 1000ms 가 지나면 단계 map 의 0% 가 담긴다', async () => {
    holdReconcile()
    const { result, startNow } = await withFiles([orderFile(), settleFile()])
    fakeClock()
    void startNow()
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.status.progress).toEqual({ step: 'map', done: 0, total: 0, percent: 0 })
  })

  it('처리 중에 대조가 끝나면 처리 중 상태가 내려가고 결과가 들어간다', async () => {
    const { handle } = holdReconcile()
    const { result, startNow } = await withFiles([orderFile(), settleFile()])
    fakeClock()
    const pending = startNow()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.status.busy).toBe('reconcile')

    await act(async () => {
      handle.release(reconcile(fmixInput()))
      await pending
    })

    expect(result.current.status).toMatchObject({ busy: null, progress: null })
    expect(result.current.session.result).not.toBeNull()
  })

  it('대조가 진행 중일 때 시작을 또 부르면 같은 Promise 를 받고 대조는 한 번만 요청된다', async () => {
    const { handle, worker } = holdReconcile()
    const { startNow } = await withFiles([orderFile(), settleFile()])
    const first = startNow()
    const second = startNow()

    expect(second).toBe(first)
    expect(worker).toHaveBeenCalledTimes(1)
    await act(async () => {
      handle.release(reconcile(fmixInput()))
      await first
    })
  })

  it('대조가 실패하면 start 가 그 오류로 거절되고 결과는 비어 있다', async () => {
    const { handle } = holdReconcile()
    const { result, startNow } = await withFiles([orderFile(), settleFile()])
    fakeClock()
    const pending = startNow()
    const caught = pending.catch((error: Error) => error.message)
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    await act(async () => {
      handle.fail(new Error('열 연결이 잘못됐다'))
      await caught
    })

    expect(await caught).toBe('열 연결이 잘못됐다')
    expect(result.current.session.result).toBeNull()
    expect(result.current.status.busy).toBeNull()
  })

  it('대조가 실패한 뒤 다시 시작하면 새 대조가 요청된다', async () => {
    const { handle, worker } = holdReconcile()
    const { startNow } = await withFiles([orderFile(), settleFile()])
    const failing = startNow().catch(() => 'failed')
    await act(async () => {
      handle.fail(new Error('실패'))
      await failing
    })

    const retry = startNow()
    expect(worker).toHaveBeenCalledTimes(2)
    await act(async () => {
      handle.release(reconcile(fmixInput()))
      await retry
    })
  })

  it('파일 읽기가 끝나지 않은 채 1000ms 가 지나면 읽기 진행(읽은 파일 0/2)이 담긴다', async () => {
    let release: () => void = () => {}
    readHold.until = new Promise<void>((resolve) => {
      release = resolve
    })
    const { result } = renderSession()
    fakeClock()
    let adding: Promise<void> = Promise.resolve()
    act(() => {
      adding = result.current.session.addFiles([orderFile(), settleFile()])
    })
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.status).toMatchObject({
      busy: 'read',
      progress: { step: 'read', done: 0, total: 2, percent: 0 },
    })

    await act(async () => {
      release()
      await adding
    })
    expect(result.current.status).toMatchObject({ busy: null, progress: null })
  })

  it('초기화하면 파일·결과·거르기·거절·직접 고르기 대상이 모두 비워진다', async () => {
    const { result, add, startAndWait } = await withFiles([orderFile(), settleFile(), unknownFile()])
    await startAndWait()
    act(() => result.current.session.setFilter('duplicate'))
    await add([makeFile('report.pdf', new Uint8Array([1]))])
    expect(result.current.status.rejections).toHaveLength(1)

    act(() => result.current.session.reset())

    expect(result.current.session).toMatchObject({ files: [], result: null, filter: 'all' })
    expect(result.current.status).toMatchObject({ rejections: [], manualFormat: [] })
  })
})
