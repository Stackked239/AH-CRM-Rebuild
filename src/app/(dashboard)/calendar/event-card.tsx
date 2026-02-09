'use client'

import { CalendarEvent, CalendarEventType } from '@/types/database'
import { EVENT_TYPE_COLORS } from '@/lib/data/calendar-constants'
import { cn } from '@/lib/utils'
import { Clock, MapPin } from 'lucide-react'

interface EventCardProps {
  event: CalendarEvent
  onClick?: () => void
  compact?: boolean
}

export function EventCard({ event, onClick, compact = false }: EventCardProps) {
  const colors = event.event_type
    ? EVENT_TYPE_COLORS[event.event_type]
    : EVENT_TYPE_COLORS.other

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  if (compact) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'w-full text-left px-2 py-1 rounded text-xs font-medium truncate border-l-2',
          colors.bg,
          colors.border,
          colors.text,
          'hover:opacity-80 transition-opacity'
        )}
      >
        {event.title}
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-3 rounded-lg border-l-4 transition-all hover:shadow-md',
        colors.bg,
        colors.border
      )}
    >
      <div className={cn('font-medium', colors.text)}>{event.title}</div>
      {!event.all_day && (
        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>
            {formatTime(event.start_time)} - {formatTime(event.end_time)}
          </span>
        </div>
      )}
      {event.all_day && (
        <div className="text-xs text-muted-foreground mt-1">All day</div>
      )}
      {event.location && (
        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="truncate">{event.location}</span>
        </div>
      )}
      {event.description && (
        <div className="mt-2 text-xs text-muted-foreground line-clamp-2">
          {event.description}
        </div>
      )}
    </button>
  )
}

interface EventBadgeProps {
  eventType: CalendarEventType | null
}

export function EventBadge({ eventType }: EventBadgeProps) {
  const colors = eventType
    ? EVENT_TYPE_COLORS[eventType]
    : EVENT_TYPE_COLORS.other

  const labels: Record<CalendarEventType, string> = {
    site_visit: 'Site Visit',
    installation: 'Installation',
    meeting: 'Meeting',
    follow_up: 'Follow-up',
    crew_schedule: 'Crew Schedule',
    other: 'Other',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        colors.bg,
        colors.text
      )}
    >
      {eventType ? labels[eventType] : 'Other'}
    </span>
  )
}
