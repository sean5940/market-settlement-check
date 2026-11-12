// @vitest-environment node
// 워커 본체. self 를 직접 만든 대역으로 바꾸고 onmessage 에 요청을 넣어 보낸 응답을 모은다.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fmixInput, toArrayBuffer } from '../../../test/acceptance/helpers'
import { fmixSettleCsv } from '../../../test/acceptance/fixtures/build-fixtures'
import type { ReconcileInput } from '../reconcile'
import type { WorkerRequest, WorkerResponse } from '../worker-protocol'

const sent: WorkerResponse[] = []
const fakeSelf: { postMessage: (response: WorkerResponse) => void; onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null } = {
  postMessage: (response) => {
    sent.push(response)
  },
  onmessage: null,
}

function send(request: WorkerRequest): void {
  if (fakeSelf.onmessage === null) throw new Error('워커가 onmessage 를 등록하지 않았다')
  fakeSelf.onmessage({ data: request } as MessageEvent<WorkerRequest>)
}

describe('워커 본체', () => {
  beforeEach(async () => {
    sent.length = 0
    fakeSelf.onmessage = null
    vi.resetModules()
    vi.stubGlobal('self', fakeSelf)
    await import('../reconcile.worker')
  })

  it('정산 CSV 읽기 요청에는 읽은 표와 인식한 마켓·종류를 담아 read_done 으로 답한다', () => {
    send({ type: 'read', fileId: 'f1', fileName: 'fmix-settle.csv', bytes: toArrayBuffer(fmixSettleCsv()) })

    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({
      type: 'read_done',
      fileId: 'f1',
      outcome: { ok: true },
      detected: { market: 'smartstore', kind: 'settlement' },
    })
  })

  it('머리 행이 없는 파일 읽기 요청에는 오류 결과와 detected null 로 답한다', () => {
    send({ type: 'read', fileId: 'f2', fileName: 'blank.csv', bytes: new ArrayBuffer(0) })

    expect(sent).toEqual([{ type: 'read_done', fileId: 'f2', outcome: { ok: false, error: 'no_data_rows' }, detected: null }])
  })

  it('읽는 중 예외가 나면 corrupt 오류 결과로 답한다', () => {
    send({ type: 'read', fileId: 'f3', fileName: 'x.csv', bytes: null as unknown as ArrayBuffer })

    expect(sent).toEqual([{ type: 'read_done', fileId: 'f3', outcome: { ok: false, error: 'corrupt' }, detected: null }])
  })

  it('대조 요청에는 진행 알림을 같은 requestId 로 보낸 뒤 마지막에 reconcile_done 으로 답한다', () => {
    send({ type: 'reconcile', requestId: 'r1', input: fmixInput() })

    const last = sent[sent.length - 1]
    expect(last).toMatchObject({ type: 'reconcile_done', requestId: 'r1' })
    const progresses = sent.filter((response) => response.type === 'progress')
    expect(progresses.length).toBeGreaterThan(0)
    expect(progresses.every((response) => response.requestId === 'r1')).toBe(true)
    expect(sent.slice(0, -1)).toEqual(progresses)
  })

  it('대조 중 예외가 나면 failed 로 그 메시지를 알린다', () => {
    const broken = { market: 'smartstore' } as unknown as ReconcileInput
    send({ type: 'reconcile', requestId: 'r2', input: broken })

    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({ type: 'failed', requestId: 'r2' })
    expect(sent[0]?.type === 'failed' && sent[0].message !== '').toBe(true)
  })
})
