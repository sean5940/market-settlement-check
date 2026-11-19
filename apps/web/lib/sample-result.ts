// 첫 화면 결과 예시의 고정 값이다. 실제 대조 결과가 아니라 열 뜻을 보여 주는 예시다.
// 이 값은 components/sample-result.tsx 만 가져다 쓰고 lib/reconcile 과 결과 표·CSV 는 가져오지 않는다.
export type SampleCategory = 'unsettled' | 'deduction' | 'duplicate' | 'orphan'

export interface SampleRow {
  category: SampleCategory
  expected: string
  settledSum: string
  diff: string
  meaning: string
}

export const SAMPLE_ROWS: readonly SampleRow[] = [
  {
    category: 'unsettled',
    expected: '23,000',
    settledSum: '0',
    diff: '-23,000',
    meaning: '주문은 있는데 정산이 들어오지 않았습니다.',
  },
  {
    category: 'deduction',
    expected: '18,000',
    settledSum: '17,500',
    diff: '-500',
    meaning: '정산 금액이 기대 금액과 다릅니다.',
  },
  {
    category: 'duplicate',
    expected: '20,000',
    settledSum: '40,000',
    diff: '20,000',
    meaning: '같은 주문이 두 번 정산됐습니다.',
  },
  {
    category: 'orphan',
    expected: '-',
    settledSum: '12,000',
    diff: '12,000',
    meaning: '정산은 있는데 주문 파일에 그 주문이 없습니다.',
  },
]
