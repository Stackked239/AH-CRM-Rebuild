import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm hover:bg-[var(--color-primary)]/90 hover:shadow-md',
        accent:
          'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-sm hover:bg-[var(--color-accent-light)] hover:shadow-md',
        destructive:
          'bg-[var(--color-error)] text-[var(--color-error-foreground)] shadow-sm hover:bg-[var(--color-error)]/90 hover:shadow-md',
        success:
          'bg-[var(--color-success)] text-[var(--color-success-foreground)] shadow-sm hover:bg-[var(--color-success)]/90 hover:shadow-md',
        outline:
          'border border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-muted)] hover:text-[var(--color-card-foreground)]',
        secondary:
          'bg-[var(--color-muted)] text-[var(--color-card-foreground)] hover:bg-[var(--color-border)]',
        ghost:
          'hover:bg-[var(--color-muted)] hover:text-[var(--color-card-foreground)]',
        link:
          'text-[var(--color-accent)] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-9 rounded-md px-3.5 text-xs',
        lg: 'h-12 rounded-lg px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
