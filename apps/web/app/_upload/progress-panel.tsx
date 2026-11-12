'use client'

import { useId, type JSX } from 'react'
import { Progress as ProgressBar } from '@/components/ui/progress'
import type { Progress, ProgressStep } from '@/lib/reconcile/reconcile'
import { UX } from './keys'

// map 단계 이름은 명세에 없어 맞추기 단계 이름을 같이 쓴다(판정 요약 5번).
const STEP_TITLE: Record<ProgressStep, string> = {
  read: '파일 읽는 중',
  map: '주문 건별로 맞추는 중',
  match: '주문 건별로 맞추는 중',
  build: '결과 표 만드는 중',
}

const STEP_INDEX: Record<ProgressStep, number> = { read: 0, map: 1, match: 2, build: 3 }
const STEP_NAMES = ['파일 읽기', '열 연결 확인', '주문 건별로 맞추기', '결과 표 만들기']

const countFormat = new Intl.NumberFormat('ko-KR')

function stepState(index: number, current: number): string {
  if (index < current) return '끝남'
  return index === current ? '진행 중' : '기다리는 중'
}

// 읽기나 대조가 1초를 넘었을 때 본문 대신 보이는 묶음.
export function ProgressPanel(props: { progress: Progress }): JSX.Element {
  const { step, done, total, percent } = props.progress
  const titleId = useId()
  const current = STEP_INDEX[step]
  // 읽기 단계와 정산 줄 수를 아직 모르는 단계에는 줄 수를 보이지 않는다.
  const showLines = step !== 'read' && total > 0

  return (
    <section data-ux-key={UX.progress} className="flex flex-col gap-4 rounded-lg bg-surface p-6">
      <h1 id={titleId} data-ux-key={UX.progress_step} aria-live="polite" className="text-xl font-semibold">
        {STEP_TITLE[step]}
      </h1>
      <ProgressBar data-ux-key={UX.progress_bar} value={percent} aria-labelledby={titleId} />
      <p className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
        {showLines && (
          <span>
            정산 줄 {countFormat.format(done)} / {countFormat.format(total)}
          </span>
        )}
        <span>{percent}%</span>
      </p>
      <ol className="flex flex-col gap-2">
        {STEP_NAMES.map((name, index) => (
          <li key={name} className="flex justify-between gap-4">
            <span>{name}</span>
            <span className={index === current ? 'font-semibold' : 'text-muted-foreground'}>
              {stepState(index, current)}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">파일은 이 브라우저 안에서만 처리합니다.</p>
    </section>
  )
}
