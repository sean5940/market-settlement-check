'use client'

import type { JSX } from 'react'
import { Button } from '@/components/ui/button'
import type { UploadedFile } from '@/lib/reconcile/intake'
import type { ReadError } from '@/lib/reconcile/read'
import type { FileKind, Market } from '@/lib/reconcile/types'
import { UX } from './keys'

const MARKET_LABELS: Record<Market, string> = { smartstore: '스마트스토어', coupang: '쿠팡' }
const KIND_LABELS: Record<FileKind, string> = { order: '주문', settlement: '정산' }

const READ_ERROR_TEXT: Record<ReadError, string> = {
  encrypted: '암호가 걸린 파일이라 읽지 못했습니다. 암호를 풀고 다시 저장해 올려 주세요.',
  corrupt: '파일을 읽지 못했습니다. 판매자센터나 WING 에서 다시 내려받아 올려 주세요.',
  too_large: '20MB 를 넘는 파일은 올릴 수 없습니다. 기간을 나눠 내려받아 올려 주세요.',
  no_data_rows: '데이터 행이 없습니다. 기간을 다시 골라 내려받아 주세요.',
}

const countFormat = new Intl.NumberFormat('ko-KR')

interface FileListProps {
  files: UploadedFile[]
  // 머리 행으로 형식을 알아보지 못해 직접 고르기 버튼을 보일 파일 id
  manualFormat: string[]
  onRemove(id: string): void
  onPick(id: string, market: Market | null, kind: FileKind | null): void
}

function Tag(props: { children: string }): JSX.Element {
  return <span className="rounded-sm bg-surface px-2 py-1 text-xs font-semibold">{props.children}</span>
}

// 파일 줄 <li> 는 이름·빼기 버튼·이름표·오류·직접 고르기를 바로 아래 자식으로 둔다(e2e rowOf 가 이 구조에 기댄다).
export function FileList({ files, manualFormat, onRemove, onPick }: FileListProps): JSX.Element {
  return (
    <ul data-ux-key={UX.file_list} className="flex flex-col divide-y divide-border border-y border-border">
      {files.map((file) => (
        <li key={file.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
          <span className="min-w-0 flex-1 font-semibold break-all">{file.fileName}</span>
          <Button
            variant="ghost"
            data-ux-key={UX.file_remove}
            aria-label="파일 빼기"
            className="size-11"
            onClick={() => onRemove(file.id)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </Button>
          {file.readError !== null ? (
            <p data-ux-key={UX.file_error} className="basis-full text-sm text-alert">
              {READ_ERROR_TEXT[file.readError]}
            </p>
          ) : file.market !== null && file.kind !== null ? (
            <div className="flex basis-full flex-wrap items-center gap-2">
              <Tag>{MARKET_LABELS[file.market]}</Tag>
              <Tag>{KIND_LABELS[file.kind]}</Tag>
              <span className="text-sm text-muted-foreground">{countFormat.format(file.rowCount)}행</span>
            </div>
          ) : (
            <p data-ux-key={UX.format_unknown} className="basis-full text-sm">
              형식을 알아보지 못했습니다. 마켓과 종류를 골라 주세요.
            </p>
          )}
          {manualFormat.includes(file.id) && (
            <div className="flex basis-full flex-wrap gap-x-4 gap-y-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  data-ux-key={UX.pick_smartstore}
                  aria-pressed={file.market === 'smartstore'}
                  onClick={() => onPick(file.id, 'smartstore', file.kind)}
                >
                  스마트스토어
                </Button>
                <Button
                  variant="outline"
                  data-ux-key={UX.pick_coupang}
                  aria-pressed={file.market === 'coupang'}
                  onClick={() => onPick(file.id, 'coupang', file.kind)}
                >
                  쿠팡
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  data-ux-key={UX.pick_order}
                  aria-pressed={file.kind === 'order'}
                  onClick={() => onPick(file.id, file.market, 'order')}
                >
                  주문 파일
                </Button>
                <Button
                  variant="outline"
                  data-ux-key={UX.pick_settlement}
                  aria-pressed={file.kind === 'settlement'}
                  onClick={() => onPick(file.id, file.market, 'settlement')}
                >
                  정산 파일
                </Button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
