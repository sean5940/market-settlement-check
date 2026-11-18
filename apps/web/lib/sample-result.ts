// 스텁이다. 예시 값은 구현 task 가 채운다.
export type SampleCategory = 'unsettled' | 'deduction' | 'duplicate' | 'orphan'

export interface SampleRow {
  category: SampleCategory
  expected: string
  settledSum: string
  diff: string
  meaning: string
}

export const SAMPLE_ROWS: readonly SampleRow[] = []
