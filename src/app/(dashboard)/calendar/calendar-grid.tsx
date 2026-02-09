'use client'

import { CalendarEvent } from '@/types/database'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CalendarGridProps {
  currentDate: Date
  events: CalendarEvent[]
  onDateChange: (date: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onDateClick: (date: Date) => void
}

export function CalendarGrid({
  currentDate,
  events,
  onDateChange,
  onEventClick,
  onDateClick,
}: CalendarGridProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // Get first day of the month and total days
  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const daysInMonth = lastDayOfMonth.getDate()
  const startingDayOfWeek = firstDayOfMonth.getDay()

  // Get days from previous month to fill the first week
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  const prevMonthDays = Array.from(
    { length: startingDayOfWeek },
    (_, i) => prevMonthLastDay - startingDayOfWeek + i + 1
  )

  // Get current month days
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  // Get days from next month to fill the last week
  const totalCells = Math.ceil((startingDayOfWeek + daysInMonth) / 7) * 7
  const nextMonthDays = Array.from(
    { length: totalCells - startingDayOfWeek - daysInMonth },
    (_, i) => i + 1
  )

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.start_time)
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const goToPreviousMonth = () => {
    onDateChange(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    onDateChange(new Date(year, month + 1, 1))
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  return (
    <div className="space-y-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{formatMonthYear(currentDate)}</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="border rounded-lg overflow-hidden">
        {/* Week day headers */}
        <div className="grid grid-cols-7 bg-muted">
          {weekDays.map((day) => (
            <div
              key={day}
              className="p-2 text-center text-sm font-medium text-muted-foreground border-b"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7">
          {/* Previous month days */}
          {prevMonthDays.map((day) => (
            <div
              key={`prev-${day}`}
              className="min-h-[120px] p-1 border-b border-r bg-muted/30 text-muted-foreground"
            >
              <span className="text-sm">{day}</span>
            </div>
          ))}

          {/* Current month days */}
          {currentMonthDays.map((day) => {
            const date = new Date(year, month, day)
            const isToday = date.getTime() === today.getTime()
            const dayEvents = getEventsForDate(date)

            return (
              <div
                key={`current-${day}`}
                className={cn(
                  'min-h-[120px] p-1 border-b border-r cursor-pointer hover:bg-muted/50 transition-colors',
                  isToday && 'bg-blue-50'
                )}
                onClick={() => onDateClick(date)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={cn(
                      'text-sm w-6 h-6 flex items-center justify-center rounded-full',
                      isToday && 'bg-blue-600 text-white font-medium'
                    )}
                  >
                    {day}
                  </span>
                  {dayEvents.length > 3 && (
                    <span className="text-xs text-muted-foreground">
                      +{dayEvents.length - 3} more
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      compact
                      onClick={() => {
                        // Stop propagation to prevent date click
                        onEventClick(event)
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          })}

          {/* Next month days */}
          {nextMonthDays.map((day) => (
            <div
              key={`next-${day}`}
              className="min-h-[120px] p-1 border-b border-r bg-muted/30 text-muted-foreground"
            >
              <span className="text-sm">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
