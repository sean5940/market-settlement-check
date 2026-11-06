import type { SheetTable } from './types'

export const MAX_FILE_BYTES: number = 20 * 1024 * 1024

export type ReadError = 'encrypted' | 'corrupt' | 'too_large' | 'no_data_rows'

export type ReadOutcome = { ok: true; table: SheetTable } | { ok: false; error: ReadError }

export function readTable(fileName: string, bytes: ArrayBuffer): ReadOutcome {
  return { ok: true, table: { fileName: '', headers: [], headerRowNumber: 0, rows: [] } }
}

export function decodeCsvBytes(bytes: Uint8Array): string {
  return ''
}
