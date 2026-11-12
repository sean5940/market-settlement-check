// 이벤트 조립(file_upload·reconcile_complete)과 같은 키로 한 번만 보내기.
import { describe, expect, it, vi } from 'vitest'
import { fileUploadEvent, reconcileCompleteEvent, reportOnce } from '@/lib/analytics-events'
import { reconcile } from '@/lib/reconcile/reconcile'
import { fmixInput, fnodiffInput } from '@/test/acceptance/helpers'

const file = (
  kind: 'order' | 'settlement' | null,
  rowCount: number,
  readError: 'corrupt' | null = null,
): Parameters<typeof fileUploadEvent>[0] => ({ kind, market: kind === null ? null : 'smartstore', readError, rowCount })

describe('file_upload 이벤트 조립', () => {
  it('읽은 주문 파일은 주문 행 수 구간만 싣는다', () => {
    expect(fileUploadEvent(file('order', 100)).params).toEqual({
      file_kind: 'order',
      market: 'smartstore',
      parse_ok: true,
      order_rows_bucket: '100-499',
    })
  })

  it('읽은 정산 파일은 정산 행 수 구간만 싣는다', () => {
    const params = fileUploadEvent(file('settlement', 500)).params

    expect(params).toEqual({ file_kind: 'settlement', market: 'smartstore', parse_ok: true, settle_rows_bucket: '500+' })
    expect(params).not.toHaveProperty('order_rows_bucket')
  })

  it('읽지 못한 파일은 행 수 구간 키가 아예 없다', () => {
    const params = fileUploadEvent(file('order', 0, 'corrupt')).params

    expect(params.parse_ok).toBe(false)
    expect(Object.keys(params).sort()).toEqual(['file_kind', 'market', 'parse_ok'])
  })

  it('종류와 마켓을 알아보지 못한 파일은 unknown 으로 싣고 행 수 구간이 없다', () => {
    const params = fileUploadEvent(file(null, 30)).params

    expect(params).toEqual({ file_kind: 'unknown', market: 'unknown', parse_ok: true })
    expect(Object.keys(params)).toHaveLength(3)
  })
})

describe('reconcile_complete 이벤트 조립', () => {
  it('행 수는 읽은 파일의 종류별 합으로 구간을 고르고 읽지 못한 파일은 세지 않는다', () => {
    const result = reconcile(fmixInput())
    const files = [file('order', 99), file('settlement', 60), file('settlement', 40), file('settlement', 900, 'corrupt')]

    expect(reconcileCompleteEvent(result, files)).toEqual({
      name: 'reconcile_complete',
      params: {
        market: 'smartstore',
        order_rows_bucket: '0-99',
        settle_rows_bucket: '100-499',
        diff_count_bucket: '1-4',
      },
    })
  })

  it('차이가 없는 결과는 차이 건수 구간이 0 이다', () => {
    const event = reconcileCompleteEvent(reconcile(fnodiffInput()), [])

    expect(event.params.diff_count_bucket).toBe('0')
    expect(event.params.order_rows_bucket).toBe('0-99')
  })
})

describe('reportOnce', () => {
  it('같은 키로는 처음 한 번만 보내고 다른 키는 따로 보낸다', () => {
    const send = vi.fn()

    reportOnce('test:a', send)
    reportOnce('test:a', send)
    expect(send).toHaveBeenCalledTimes(1)

    reportOnce('test:b', send)
    expect(send).toHaveBeenCalledTimes(2)
  })
})
