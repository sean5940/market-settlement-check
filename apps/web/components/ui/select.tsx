import type { ComponentProps, JSX } from 'react'
import { cn } from '@/lib/utils'

// 네이티브 <select>. 옵션은 children 으로 받는다.
export function Select({ className, ...props }: ComponentProps<'select'>): JSX.Element {
  return (
    <select
      className={cn(
        'h-11 w-full min-w-0 cursor-pointer rounded-md border border-muted-foreground bg-background px-3 text-base text-foreground',
        className,
      )}
      {...props}
    />
  )
}
