import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-[var(--color-primary)] text-[var(--color-primary-foreground)]',
        secondary:
          'border-transparent bg-[var(--color-muted)] text-[var(--color-card-foreground)]',
        accent:
          'border-transparent bg-[var(--color-accent-bg)] text-[var(--color-accent)]',
        destructive:
          'border-transparent bg-[var(--color-error-light)] text-[var(--color-error)]',
        outline:
          'border-[var(--color-border)] text-[var(--color-card-foreground)]',
        success:
          'border-transparent bg-[var(--color-success-light)] text-[var(--color-success)]',
        warning:
          'border-transparent bg-[var(--color-warning-light)] text-[var(--color-warning)]',
        info:
          'border-transparent bg-[var(--color-info-light)] text-[var(--color-info)]',
        error:
          'border-transparent bg-[var(--color-error-light)] text-[var(--color-error)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
