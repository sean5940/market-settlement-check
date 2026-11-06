import type { WorkerRequest } from './worker-protocol'

self.onmessage = (event: MessageEvent<WorkerRequest>) => {}
