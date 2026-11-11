import { diffBucket, rowsBucket, type AnalyticsEvent } from '@/lib/analytics'
import type { UploadedFile } from '@/lib/reconcile/intake'
import type { ReconcileResult } from '@/lib/reconcile/types'

type EventOf<N extends AnalyticsEvent['name']> = Extract<AnalyticsEvent, { name: N }>

// 이미 보낸 이벤트의 키. 화면이 내려갔다 다시 올라와도 남아 있어야 해서 모듈에 둔다.
// 새로고침하면 대조 결과도 함께 사라지므로 같은 범위다.
const sent = new Set<string>()

/** 같은 key 로는 send 를 한 번만 부른다. 결과 id 마다 한 번 보내는 이벤트가 쓴다. */
export function reportOnce(key: string, send: () => void): void {
  if (sent.has(key)) return
  sent.add(key)
  send()
}

type FileFacts = Pick<UploadedFile, 'kind' | 'market' | 'readError' | 'rowCount'>

/** 받은 파일 하나의 file_upload 이벤트. 파일 이름과 셀 값은 받지 않는다. */
export function fileUploadEvent(file: FileFacts): EventOf<'file_upload'> {
  const parseOk = file.readError === null
  const params: EventOf<'file_upload'>['params'] = {
    file_kind: file.kind ?? 'unknown',
    market: file.market ?? 'unknown',
    parse_ok: parseOk,
  }
  // 행 수 구간은 읽기에 성공했고 종류를 알아본 파일에만 싣는다.
  if (parseOk && file.kind === 'order') params.order_rows_bucket = rowsBucket(file.rowCount)
  if (parseOk && file.kind === 'settlement') params.settle_rows_bucket = rowsBucket(file.rowCount)
  return { name: 'file_upload', params }
}

const rowsOf = (files: FileFacts[], kind: 'order' | 'settlement'): number =>
  files
    .filter((file) => file.kind === kind && file.readError === null)
    .reduce((sum, file) => sum + file.rowCount, 0)

/** 대조 결과 하나의 reconcile_complete 이벤트. 행 수는 올린 파일의 데이터 행 수를 종류별로 더한 값이다. */
export function reconcileCompleteEvent(result: ReconcileResult, files: FileFacts[]): EventOf<'reconcile_complete'> {
  return {
    name: 'reconcile_complete',
    params: {
      market: result.market,
      order_rows_bucket: rowsBucket(rowsOf(files, 'order')),
      settle_rows_bucket: rowsBucket(rowsOf(files, 'settlement')),
      diff_count_bucket: diffBucket(result.summary.diffCount),
    },
  }
}
