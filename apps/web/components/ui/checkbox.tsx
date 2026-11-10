import type { ComponentProps, JSX } from 'react'
import { cn } from '@/lib/utils'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'onChange'> & {
  onCheckedChange?: (checked: boolean) => void
}

// 네이티브 체크박스. 웹 포인터 대상 24px 를 맞춘다.
export function Checkbox({ className, onCheckedChange, ...props }: CheckboxProps): JSX.Element {
  return (
    <input
      type="checkbox"
      className={cn('size-6 shrink-0 accent-primary disabled:cursor-not-allowed', className)}
      onChange={(event) => onCheckedChange?.(event.target.checked)}
      {...props}
    />
  )
}
