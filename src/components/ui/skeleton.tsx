import { cn } from '@/lib/utils'

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-lg bg-[var(--color-muted)] skeleton-shimmer',
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
