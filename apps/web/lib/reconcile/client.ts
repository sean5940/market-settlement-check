import type { Progress, ReconcileInput } from './reconcile'
import type { ReconcileResult } from './types'
import type { WorkerResponse } from './worker-protocol'

type ReadDone = WorkerResponse & { type: 'read_done' }

// read.ts 의 MAX_FILE_BYTES 와 같은 값이다. read.ts 는 xlsx 를 끌고 와서 화면 번들이 커지므로 여기에 한 번 더 적는다.
const MAX_FILE_BYTES = 20 * 1024 * 1024

interface PendingReconcile {
  resolve: (result: ReconcileResult) => void
  reject: (error: Error) => void
  onProgress: (p: Progress) => void
}

interface PendingRead {
  resolve: (response: ReadDone) => void
  reject: (error: Error) => void
}

const pendingReads = new Map<string, PendingRead>()
const pendingReconciles = new Map<string, PendingReconcile>()
let sequence = 0
let worker: Worker | null = null

function handleMessage(event: MessageEvent<WorkerResponse>): void {
  const response = event.data
  if (response.type === 'read_done') {
    pendingReads.get(response.fileId)?.resolve(response)
    pendingReads.delete(response.fileId)
    return
  }

  const pending = pendingReconciles.get(response.requestId)
  if (pending === undefined) return
  if (response.type === 'progress') {
    pending.onProgress(response.progress)
    return
  }
  pendingReconciles.delete(response.requestId)
  if (response.type === 'reconcile_done') pending.resolve(response.result)
  else pending.reject(new Error(response.message))
}

// 워커가 멈추면 응답이 오지 않으므로 기다리던 요청을 모두 거절해 세션이 처리 중 상태에 갇히지 않게 한다.
function rejectAllPending(message: string): void {
  const reads = [...pendingReads.values()]
  const reconciles = [...pendingReconciles.values()]
  pendingReads.clear()
  pendingReconciles.clear()
  for (const pending of reads) pending.reject(new Error(message))
  for (const pending of reconciles) pending.reject(new Error(message))
}

export function getReconcileWorker(): Worker {
  if (worker === null) {
    worker = new Worker(new URL('./reconcile.worker.ts', import.meta.url))
    worker.onmessage = handleMessage
    worker.onerror = () => rejectAllPending('대조 워커가 오류로 멈췄습니다')
    worker.onmessageerror = () => rejectAllPending('대조 워커의 응답을 해석하지 못했습니다')
  }
  return worker
}

export async function readFileInWorker(file: File): Promise<ReadDone> {
  sequence += 1
  const fileId = `read-${sequence}`
  if (file.size > MAX_FILE_BYTES) {
    return { type: 'read_done', fileId, outcome: { ok: false, error: 'too_large' }, detected: null }
  }

  const bytes = await file.arrayBuffer()
  return new Promise<ReadDone>((resolve, reject) => {
    pendingReads.set(fileId, { resolve, reject })
    getReconcileWorker().postMessage({ type: 'read', fileId, fileName: file.name, bytes }, [bytes])
  })
}

export function reconcileInWorker(input: ReconcileInput, onProgress: (p: Progress) => void): Promise<ReconcileResult> {
  sequence += 1
  const requestId = `reconcile-${sequence}`
  return new Promise<ReconcileResult>((resolve, reject) => {
    pendingReconciles.set(requestId, { resolve, reject, onProgress })
    getReconcileWorker().postMessage({ type: 'reconcile', requestId, input })
  })
}
