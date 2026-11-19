import { useId, type JSX } from 'react'
import { CATEGORY_LABELS } from '@/lib/reconcile/types'
import { SAMPLE_ROWS, type SampleCategory } from '@/lib/sample-result'

const UX_SAMPLE = 'ux.epic_20261119.01.sample'
const UX_SAMPLE_LABEL = 'ux.epic_20261119.01.sample_label'
const UX_SAMPLE_ROW: Record<SampleCategory, string> = {
  unsettled: 'ux.epic_20261119.01.sample_unsettled',
  deduction: 'ux.epic_20261119.01.sample_deduction',
  duplicate: 'ux.epic_20261119.01.sample_duplicate',
  orphan: 'ux.epic_20261119.01.sample_orphan',
}

// 올린 파일이 없을 때 결과가 어떤 열로 나오는지 보여 주는 고정 표다. 눌리지 않는다.
export function SampleResult(): JSX.Element {
  const titleId = useId()
  return (
    <section data-ux-key={UX_SAMPLE} aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 id={titleId} className="font-semibold">
          대조하면 이렇게 나옵니다
        </h2>
        <span data-ux-key={UX_SAMPLE_LABEL} className="rounded-sm border border-border px-1.5 text-sm text-muted-foreground">
          예시
        </span>
      </div>
      <table className="w-full border-t-2 border-b border-foreground text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th scope="col" className="py-2 pr-2 text-left font-normal">
              분류
            </th>
            <th scope="col" className="py-2 px-1 text-right font-normal">
              기대 금액
            </th>
            <th scope="col" className="py-2 px-1 text-right font-normal">
              정산 금액 합
            </th>
            <th scope="col" className="py-2 pl-1 text-right font-normal">
              차액
            </th>
          </tr>
        </thead>
        {SAMPLE_ROWS.map((row) => (
          <tbody key={row.category} className="border-b border-border last:border-b-0">
            <tr>
              <th
                scope="row"
                data-ux-key={UX_SAMPLE_ROW[row.category]}
                className="pt-2 pr-2 text-left font-semibold text-alert"
              >
                {CATEGORY_LABELS[row.category]}
              </th>
              <td className="pt-2 px-1 text-right tabular-nums">{row.expected}</td>
              <td className="pt-2 px-1 text-right tabular-nums">{row.settledSum}</td>
              <td className="pt-2 pl-1 text-right tabular-nums">{row.diff}</td>
            </tr>
            <tr>
              <td colSpan={4} className="pt-1 pb-2 text-muted-foreground">
                {row.meaning}
              </td>
            </tr>
          </tbody>
        ))}
      </table>
    </section>
  )
}
