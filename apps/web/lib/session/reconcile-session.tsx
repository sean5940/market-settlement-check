'use client'

import type { JSX, ReactNode } from 'react'
import type { StartBlock, UploadedFile } from '@/lib/reconcile/intake'
import type { Category, FileKind, Market, OrderField, ReconcileResult, SettlementField } from '@/lib/reconcile/types'

export function ReconcileSessionProvider(props: { children: ReactNode }): JSX.Element {
  return <>{props.children}</>
}

export function useReconcileSession(): {
  files: UploadedFile[]
  result: ReconcileResult | null
  filter: Category | 'all'
  addFiles(files: File[]): Promise<void>
  removeFile(id: string): void
  pickFormat(id: string, market: Market | null, kind: FileKind | null): void
  setMapping(id: string, field: OrderField | SettlementField, column: number | null): void
  start(): Promise<StartBlock | null>
  setFilter(f: Category | 'all'): void
  reset(): void
} {
  return {
    files: [],
    result: null,
    filter: 'matched',
    addFiles: async () => {},
    removeFile: () => {},
    pickFormat: () => {},
    setMapping: () => {},
    start: async () => null,
    setFilter: () => {},
    reset: () => {},
  }
}
