import type { FileKind, Market } from './reconcile/types'

export type RowsBucket = '0-99' | '100-499' | '500+'
export type DiffBucket = '0' | '1-4' | '5+'

export function rowsBucket(rows: number): RowsBucket {
  return '0-99'
}

export function diffBucket(diffCount: number): DiffBucket {
  return '0'
}

export type AnalyticsEvent =
  | {
      name: 'file_upload'
      params: {
        file_kind: FileKind | 'unknown'
        market: Market | 'unknown'
        parse_ok: boolean
        order_rows_bucket?: RowsBucket
        settle_rows_bucket?: RowsBucket
      }
    }
  | {
      name: 'reconcile_complete'
      params: {
        market: Market
        order_rows_bucket: RowsBucket
        settle_rows_bucket: RowsBucket
        diff_count_bucket: DiffBucket
      }
    }
  | { name: 'upsell_impression'; params: { market: Market } }
  | { name: 'pricing_view'; params: Record<string, never> }
  | { name: 'preregister_submit'; params: Record<string, never> }

export const CONSENT_STORAGE_KEY = 'msc-consent' as const

export type ConsentState = 'granted' | 'denied' | 'unset'

export function getConsent(): ConsentState {
  return 'granted'
}

export function setConsent(state: 'granted' | 'denied'): void {}

export function track(event: AnalyticsEvent): void {}
