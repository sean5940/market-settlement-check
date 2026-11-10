import type { ComponentProps, JSX } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: ComponentProps<'input'>): JSX.Element {
  return (
    <input
      className={cn(
        'h-11 w-full min-w-0 rounded-md border border-muted-foreground bg-background px-3 text-base text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-surface aria-invalid:border-alert',
        className,
      )}
      {...props}
    />
  )
}
