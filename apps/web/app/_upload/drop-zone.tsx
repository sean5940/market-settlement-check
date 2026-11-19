'use client'

import { useState, type DragEvent, type JSX } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { UX } from './keys'

const UX_DROP_HINT = 'ux.epic_20261119.01.drop_hint'

interface DropZoneProps {
  // 파일이 이미 있으면 한 줄짜리 작은 영역으로 그린다.
  compact: boolean
  onFiles(files: File[]): void
}

export function DropZone({ compact, onFiles }: DropZoneProps): JSX.Element {
  const [dragging, setDragging] = useState(false)

  const dropHandlers = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault()
      setDragging(true)
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      setDragging(false)
      onFiles(Array.from(event.dataTransfer.files))
    },
  }

  // 화면에 파일 입력란은 이것 하나다. 고른 뒤 값을 비워 같은 파일을 다시 고를 수 있게 한다.
  const picker = (
    <label
      data-ux-key={UX.file_pick}
      className={buttonVariants(
        compact ? 'outline' : 'default',
        cn(
          !compact && 'w-full lg:w-auto',
          'relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        ),
      )}
    >
      파일 선택
      <input
        type="file"
        multiple
        accept=".xlsx,.csv"
        className="sr-only"
        onChange={(event) => {
          const picked = Array.from(event.target.files ?? [])
          event.target.value = ''
          onFiles(picked)
        }}
      />
    </label>
  )

  // 점선 테두리는 lg(1024px) 부터만 그린다. 끌어다 놓기 동작은 모든 폭에서 남는다.
  if (compact) {
    return (
      <div
        data-ux-key={UX.drop_zone}
        {...dropHandlers}
        className={cn(
          'flex flex-wrap items-center gap-3 lg:rounded-lg lg:border lg:border-dashed lg:px-4 lg:py-3',
          dragging ? 'lg:border-primary lg:bg-surface' : 'lg:border-muted-foreground',
        )}
      >
        <p className="hidden text-muted-foreground lg:block">파일을 더 끌어다 놓거나</p>
        {picker}
      </div>
    )
  }

  return (
    <div
      data-ux-key={UX.drop_zone}
      {...dropHandlers}
      className={cn(
        'flex flex-col gap-4 rounded-lg bg-surface px-4 py-4 lg:items-center lg:border lg:border-dashed lg:py-10 lg:text-center',
        dragging ? 'lg:border-primary' : 'lg:border-muted-foreground',
      )}
    >
      <h2 className="font-semibold">주문 파일과 정산 파일을 올려 주세요</h2>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden size-5 text-muted-foreground lg:block"
      >
        <path d="M12 15V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
      </svg>
      <p data-ux-key={UX_DROP_HINT} className="hidden lg:block">
        파일을 여기로 끌어다 놓으세요
      </p>
      {picker}
      <p className="text-sm text-muted-foreground">XLSX·CSV 파일, 주문 파일 1개와 정산 파일 1~5개, 파일당 20MB까지</p>
      <p className="flex items-start gap-2 text-left text-sm text-muted-foreground">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 shrink-0"
        >
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        <span>파일은 이 브라우저 밖으로 나가지 않습니다. 서버에 올리지 않고 이 화면 안에서만 읽습니다.</span>
      </p>
    </div>
  )
}
