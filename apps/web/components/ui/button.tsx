import type { ComponentProps, JSX } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'default' | 'outline' | 'ghost'

const VARIANT_CLASSES: Record<Variant, string> = {
  default: 'bg-primary px-4 text-primary-foreground disabled:bg-surface disabled:text-muted-foreground',
  outline:
    'border border-muted-foreground bg-background px-4 text-foreground aria-pressed:border-primary aria-pressed:font-semibold aria-pressed:ring-1 aria-pressed:ring-primary',
  ghost: 'text-foreground hover:bg-surface',
}

// 컨트롤 높이 44px(DESIGN.md 4절). label 처럼 버튼이 아닌 요소에 같은 모양을 줄 때도 쓴다.
export function buttonVariants(variant: Variant = 'default', className?: string): string {
  return cn(
    'inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-base font-semibold disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    className,
  )
}

export function Button({
  variant = 'default',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }): JSX.Element {
  return <button type={type} className={buttonVariants(variant, className)} {...props} />
}
