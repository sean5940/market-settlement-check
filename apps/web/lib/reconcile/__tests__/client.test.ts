// @vitest-environment node
// 화면 스레드 쪽 워커 창구(client.ts). Worker 는 요청을 기록하고 응답을 손으로 넣는 대역으로 바꾼다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Progress, ReconcileInput } from '../reconcile'
import type { ReconcileResult } from '../types'
import type { WorkerRequest, WorkerResponse } from '../worker-protocol'

const MAX_BYTES = 20 * 1024 * 1024

class FakeWorker {
  static instances: FakeWorker[] = []
  posted: WorkerRequest[] = []
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null
  onerror: ((event: ErrorEvent) => void) | null = null
  onmessageerror: ((event: MessageEvent) => void) | null = null

  constructor(readonly url: URL) {
    FakeWorker.instances.push(this)
  }

  postMessage(request: WorkerRequest): void {
    this.posted.push(request)
  }

  emit(response: WorkerResponse): void {
    this.onmessage?.({ data: response } as MessageEvent<WorkerResponse>)
  }

  crash(): void {
    this.onerror?.({ message: '워커가 멈췄다' } as ErrorEvent)
  }

  garble(): void {
    this.onmessageerror?.({} as MessageEvent)
  }
}

type ReadRequest = Extract<WorkerRequest, { type: 'read' }>
type ReconcileRequest = Extract<WorkerRequest, { type: 'reconcile' }>

const readRequests = (worker: FakeWorker): ReadRequest[] =>
  worker.posted.filter((request): request is ReadRequest => request.type === 'read')

const reconcileRequests = (worker: FakeWorker): ReconcileRequest[] =>
  worker.posted.filter((request): request is ReconcileRequest => request.type === 'reconcile')

const fileOf = (name: string, size: number): File => new File([new Uint8Array(size)], name)

const emptyInput = (): ReconcileInput => ({
  market: 'smartstore',
  order: {
    table: { fileName: 'o.xlsx', headers: [], headerRowNumber: 1, rows: [] },
    mapping: { orderNo: null, itemNo: null, amount: null, confirmDate: null, status: null, orderDate: null },
  },
  settlements: [],
})

const emptyResult = (resultId: string): ReconcileResult => ({
  resultId,
  market: 'smartstore',
  windowStart: '',
  windowEnd: '',
  rows: [],
  summary: {
    counts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
    amounts: { matched: 0, pending: 0, out_of_window: 0, unsettled: 0, deduction: 0, duplicate: 0, orphan: 0 },
    diffCount: 0,
    total: 0,
  },
})

const loadClient = () => import('../client')

describe('워커 창구', () => {
  beforeEach(() => {
    vi.resetModules()
    FakeWorker.instances = []
    vi.stubGlobal('Worker', FakeWorker)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('크기가 정확히 20MB 인 파일을 읽으면 워커에 읽기 요청이 간다', async () => {
    const { readFileInWorker } = await loadClient()
    const pending = readFileInWorker(fileOf('exact.csv', MAX_BYTES))

    await vi.waitFor(() => expect(FakeWorker.instances[0]?.posted).toHaveLength(1))
    const worker = FakeWorker.instances[0] as FakeWorker
    const [request] = readRequests(worker)
    expect(request).toMatchObject({ type: 'read', fileName: 'exact.csv' })
    expect(request?.bytes.byteLength).toBe(MAX_BYTES)

    worker.emit({ type: 'read_done', fileId: request?.fileId ?? '', outcome: { ok: false, error: 'corrupt' }, detected: null })
    await expect(pending).resolves.toMatchObject({ outcome: { ok: false, error: 'corrupt' } })
  })

  it('20MB 보다 1바이트 큰 파일을 읽으면 워커를 만들지 않고 too_large 를 바로 돌려받는다', async () => {
    const { readFileInWorker } = await loadClient()
    const response = await readFileInWorker(fileOf('big.csv', MAX_BYTES + 1))

    expect(response).toMatchObject({ type: 'read_done', outcome: { ok: false, error: 'too_large' }, detected: null })
    expect(FakeWorker.instances).toHaveLength(0)
  })

  it('파일 둘을 읽는 중 응답이 거꾸로 와도 파일마다 자기 응답을 받는다', async () => {
    const { readFileInWorker } = await loadClient()
    const first = readFileInWorker(fileOf('first.csv', 4))
    const second = readFileInWorker(fileOf('second.csv', 4))

    await vi.waitFor(() => expect(FakeWorker.instances[0]?.posted).toHaveLength(2))
    const worker = FakeWorker.instances[0] as FakeWorker
    const byName = (name: string): ReadRequest => {
      const found = readRequests(worker).find((request) => request.fileName === name)
      if (found === undefined) throw new Error(`${name} 읽기 요청이 없다`)
      return found
    }
    worker.emit({ type: 'read_done', fileId: byName('second.csv').fileId, outcome: { ok: false, error: 'encrypted' }, detected: null })
    worker.emit({ type: 'read_done', fileId: byName('first.csv').fileId, outcome: { ok: false, error: 'no_data_rows' }, detected: null })

    await expect(first).resolves.toMatchObject({ outcome: { ok: false, error: 'no_data_rows' } })
    await expect(second).resolves.toMatchObject({ outcome: { ok: false, error: 'encrypted' } })
  })

  it('대조 요청 둘이 진행 중일 때 진행 알림은 그 요청의 콜백으로만 간다', async () => {
    const { reconcileInWorker } = await loadClient()
    const firstProgress: Progress[] = []
    const secondProgress: Progress[] = []
    void reconcileInWorker(emptyInput(), (p) => firstProgress.push(p))
    void reconcileInWorker(emptyInput(), (p) => secondProgress.push(p))

    const worker = FakeWorker.instances[0] as FakeWorker
    const [, secondRequest] = reconcileRequests(worker)
    worker.emit({
      type: 'progress',
      requestId: secondRequest?.requestId ?? '',
      progress: { step: 'match', done: 5, total: 10, percent: 50 },
    })

    expect(secondProgress).toEqual([{ step: 'match', done: 5, total: 10, percent: 50 }])
    expect(firstProgress).toEqual([])
  })

  it('대조 요청 둘의 완료 응답이 거꾸로 와도 요청마다 자기 결과를 받는다', async () => {
    const { reconcileInWorker } = await loadClient()
    const first = reconcileInWorker(emptyInput(), () => {})
    const second = reconcileInWorker(emptyInput(), () => {})

    const worker = FakeWorker.instances[0] as FakeWorker
    const [firstRequest, secondRequest] = reconcileRequests(worker)
    worker.emit({ type: 'reconcile_done', requestId: secondRequest?.requestId ?? '', result: emptyResult('second') })
    worker.emit({ type: 'reconcile_done', requestId: firstRequest?.requestId ?? '', result: emptyResult('first') })

    await expect(first).resolves.toMatchObject({ resultId: 'first' })
    await expect(second).resolves.toMatchObject({ resultId: 'second' })
  })

  it('워커가 failed 로 답하면 대조 요청이 그 메시지로 거절된다', async () => {
    const { reconcileInWorker } = await loadClient()
    const pending = reconcileInWorker(emptyInput(), () => {})

    const worker = FakeWorker.instances[0] as FakeWorker
    const [request] = reconcileRequests(worker)
    worker.emit({ type: 'failed', requestId: request?.requestId ?? '', message: '열 연결이 잘못됐다' })

    await expect(pending).rejects.toThrow('열 연결이 잘못됐다')
  })

  it('워커가 오류로 멈추면 응답을 기다리던 읽기 요청과 대조 요청이 모두 거절된다', async () => {
    const { readFileInWorker, reconcileInWorker } = await loadClient()
    const read = readFileInWorker(fileOf('pending.csv', 4))
    await vi.waitFor(() => expect(FakeWorker.instances[0]?.posted).toHaveLength(1))
    const reconcilePending = reconcileInWorker(emptyInput(), () => {})
    const settled = Promise.allSettled([read, reconcilePending])

    ;(FakeWorker.instances[0] as FakeWorker).crash()

    const [readOutcome, reconcileOutcome] = await settled
    expect(readOutcome?.status).toBe('rejected')
    expect(reconcileOutcome?.status).toBe('rejected')
  })

  it('워커가 메시지를 해석하지 못하면 응답을 기다리던 대조 요청이 거절된다', async () => {
    const { reconcileInWorker } = await loadClient()
    const pending = reconcileInWorker(emptyInput(), () => {})

    ;(FakeWorker.instances[0] as FakeWorker).garble()

    await expect(pending).rejects.toThrow()
  })
})
