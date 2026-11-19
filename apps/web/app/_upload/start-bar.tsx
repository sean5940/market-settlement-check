'use client'

import type { JSX } from 'react'
import { ActionBar } from '@/components/action-bar'
import { Button } from '@/components/ui/button'
import type { StartHint } from '@/lib/reconcile/intake'
import { UX } from './keys'

function hintText(hint: StartHint): string {
  if (hint.reason === 'no_files') return '주문 파일과 정산 파일을 올리면 대조를 시작할 수 있습니다.'
  if (hint.reason === 'missing_fields') return `필수 항목을 연결해 주세요: ${hint.fields.join(', ')}`
  return hint.missing === 'order'
    ? '주문 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'
    : '정산 파일을 올려 주세요. 주문 파일과 정산 파일이 모두 있어야 대조를 시작합니다.'
}

// 화면 아래에 붙은 바. 시작할 수 없는 동안에는 안내를 보이고 「대조 시작」 을 비활성으로 둔다.
export function StartBar(props: { hint: StartHint | null; onStart(): void }): JSX.Element {
  const { hint, onStart } = props

  return (
    // 동의를 고르기 전에는 ActionBar 가 고정을 풀어 동의 띠와 쌓이지 않는다.
    <ActionBar>
      <div className="mx-auto flex w-full max-w-content flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          {hint !== null && (
            <p data-ux-key={UX.start_hint} className="text-sm">
              {hintText(hint)}
            </p>
          )}
          <p className="text-sm text-muted-foreground">파일은 이 브라우저 밖으로 나가지 않습니다.</p>
        </div>
        <Button data-ux-key={UX.start_button} disabled={hint !== null} onClick={onStart} className="w-full sm:w-auto">
          대조 시작
        </Button>
      </div>
    </ActionBar>
  )
}
