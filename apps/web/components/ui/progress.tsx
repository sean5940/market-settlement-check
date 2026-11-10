import type { ComponentProps, JSX } from 'react'
import { cn } from '@/lib/utils'

// value 는 0~100 정수다. aria-valuenow 로 그대로 낸다.
export function Progress({
  value,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & { value: number }): JSX.Element {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-sm bg-background', className)}
      {...props}
    >
      <div className="h-full bg-primary transition-all motion-reduce:transition-none" style={{ width: `${value}%` }} />
    </div>
  )
}
