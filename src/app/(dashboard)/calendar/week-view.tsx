'use client'

import { CalendarEvent } from '@/types/database'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface WeekViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onDateChange: (date: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTimeSlotClick: (date: Date) => void
}

export function WeekView({
  currentDate,
  events,
  onDateChange,
  onEventClick,
  onTimeSlotClick,
}: WeekViewProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Get the start of the week (Sunday)
  const startOfWeek = new Date(currentDate)
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())

  // Generate week days
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startOfWeek)
    date.setDate(startOfWeek.getDate() + i)
    return date
  })

  // Hours for the time column
  const hours = Array.from({ length: 24 }, (_, i) => i)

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

  const getAllDayEvents = (date: Date) => {
    return getEventsForDate(date).filter(e => e.all_day)
  }

  const getTimedEvents = (date: Date) => {
    return getEventsForDate(date).filter(e => !e.all_day)
  }

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() - 7)
    onDateChange(newDate)
  }

  const goToNextWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + 7)
    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const formatWeekRange = () => {
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)

    const startMonth = startOfWeek.toLocaleDateString('en-US', { month: 'short' })
    const endMonth = endOfWeek.toLocaleDateString('en-US', { month: 'short' })
    const year = startOfWeek.getFullYear()

    if (startMonth === endMonth) {
      return `${startMonth} ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${year}`
    }
    return `${startMonth} ${startOfWeek.getDate()} - ${endMonth} ${endOfWeek.getDate()}, ${year}`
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
      top: `${startHour * 48}px`, // 48px per hour
      height: `${Math.max(duration * 48, 24)}px`, // Minimum 24px height
    }
  }

  return (
    <div className="space-y-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{formatWeekRange()}</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Week grid */}
      <div className="border rounded-lg overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-8 bg-muted border-b">
          <div className="p-2 text-center text-sm font-medium text-muted-foreground border-r">
            {/* Empty corner */}
          </div>
          {weekDays.map((day) => {
            const isToday = day.getTime() === today.getTime()
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'p-2 text-center border-r',
                  isToday && 'bg-blue-50'
                )}
              >
                <div className="text-sm text-muted-foreground">
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div
                  className={cn(
                    'text-lg font-semibold',
                    isToday && 'text-blue-600'
                  )}
                >
                  {day.getDate()}
                </div>
              </div>
            )
          })}
        </div>

        {/* All-day events row */}
        <div className="grid grid-cols-8 border-b min-h-[40px]">
          <div className="p-2 text-xs text-muted-foreground border-r flex items-center justify-center">
            All day
          </div>
          {weekDays.map((day) => {
            const allDayEvents = getAllDayEvents(day)
            return (
              <div
                key={`allday-${day.toISOString()}`}
                className="p-1 border-r"
              >
                {allDayEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    compact
                    onClick={() => onEventClick(event)}
                  />
                ))}
              </div>
            )
          })}
        </div>

        {/* Time grid */}
        <div className="grid grid-cols-8 max-h-[600px] overflow-y-auto">
          {/* Time column */}
          <div className="border-r">
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-12 border-b text-xs text-muted-foreground flex items-start justify-end pr-2 pt-1"
              >
                {formatHour(hour)}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => {
            const timedEvents = getTimedEvents(day)
            const isToday = day.getTime() === today.getTime()

            return (
              <div
                key={`day-${day.toISOString()}`}
                className={cn('relative border-r', isToday && 'bg-blue-50/30')}
              >
                {/* Hour slots */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="h-12 border-b hover:bg-muted/50 cursor-pointer"
                    onClick={() => {
                      const clickedDate = new Date(day)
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
                      className="absolute left-1 right-1"
                      style={{
                        top: position.top,
                        height: position.height,
                      }}
                    >
                      <EventCard
                        event={event}
                        compact
                        onClick={() => onEventClick(event)}
                      />
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
