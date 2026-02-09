'use client'

import { CalendarEvent } from '@/types/database'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DayViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onDateChange: (date: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTimeSlotClick: (date: Date) => void
}

export function DayView({
  currentDate,
  events,
  onDateChange,
  onEventClick,
  onTimeSlotClick,
}: DayViewProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const isToday = currentDate.toDateString() === today.toDateString()

  // Hours for the time column
  const hours = Array.from({ length: 24 }, (_, i) => i)

  const dayEvents = events.filter((event) => {
    const eventDate = new Date(event.start_time)
    return (
      eventDate.getDate() === currentDate.getDate() &&
      eventDate.getMonth() === currentDate.getMonth() &&
      eventDate.getFullYear() === currentDate.getFullYear()
    )
  })

  const allDayEvents = dayEvents.filter(e => e.all_day)
  const timedEvents = dayEvents.filter(e => !e.all_day)

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() - 1)
    onDateChange(newDate)
  }

  const goToNextDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + 1)
    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour < 12) return `${hour} AM`
    if (hour === 12) return '12 PM'
    return `${hour - 12} PM`
  }

  const getEventPosition = (event: CalendarEvent) => {
    const start = new Date(event.start_time)
    const end = new Date(event.end_time)
    const startHour = start.getHours() + start.getMinutes() / 60
    const endHour = end.getHours() + end.getMinutes() / 60
    const duration = endHour - startHour

    return {
      top: `${startHour * 60}px`, // 60px per hour
      height: `${Math.max(duration * 60, 30)}px`, // Minimum 30px height
    }
  }

  return (
    <div className="space-y-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <h2 className={cn('text-xl font-semibold', isToday && 'text-blue-600')}>
          {formatDate(currentDate)}
          {isToday && <span className="ml-2 text-sm font-normal">(Today)</span>}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={goToPreviousDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* All-day events */}
      {allDayEvents.length > 0 && (
        <div className="border rounded-lg p-4 bg-muted/30">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">
            All Day Events
          </h3>
          <div className="space-y-2">
            {allDayEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => onEventClick(event)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Time grid */}
      <div className={cn('border rounded-lg overflow-hidden', isToday && 'border-blue-200')}>
        <div className="max-h-[700px] overflow-y-auto">
          <div className="grid grid-cols-[80px_1fr]">
            {/* Time column */}
            <div className="border-r bg-muted/30">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-[60px] border-b text-sm text-muted-foreground flex items-start justify-end pr-3 pt-1"
                >
                  {formatHour(hour)}
                </div>
              ))}
            </div>

            {/* Events column */}
            <div className="relative">
              {/* Hour slots */}
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-[60px] border-b hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => {
                    const clickedDate = new Date(currentDate)
                    clickedDate.setHours(hour, 0, 0, 0)
                    onTimeSlotClick(clickedDate)
                  }}
                />
              ))}

              {/* Events positioned absolutely */}
              {timedEvents.map((event) => {
                const position = getEventPosition(event)
                return (
                  <div
                    key={event.id}
                    className="absolute left-2 right-2"
                    style={{
                      top: position.top,
                      height: position.height,
                    }}
                  >
                    <EventCard
                      event={event}
                      onClick={() => onEventClick(event)}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
