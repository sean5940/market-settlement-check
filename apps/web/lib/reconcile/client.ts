import type { Progress, ReconcileInput } from './reconcile'
import type { ReconcileResult } from './types'
import type { WorkerResponse } from './worker-protocol'

let worker: Worker | null = null

export function getReconcileWorker(): Worker {
  if (worker === null) {
    worker = new Worker(new URL('./reconcile.worker.ts', import.meta.url))
  }
  return worker
}

export function readFileInWorker(file: File): Promise<WorkerResponse & { type: 'read_done' }> {
  return Promise.resolve({
    type: 'read_done',
    fileId: '',
    outcome: { ok: true, table: { fileName: '', headers: [], headerRowNumber: 0, rows: [] } },
    detected: null,
  })
}

export function reconcileInWorker(input: ReconcileInput, onProgress: (p: Progress) => void): Promise<ReconcileResult> {
  return Promise.resolve({
    resultId: '',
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
}
