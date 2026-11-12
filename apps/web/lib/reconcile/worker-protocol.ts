import type { ReadOutcome } from './read'
import type { Progress, ReconcileInput } from './reconcile'
import type { FileKind, Market, ReconcileResult } from './types'

export type WorkerRequest =
  | { type: 'read'; fileId: string; fileName: string; bytes: ArrayBuffer }
  | { type: 'reconcile'; requestId: string; input: ReconcileInput }

export type WorkerResponse =
  | { type: 'read_done'; fileId: string; outcome: ReadOutcome; detected: { market: Market; kind: FileKind } | null }
  | { type: 'progress'; requestId: string; progress: Progress }
  | { type: 'reconcile_done'; requestId: string; result: ReconcileResult }
  | { type: 'failed'; requestId: string; message: string }
