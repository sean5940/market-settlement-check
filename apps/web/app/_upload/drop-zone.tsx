'use client'

import { useState, type DragEvent, type JSX } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { UX } from './keys'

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
        'relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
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

  if (compact) {
    return (
      <div
        data-ux-key={UX.drop_zone}
        {...dropHandlers}
        className={cn(
          'flex flex-wrap items-center gap-3 rounded-lg border border-dashed px-4 py-3',
          dragging ? 'border-primary bg-surface' : 'border-muted-foreground',
        )}
      >
        <p className="text-muted-foreground">파일을 더 끌어다 놓거나</p>
        {picker}
      </div>
    )
  }

  return (
    <div
      data-ux-key={UX.drop_zone}
      {...dropHandlers}
      className={cn(
        'flex flex-col items-center gap-4 rounded-lg border border-dashed bg-surface px-4 py-8 text-center',
        dragging ? 'border-primary' : 'border-muted-foreground',
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 text-muted-foreground"
      >
        <path d="M12 15V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
      </svg>
      <p>파일을 여기로 끌어다 놓으세요</p>
      {picker}
      <p className="text-sm text-muted-foreground">XLSX·CSV 파일, 주문 파일 1개와 정산 파일 1~5개, 파일당 20MB까지</p>
    </div>
  )
}
