'use client'

import type { JSX, Ref } from 'react'
import type { StartBlock } from '@/lib/reconcile/intake'
import { UX } from './keys'

const BLOCK_TEXT: Record<StartBlock['reason'], string> = {
  mixed_market: '한 번에 마켓 하나만 대조합니다. 다른 마켓 파일을 빼고 다시 눌러 주세요.',
  window_too_long: '정산일이 31일을 넘습니다. 정산 기간을 31일 안으로 줄여 다시 내려받아 주세요.',
  // 명세에 문구가 없어 필수 항목 빔 문구를 다시 쓴다(판정 요약 6번).
  no_settle_date: '필수 항목을 연결해 주세요: 정산일',
}

// 대조 시작을 막은 안내. 화면이 막을 때 포커스를 이 묶음으로 옮긴다.
export function BlockNotice(props: { block: StartBlock; ref: Ref<HTMLDivElement> }): JSX.Element {
  const { block, ref } = props
  return (
    <div
      ref={ref}
      data-ux-key={UX.block_notice}
      role="alert"
      tabIndex={-1}
      className="flex flex-col gap-2 rounded-lg border border-alert p-4"
    >
      <h2 className="font-semibold text-alert">대조를 시작하지 못했습니다</h2>
      <div data-ux-key={UX.block_reason} className="flex flex-col gap-1">
        <p>{BLOCK_TEXT[block.reason]}</p>
        {block.reason === 'mixed_market' && (
          <ul className="flex flex-col gap-1 text-sm">
            {block.otherMarketFiles.map((name) => (
              <li key={name} className="break-all">
                다른 마켓 파일: {name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
