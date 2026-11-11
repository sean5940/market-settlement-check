'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState, type JSX, type ReactNode } from 'react'
import { track } from '@/lib/analytics'
import { fileUploadEvent } from '@/lib/analytics-events'
import { defaultOrderMapping, defaultSettlementMapping } from '@/lib/reconcile/detect'
import { readFileInWorker, reconcileInWorker } from '@/lib/reconcile/client'
import { checkKindLimit, checkStartScope, hasAcceptedExtension, startHint } from '@/lib/reconcile/intake'
import type { IntakeRejection, StartBlock, UploadedFile } from '@/lib/reconcile/intake'
import type { Progress, ReconcileInput } from '@/lib/reconcile/reconcile'
import type {
  Category,
  ColumnMapping,
  FileKind,
  Market,
  OrderField,
  ReconcileResult,
  SettlementField,
  SheetTable,
} from '@/lib/reconcile/types'

// 요청 뒤 이 시간이 지나도 안 끝났을 때만 처리 중 상태를 보인다.
const BUSY_DELAY_MS = 1000

interface Session {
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
}

export interface Rejection {
  reason: IntakeRejection
  fileNames: string[]
}

// 화면이 세션 훅 값 밖에서 읽는 보조 상태다. manualFormat 은 머리 행으로 마켓·종류를 알아보지 못한 파일 id 다.
export interface ReconcileStatus {
  rejections: Rejection[]
  progress: Progress | null
  busy: 'read' | 'reconcile' | null
  manualFormat: string[]
}

const SessionContext = createContext<Session | null>(null)
const StatusContext = createContext<ReconcileStatus | null>(null)

function groupRejections(entries: { reason: IntakeRejection; fileName: string }[]): Rejection[] {
  const groups = new Map<IntakeRejection, string[]>()
  for (const { reason, fileName } of entries) groups.set(reason, [...(groups.get(reason) ?? []), fileName])
  return [...groups].map(([reason, fileNames]) => ({ reason, fileNames }))
}

// 마켓과 종류가 정해진 파일에 기본 열 연결을 만든다. 하나라도 비었거나 표가 없으면 연결은 null 이다.
function withDefaultMapping(file: UploadedFile): UploadedFile {
  if (file.market === null || file.kind === null || file.table === null) return { ...file, mapping: null }
  const { market, table } = file
  const mapping = file.kind === 'order' ? defaultOrderMapping(market, table.headers) : defaultSettlementMapping(market, table.headers)
  return { ...file, mapping }
}

type ReadyFile = UploadedFile & {
  market: Market
  kind: FileKind
  table: SheetTable
  mapping: NonNullable<UploadedFile['mapping']>
}

// startHint 가 null 인 파일 목록에서 대조 입력을 만든다. 마켓은 주문 파일의 것이다.
function buildInput(files: UploadedFile[]): ReconcileInput {
  const ready = files.filter(
    (file): file is ReadyFile =>
      file.readError === null && file.market !== null && file.kind !== null && file.table !== null && file.mapping !== null,
  )
  const [order] = ready.filter((file) => file.kind === 'order')
  return {
    market: order.market,
    order: { table: order.table, mapping: order.mapping as ColumnMapping<OrderField> },
    settlements: ready
      .filter((file) => file.kind === 'settlement')
      .map((file) => ({ table: file.table, mapping: file.mapping as ColumnMapping<SettlementField> })),
  }
}

// 시작 때 타이머를 세우고, 시간이 지난 뒤에만 처리 중 상태를 켠다. end 는 타이머를 걷고 켜졌던 상태를 내린다.
function trackBusy(
  kind: 'read' | 'reconcile',
  initial: Progress,
  setBusy: (busy: 'read' | 'reconcile' | null) => void,
  setProgress: (progress: Progress | null) => void,
): { update(progress: Progress): void; end(): void } {
  let latest = initial
  let shown = false
  const timer = setTimeout(() => {
    shown = true
    setBusy(kind)
    setProgress(latest)
  }, BUSY_DELAY_MS)
  return {
    update: (progress) => {
      latest = progress
      if (shown) setProgress(progress)
    },
    end: () => {
      clearTimeout(timer)
      if (!shown) return
      setBusy(null)
      setProgress(null)
    },
  }
}

export function ReconcileSessionProvider(props: { children: ReactNode }): JSX.Element {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [result, setResult] = useState<ReconcileResult | null>(null)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [rejections, setRejections] = useState<Rejection[]>([])
  const [manualFormat, setManualFormat] = useState<string[]>([])
  const [progress, setProgress] = useState<Progress | null>(null)
  const [busy, setBusy] = useState<'read' | 'reconcile' | null>(null)
  const filesRef = useRef<UploadedFile[]>([])
  const manualRef = useRef<string[]>([])
  const nextId = useRef(0)
  const running = useRef<Promise<StartBlock | null> | null>(null)

  const commit = useCallback((next: UploadedFile[]) => {
    filesRef.current = next
    setFiles(next)
  }, [])

  const commitManual = useCallback((next: string[]) => {
    manualRef.current = next
    setManualFormat(next)
  }, [])

  const addFiles = useCallback(
    async (picked: File[]): Promise<void> => {
      const rejected: { reason: IntakeRejection; fileName: string }[] = []
      const accepted = picked.filter((file) => {
        if (hasAcceptedExtension(file.name)) return true
        rejected.push({ reason: 'extension', fileName: file.name })
        return false
      })
      const tracker = trackBusy('read', { step: 'read', done: 0, total: accepted.length, percent: 0 }, setBusy, setProgress)
      let done = 0
      type ReadResponse = Awaited<ReturnType<typeof readFileInWorker>>
      // 파일을 못 읽거나 워커가 멈춘 경우 그 파일만 corrupt 로 다룬다(워커 안의 읽기 예외와 같은 방침).
      const unreadable: ReadResponse = { type: 'read_done', fileId: '', outcome: { ok: false, error: 'corrupt' }, detected: null }
      let reads: { file: File; response: ReadResponse }[]
      try {
        reads = await Promise.all(
          accepted.map(async (file) => {
            const response = await readFileInWorker(file).catch(() => unreadable)
            done += 1
            tracker.update({ step: 'read', done, total: accepted.length, percent: Math.round((done / accepted.length) * 100) })
            return { file, response }
          }),
        )
      } finally {
        tracker.end()
      }

      let current = filesRef.current
      let manual = manualRef.current
      for (const { file, response } of reads) {
        const table = response.outcome.ok ? response.outcome.table : null
        const kind = response.detected?.kind ?? null
        if (kind !== null) {
          const limit = checkKindLimit(current, kind)
          if (limit !== null) {
            rejected.push({ reason: limit, fileName: file.name })
            continue
          }
        }

        nextId.current += 1
        const entry = withDefaultMapping({
          id: `file-${nextId.current}`,
          fileName: file.name,
          rowCount: table === null ? 0 : table.rows.length,
          market: response.detected?.market ?? null,
          kind,
          readError: response.outcome.ok ? null : response.outcome.error,
          table,
          mapping: null,
        })
        current = [...current, entry]
        // 목록에 들어간 파일마다 한 번 보낸다. 확장자·개수 한도로 받지 않은 파일은 여기까지 오지 않는다.
        track(fileUploadEvent(entry))
        if (response.outcome.ok && response.detected === null) manual = [...manual, entry.id]
      }

      commit(current)
      commitManual(manual)
      setRejections(groupRejections(rejected))
    },
    [commit, commitManual],
  )

  const removeFile = useCallback(
    (id: string): void => {
      commit(filesRef.current.filter((file) => file.id !== id))
      commitManual(manualRef.current.filter((manualId) => manualId !== id))
    },
    [commit, commitManual],
  )

  const pickFormat = useCallback(
    (id: string, market: Market | null, kind: FileKind | null): void => {
      const target = filesRef.current.find((file) => file.id === id)
      if (target === undefined || target.readError !== null) return

      if (kind !== null) {
        const limit = checkKindLimit(
          filesRef.current.filter((file) => file.id !== id),
          kind,
        )
        if (limit !== null) {
          setRejections([{ reason: limit, fileNames: [target.fileName] }])
          return
        }
      }

      const picked = { ...target, market, kind }
      const samePair = market !== null && kind !== null && market === target.market && kind === target.kind
      const next = samePair ? picked : withDefaultMapping(picked)
      commit(filesRef.current.map((file) => (file.id === id ? next : file)))
    },
    [commit],
  )

  const setMapping = useCallback(
    (id: string, field: OrderField | SettlementField, column: number | null): void => {
      commit(
        filesRef.current.map((file) => {
          if (file.id !== id || file.mapping === null) return file
          return { ...file, mapping: { ...file.mapping, [field]: column } as UploadedFile['mapping'] }
        }),
      )
    },
    [commit],
  )

  const start = useCallback((): Promise<StartBlock | null> => {
    if (running.current !== null) return running.current
    if (startHint(filesRef.current) !== null) return Promise.resolve(null)
    const block = checkStartScope(filesRef.current)
    if (block !== null) return Promise.resolve(block)

    // 타이머는 이 호출의 동기 구간에서 세운다. await 뒤로 미루면 1초 경계가 그만큼 밀린다.
    const tracker = trackBusy('reconcile', { step: 'map', done: 0, total: 0, percent: 0 }, setBusy, setProgress)
    const pending = reconcileInWorker(buildInput(filesRef.current), tracker.update)
      .then((next): null => {
        setResult(next)
        setFilter('all')
        return null
      })
      .finally(() => {
        tracker.end()
        running.current = null
      })
    running.current = pending
    return pending
  }, [])

  const reset = useCallback((): void => {
    commit([])
    commitManual([])
    setRejections([])
    setResult(null)
    setFilter('all')
  }, [commit, commitManual])

  const session = useMemo<Session>(
    () => ({
      files,
      result,
      filter,
      addFiles,
      removeFile,
      pickFormat,
      setMapping,
      start,
      setFilter,
      reset,
    }),
    [files, result, filter, addFiles, removeFile, pickFormat, setMapping, start, reset],
  )
  const status = useMemo<ReconcileStatus>(
    () => ({ rejections, progress, busy, manualFormat }),
    [rejections, progress, busy, manualFormat],
  )

  return (
    <SessionContext.Provider value={session}>
      <StatusContext.Provider value={status}>{props.children}</StatusContext.Provider>
    </SessionContext.Provider>
  )
}

export function useReconcileSession(): Session {
  const session = useContext(SessionContext)
  if (session === null) throw new Error('useReconcileSession 은 ReconcileSessionProvider 안에서만 쓴다')
  return session
}

export function useReconcileStatus(): ReconcileStatus {
  const status = useContext(StatusContext)
  if (status === null) throw new Error('useReconcileStatus 는 ReconcileSessionProvider 안에서만 쓴다')
  return status
}
