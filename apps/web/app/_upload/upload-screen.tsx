'use client'

import { useEffect, useRef, useState, type JSX } from 'react'
import { useRouter } from 'next/navigation'
import { startHint, type IntakeRejection, type StartBlock, type UploadedFile } from '@/lib/reconcile/intake'
import { getReconcileWorker } from '@/lib/reconcile/client'
import type { Progress } from '@/lib/reconcile/reconcile'
import type { ReconcileResult } from '@/lib/reconcile/types'
import { useReconcileSession, useReconcileStatus } from '@/lib/session/reconcile-session'
import { SampleResult } from '@/components/sample-result'
import { SiteHeader } from '@/components/site-header'
import { BlockNotice } from './block-notice'
import { ColMap } from './col-map'
import { DropZone } from './drop-zone'
import { FileList } from './file-list'
import { UX } from './keys'
import { ProgressPanel } from './progress-panel'
import { StartBar } from './start-bar'

const UX_LEAD = 'ux.epic_20261119.01.lead'

const REJECTION_TEXT: Record<IntakeRejection, string> = {
  extension: 'XLSX 나 CSV 파일만 올릴 수 있습니다. 엑셀에서 XLSX 로 저장해 다시 올려 주세요.',
  order_limit: '주문 파일은 하나만 올릴 수 있습니다. 먼저 올린 주문 파일을 빼고 다시 올려 주세요.',
  settlement_limit: '정산 파일은 5개까지 올릴 수 있습니다. 필요 없는 정산 파일을 빼고 다시 올려 주세요.',
}

export default function UploadScreen(): JSX.Element {
  const session = useReconcileSession()
  const status = useReconcileStatus()
  const router = useRouter()

  // 첫 진입에 워커 청크와 다음 화면을 미리 받는다. jsdom 에는 Worker 가 없어 워커는 건너뛴다.
  useEffect(() => {
    if (typeof Worker !== 'undefined') getReconcileWorker()
    router.prefetch('/result')
    router.prefetch('/pricing')
  }, [router])

  const empty = session.files.length === 0
  // 열 확인은 주문 파일과 정산 파일이 하나 이상씩 인식된 뒤에 나타난다.
  const recognized = session.files.filter((file) => file.readError === null && file.mapping !== null)
  const order = recognized.find((file) => file.kind === 'order')
  const settlements = recognized.filter((file) => file.kind === 'settlement')
  const addFiles = (files: File[]) => {
    void session.addFiles(files)
  }

  // 막음 안내는 막을 때의 파일 목록과 함께 들고 있다가 목록이 바뀌면 숨긴다.
  const [notice, setNotice] = useState<{ block: StartBlock; files: UploadedFile[] } | null>(null)
  const noticeRef = useRef<HTMLDivElement>(null)
  const starting = useRef(false)
  const block = notice !== null && notice.files === session.files ? notice.block : null

  useEffect(() => {
    if (notice !== null) noticeRef.current?.focus()
  }, [notice])

  // start() 는 시작하지 못할 때도 null 을 돌려주므로 null 로 성공을 판정하지 않는다.
  // 이번 시작 뒤에 세션 결과가 새로 생겼을 때만 결과 화면으로 이동한다.
  const [startedFrom, setStartedFrom] = useState<{ result: ReconcileResult | null } | null>(null)
  const arrived = startedFrom !== null && session.result !== null && session.result !== startedFrom.result

  useEffect(() => {
    if (arrived) router.replace('/result')
  }, [arrived, router])

  // start() 는 1초 타이머를 동기 구간에서 세우므로 await 없이 바로 부른다.
  const handleStart = () => {
    if (starting.current) return
    starting.current = true
    const filesAtStart = session.files
    setStartedFrom({ result: session.result })
    session
      .start()
      .then(
        (result) => {
          if (result !== null) setNotice({ block: result, files: filesAtStart })
        },
        // 대조 실패 문구가 명세에 없어 처리 중 묶음만 내리고 이 화면에 머문다(판정 요약 8번).
        () => {},
      )
      .finally(() => {
        starting.current = false
      })
  }

  const dropError =
    status.rejections.length > 0 ? (
      <div data-ux-key={UX.drop_error} role="alert" className="flex flex-col gap-1 text-sm text-alert">
        {status.rejections.map((rejection) => (
          <div key={rejection.reason}>
            <p>{REJECTION_TEXT[rejection.reason]}</p>
            {rejection.fileNames.map((name) => (
              <p key={name} className="break-all">
                받지 않은 파일: {name}
              </p>
            ))}
          </div>
        ))}
      </div>
    ) : null

  // 읽기나 대조가 1초를 넘으면 본문과 아래 바 대신 처리 중 묶음을 그린다.
  // 성공해 결과 화면으로 넘어가는 동안에는 마지막 진행을 그대로 보여 업로드 화면이 비치지 않게 한다.
  const live = status.busy !== null ? status.progress : null
  const [lastProgress, setLastProgress] = useState<Progress | null>(null)
  if (live !== lastProgress && (live !== null || !arrived)) setLastProgress(live)
  const progress = live ?? (arrived ? lastProgress : null)
  if (progress !== null) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-frame flex-col justify-center px-4 py-8">
          <ProgressPanel progress={progress} />
        </main>
      </>
    )
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-frame flex-col gap-6 px-4 pt-6 pb-8 lg:gap-8 lg:pt-8">
        {block !== null && <BlockNotice block={block} ref={noticeRef} />}
        {empty ? (
          <>
            <p data-ux-key={UX_LEAD} className="max-w-2xl text-muted-foreground">
              스마트스토어나 쿠팡의 주문 파일과 정산 파일을 올리면 주문 건별로 맞춰 정산에서 빠지거나 어긋난 건을 찾습니다.
            </p>
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-x-8">
              <div className="flex flex-col gap-3 lg:col-start-1">
                <DropZone compact={false} onFiles={addFiles} />
                {dropError}
              </div>
              <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <SampleResult />
              </div>
              <section className="flex flex-col gap-2 lg:col-start-1">
                <h2 className="font-semibold">어떤 파일을 올리나요</h2>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-muted-foreground">
                  <li>스마트스토어: 판매자센터에서 내려받은 주문 내역 파일과 정산 내역 파일</li>
                  <li>쿠팡: WING 에서 내려받은 주문 목록 파일과 정산 내역 파일</li>
                  <li>한 번에 마켓 하나, 정산일 31일 안의 파일을 맞춰 봅니다.</li>
                </ul>
              </section>
            </div>
          </>
        ) : (
          <section className="flex flex-col gap-3">
            <h2 className="font-semibold">올린 파일</h2>
            <DropZone compact onFiles={addFiles} />
            {dropError}
            <FileList
              files={session.files}
              manualFormat={status.manualFormat}
              onRemove={session.removeFile}
              onPick={session.pickFormat}
            />
          </section>
        )}
        {order !== undefined && settlements.length > 0 && (
          <ColMap order={order} settlements={settlements} onMap={session.setMapping} />
        )}
        <StartBar hint={startHint(session.files)} onStart={handleStart} />
      </main>
    </>
  )
}
