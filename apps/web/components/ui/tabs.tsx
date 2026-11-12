'use client'

import { createContext, useContext, useId, type ComponentProps, type JSX, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TabsState {
  value: string
  onValueChange(value: string): void
  baseId: string
}

const TabsContext = createContext<TabsState | null>(null)

function useTabs(): TabsState {
  const state = useContext(TabsContext)
  if (state === null) throw new Error('Tabs 부품은 <Tabs> 안에서만 쓴다')
  return state
}

export function Tabs(props: {
  value: string
  onValueChange(value: string): void
  className?: string
  children: ReactNode
}): JSX.Element {
  const baseId = useId()
  return (
    <TabsContext.Provider value={{ value: props.value, onValueChange: props.onValueChange, baseId }}>
      <div className={props.className}>{props.children}</div>
    </TabsContext.Provider>
  )
}

// 좌우 화살표로 옆 탭에 포커스를 옮기고 그 탭을 고른다.
function moveSelection(event: KeyboardEvent<HTMLDivElement>): void {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const current = tabs.findIndex((tab) => tab === document.activeElement)
  const step = event.key === 'ArrowRight' ? 1 : -1
  const next = tabs[(current + step + tabs.length) % tabs.length]
  event.preventDefault()
  next?.focus()
  next?.click()
}

export function TabsList({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return <div role="tablist" className={cn('flex border-b border-border', className)} onKeyDown={moveSelection} {...props} />
}

export function TabsTrigger({ value, className, ...props }: ComponentProps<'button'> & { value: string }): JSX.Element {
  const tabs = useTabs()
  const selected = tabs.value === value
  return (
    <button
      type="button"
      role="tab"
      id={`${tabs.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${tabs.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      onClick={() => tabs.onValueChange(value)}
      className={cn(
        '-mb-px h-11 cursor-pointer border-b-2 px-4 text-base',
        selected ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

// 고른 탭의 내용만 그린다.
export function TabsContent({ value, className, ...props }: ComponentProps<'div'> & { value: string }): JSX.Element | null {
  const tabs = useTabs()
  if (tabs.value !== value) return null
  return (
    <div
      role="tabpanel"
      id={`${tabs.baseId}-panel-${value}`}
      aria-labelledby={`${tabs.baseId}-tab-${value}`}
      tabIndex={0}
      className={className}
      {...props}
    />
  )
}
