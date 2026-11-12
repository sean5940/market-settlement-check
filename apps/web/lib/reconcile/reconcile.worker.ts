import { detectFormat } from './detect'
import { readTable, type ReadOutcome } from './read'
import { reconcile } from './reconcile'
import type { WorkerRequest, WorkerResponse } from './worker-protocol'

const reply = (response: WorkerResponse): void => {
  self.postMessage(response)
}

function readOutcomeOf(request: Extract<WorkerRequest, { type: 'read' }>): ReadOutcome {
  try {
    return readTable(request.fileName, request.bytes)
  } catch {
    return { ok: false, error: 'corrupt' }
  }
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data
  if (request.type === 'read') {
    const outcome = readOutcomeOf(request)
    const detected = outcome.ok ? detectFormat(outcome.table.headers) : null
    reply({ type: 'read_done', fileId: request.fileId, outcome, detected })
    return
  }

  const { requestId } = request
  try {
    const result = reconcile(request.input, (progress) => reply({ type: 'progress', requestId, progress }))
    reply({ type: 'reconcile_done', requestId, result })
  } catch (error) {
    reply({ type: 'failed', requestId, message: error instanceof Error ? error.message : String(error) })
  }
}
