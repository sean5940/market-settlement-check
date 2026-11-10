'use client'

import { useState, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { UploadedFile } from '@/lib/reconcile/intake'
import type { OrderField, SettlementField } from '@/lib/reconcile/types'
import { UX } from './keys'

type Field = OrderField | SettlementField

interface FieldRow {
  field: Field
  label: string
  uxKey: string
  required: boolean
}

const ORDER_ROWS: FieldRow[] = [
  { field: 'orderNo', label: '주문번호', uxKey: UX.map_order_no, required: true },
  { field: 'itemNo', label: '상품주문번호', uxKey: UX.map_order_item_no, required: true },
  { field: 'amount', label: '비교 금액', uxKey: UX.map_order_amount, required: true },
  { field: 'confirmDate', label: '구매확정일', uxKey: UX.map_order_confirm_date, required: true },
  { field: 'status', label: '주문 상태', uxKey: UX.map_order_status, required: false },
  { field: 'orderDate', label: '주문일', uxKey: UX.map_order_date, required: false },
]

const SETTLEMENT_ROWS: FieldRow[] = [
  { field: 'orderNo', label: '주문번호', uxKey: UX.map_settle_order_no, required: true },
  { field: 'itemNo', label: '상품주문번호', uxKey: UX.map_settle_item_no, required: true },
  { field: 'amount', label: '비교 금액', uxKey: UX.map_settle_amount, required: true },
  { field: 'settleDate', label: '정산일', uxKey: UX.map_settle_date, required: true },
  { field: 'orderDate', label: '주문일', uxKey: UX.map_settle_order_date, required: false },
]

const PREVIEW_ROWS = 3

type MapHandler = (id: string, field: Field, column: number | null) => void

const shown = (text: string): string => (text === '' ? '(빈 칸)' : text)

// 항목 줄 <li> 는 그 항목의 열 선택과 미리보기만 품는다(e2e mapRow 가 이 구조에 기댄다).
function FieldRows(props: { file: UploadedFile; rows: FieldRow[]; onMap: MapHandler }): JSX.Element {
  const { file, rows, onMap } = props
  const mapping = (file.mapping ?? {}) as Partial<Record<Field, number | null>>
  const headers = file.table?.headers ?? []
  const preview = file.table?.rows.slice(0, PREVIEW_ROWS) ?? []

  return (
    <ul className="flex flex-col divide-y divide-border">
      {rows.map((row) => {
        const column = mapping[row.field] ?? null
        const selectId = `${file.id}-${row.field}`
        return (
          <li key={row.field} className="flex flex-col gap-2 py-3 sm:flex-row sm:gap-4">
            <div className="flex items-center gap-2 sm:h-11 sm:w-40 sm:shrink-0">
              <label htmlFor={selectId}>{row.label}</label>
              <span className="rounded-sm bg-surface px-2 py-1 text-xs font-semibold">{row.required ? '필수' : '선택'}</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Select
                id={selectId}
                data-ux-key={row.uxKey}
                value={column === null ? '' : String(column)}
                onChange={(event) => onMap(file.id, row.field, event.target.value === '' ? null : Number(event.target.value))}
              >
                <option value="">없음</option>
                {headers.map((header, index) => (
                  <option key={index} value={String(index)}>
                    {shown(header)}
                  </option>
                ))}
              </Select>
              {column !== null && (
                <ol className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {preview.map((line) => (
                    <li key={line.rowNumber} className="break-all">
                      {shown(line.cells[column] ?? '')}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

interface ColMapProps {
  order: UploadedFile
  settlements: UploadedFile[]
  onMap: MapHandler
}

export function ColMap({ order, settlements, onMap }: ColMapProps): JSX.Element {
  const [tab, setTab] = useState('order')
  const [settlementId, setSettlementId] = useState<string | null>(null)
  // 정산 파일이 여럿이면 고른 한 파일의 항목만 보인다. 고른 파일이 빠졌으면 첫 파일로 돌아간다.
  const settlement = settlements.find((file) => file.id === settlementId) ?? settlements[0]

  return (
    <section data-ux-key={UX.col_map} className="flex flex-col gap-3">
      <h2 className="font-semibold">열 확인</h2>
      <p className="text-sm text-muted-foreground">자동으로 연결했습니다. 앞 3행 값이 맞지 않으면 열을 바꿔 주세요.</p>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="order" data-ux-key={UX.tab_order}>
            주문 파일 열
          </TabsTrigger>
          <TabsTrigger value="settlement" data-ux-key={UX.tab_settlement}>
            정산 파일 열
          </TabsTrigger>
        </TabsList>
        <TabsContent value="order">
          <FieldRows file={order} rows={ORDER_ROWS} onMap={onMap} />
        </TabsContent>
        <TabsContent value="settlement">
          {settlements.length > 1 && (
            <div className="flex flex-wrap gap-2 pt-3">
              {settlements.map((file) => (
                <Button
                  key={file.id}
                  variant="outline"
                  aria-pressed={file.id === settlement?.id}
                  className="max-w-full"
                  onClick={() => setSettlementId(file.id)}
                >
                  <span className="truncate">{file.fileName}</span>
                </Button>
              ))}
            </div>
          )}
          {settlement !== undefined && <FieldRows file={settlement} rows={SETTLEMENT_ROWS} onMap={onMap} />}
        </TabsContent>
      </Tabs>
    </section>
  )
}
