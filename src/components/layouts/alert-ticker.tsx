'use client'

import { useState, useEffect, useMemo } from 'react'
import { AlertTriangle, Bell, CheckCircle, Info, X, Clock, Target, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

// Alert types with icons and styling
type AlertType = 'warning' | 'success' | 'info' | 'urgent' | 'reminder'

interface Alert {
  id: string
  type: AlertType
  message: string
  timestamp?: string
  link?: string
}

// Mock alerts - in production, these would come from your data layer
const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'warning',
    message: 'Johnson Residence proposal pending for 7 days - Follow up required',
    timestamp: '2h ago',
  },
  {
    id: '2',
    type: 'success',
    message: 'Smith Estate approved Heritage tier proposal - $125,000',
    timestamp: '5h ago',
  },
  {
    id: '3',
    type: 'urgent',
    message: 'Commercial project stalled in ROM stage for 90+ days',
    timestamp: '1d ago',
  },
  {
    id: '4',
    type: 'reminder',
    message: 'Site visit scheduled tomorrow: Williams Historic Home at 9:00 AM',
    timestamp: 'Tomorrow',
  },
  {
    id: '5',
    type: 'info',
    message: 'New lead assigned: Patterson Victorian Restoration - $85,000 estimate',
    timestamp: '3h ago',
  },
  {
    id: '6',
    type: 'warning',
    message: 'Bid sheet for Anderson Property expires in 3 days',
    timestamp: '3 days left',
  },
]

const alertConfig: Record<AlertType, { icon: typeof Bell; color: string; bgColor: string }> = {
  warning: {
    icon: AlertTriangle,
    color: 'text-[var(--color-warning)]',
    bgColor: 'bg-[var(--color-warning)]',
  },
  success: {
    icon: CheckCircle,
    color: 'text-[var(--color-success)]',
    bgColor: 'bg-[var(--color-success)]',
  },
  info: {
    icon: Info,
    color: 'text-[var(--color-info)]',
    bgColor: 'bg-[var(--color-info)]',
  },
  urgent: {
    icon: AlertTriangle,
    color: 'text-[var(--color-error)]',
    bgColor: 'bg-[var(--color-error)]',
  },
  reminder: {
    icon: Clock,
    color: 'text-[var(--color-accent)]',
    bgColor: 'bg-[var(--color-accent)]',
  },
}

interface AlertTickerProps {
  alerts?: Alert[]
  speed?: 'slow' | 'normal' | 'fast'
  onDismiss?: () => void
  className?: string
}

export function AlertTicker({
  alerts = mockAlerts,
  speed = 'normal',
  onDismiss,
  className
}: AlertTickerProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isPaused, setIsPaused] = useState(false)

  // Animation duration based on speed and content length
  const animationDuration = useMemo(() => {
    const baseSpeed = { slow: 50, normal: 35, fast: 20 }
    return alerts.length * baseSpeed[speed]
  }, [alerts.length, speed])

  if (!isVisible || alerts.length === 0) return null

  // Duplicate alerts for seamless loop
  const duplicatedAlerts = [...alerts, ...alerts]

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-[var(--color-sidebar)] border-b border-[var(--color-sidebar-border)]',
        className
      )}
    >
      {/* Gradient fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[var(--color-sidebar)] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[var(--color-sidebar)] to-transparent z-10 pointer-events-none" />

      {/* Close button */}
      <button
        onClick={() => {
          setIsVisible(false)
          onDismiss?.()
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1 rounded-md hover:bg-[var(--color-sidebar-hover)] transition-colors"
        aria-label="Dismiss alerts"
      >
        <X className="h-3.5 w-3.5 text-[var(--color-sidebar-muted)]" />
      </button>

      {/* Scrolling content */}
      <div
        className="flex items-center py-2"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={cn(
            'flex items-center gap-8 animate-ticker whitespace-nowrap',
            isPaused && 'paused'
          )}
          style={{
            animationDuration: `${animationDuration}s`,
          }}
        >
          {duplicatedAlerts.map((alert, index) => {
            const config = alertConfig[alert.type]
            const Icon = config.icon

            return (
              <div
                key={`${alert.id}-${index}`}
                className="flex items-center gap-2 px-3 cursor-pointer group"
              >
                {/* Alert type indicator dot */}
                <div className={cn('h-1.5 w-1.5 rounded-full', config.bgColor)} />

                {/* Icon */}
                <Icon className={cn('h-3.5 w-3.5 flex-shrink-0', config.color)} />

                {/* Message */}
                <span className="text-xs text-[var(--color-sidebar-foreground)] group-hover:text-white transition-colors">
                  {alert.message}
                </span>

                {/* Timestamp */}
                {alert.timestamp && (
                  <span className="text-[10px] text-[var(--color-sidebar-muted)] ml-1">
                    • {alert.timestamp}
                  </span>
                )}

                {/* Separator */}
                <span className="text-[var(--color-sidebar-muted)] mx-4">│</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* CSS for animation */}
      <style jsx>{`
        @keyframes ticker {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-ticker {
          animation: ticker linear infinite;
        }

        .animate-ticker.paused {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  )
}
