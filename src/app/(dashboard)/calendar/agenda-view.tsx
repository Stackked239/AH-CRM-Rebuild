'use client'

import { CalendarEvent } from '@/types/database'
import { EventCard, EventBadge } from './event-card'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface AgendaViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onDateChange: (date: Date) => void
  onEventClick: (event: CalendarEvent) => void
}

export function AgendaView({
  currentDate,
  events,
  onDateChange,
  onEventClick,
}: AgendaViewProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Get events for the next 30 days from current date
  const endDate = new Date(currentDate)
  endDate.setDate(endDate.getDate() + 30)

  const filteredEvents = events
    .filter((event) => {
      const eventDate = new Date(event.start_time)
      return eventDate >= currentDate && eventDate <= endDate
    })
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())

  // Group events by date
  const eventsByDate = filteredEvents.reduce(
    (acc, event) => {
      const dateKey = new Date(event.start_time).toDateString()
      if (!acc[dateKey]) {
        acc[dateKey] = []
      }
      acc[dateKey].push(event)
      return acc
    },
    {} as Record<string, CalendarEvent[]>
  )

  const goToPrevious30Days = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() - 30)
    onDateChange(newDate)
  }

  const goToNext30Days = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + 30)
    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString)
    const isToday = date.toDateString() === today.toDateString()
    const isTomorrow = date.toDateString() === new Date(today.getTime() + 86400000).toDateString()

    let prefix = ''
    if (isToday) prefix = 'Today, '
    if (isTomorrow) prefix = 'Tomorrow, '

    return (
      prefix +
      date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    )
  }

  const formatTime = (dateString: string, allDay: boolean) => {
    if (allDay) return 'All day'
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatDateRange = () => {
    return `${currentDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} - ${endDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`
  }

  return (
    <div className="space-y-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{formatDateRange()}</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={goToPrevious30Days}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNext30Days}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Agenda list */}
      <div className="space-y-6">
        {Object.keys(eventsByDate).length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CalendarDays className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No events scheduled</h3>
              <p className="text-muted-foreground text-sm">
                There are no events in the next 30 days.
              </p>
            </CardContent>
          </Card>
        ) : (
          Object.entries(eventsByDate).map(([dateKey, dayEvents]) => {
            const isToday = new Date(dateKey).toDateString() === today.toDateString()

            return (
              <div key={dateKey} className="space-y-2">
                {/* Date header */}
                <h3
                  className={cn(
                    'text-sm font-semibold sticky top-0 bg-background py-2 border-b',
                    isToday && 'text-blue-600'
                  )}
                >
                  {formatDateHeader(dateKey)}
                </h3>

                {/* Events for this date */}
                <div className="space-y-2 pl-4">
                  {dayEvents.map((event) => (
                    <Card
                      key={event.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => onEventClick(event)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <EventBadge eventType={event.event_type} />
                              <span className="text-sm text-muted-foreground">
                                {formatTime(event.start_time, event.all_day)}
                                {!event.all_day && (
                                  <> - {formatTime(event.end_time, false)}</>
                                )}
                              </span>
                            </div>
                            <h4 className="font-medium">{event.title}</h4>
                            {event.location && (
                              <p className="text-sm text-muted-foreground mt-1">
                                📍 {event.location}
                              </p>
                            )}
                            {event.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {event.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
