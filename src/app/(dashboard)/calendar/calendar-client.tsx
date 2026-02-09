'use client'

import { useState, useCallback } from 'react'
import { CalendarEvent } from '@/types/database'
import { CreateCalendarEventData } from '@/lib/data/calendar-constants'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { CalendarGrid } from './calendar-grid'
import { WeekView } from './week-view'
import { DayView } from './day-view'
import { AgendaView } from './agenda-view'
import { EventModal } from './event-modal'
import { createEventAction, updateEventAction, deleteEventAction } from './actions'

interface CalendarClientProps {
  initialEvents: CalendarEvent[]
}

export function CalendarClient({ initialEvents }: CalendarClientProps) {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [activeView, setActiveView] = useState<'month' | 'week' | 'day' | 'agenda'>('month')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const handleDateChange = useCallback((date: Date) => {
    setCurrentDate(date)
  }, [])

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event)
    setSelectedDate(null)
    setModalOpen(true)
  }, [])

  const handleDateClick = useCallback((date: Date) => {
    setSelectedEvent(null)
    setSelectedDate(date)
    setModalOpen(true)
  }, [])

  const handleTimeSlotClick = useCallback((date: Date) => {
    setSelectedEvent(null)
    setSelectedDate(date)
    setModalOpen(true)
  }, [])

  const handleNewEvent = () => {
    setSelectedEvent(null)
    setSelectedDate(new Date())
    setModalOpen(true)
  }

  const handleSave = async (data: CreateCalendarEventData) => {
    if (selectedEvent) {
      // Update existing event
      const updated = await updateEventAction(selectedEvent.id, data)
      if (updated) {
        setEvents((prev) =>
          prev.map((e) => (e.id === updated.id ? updated : e))
        )
      }
    } else {
      // Create new event
      const created = await createEventAction(data)
      if (created) {
        setEvents((prev) => [...prev, created])
      }
    }
  }

  const handleDelete = async (id: string) => {
    const success = await deleteEventAction(id)
    if (success) {
      setEvents((prev) => prev.filter((e) => e.id !== id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">
            Schedule site visits, installations, and meetings
          </p>
        </div>
        <Button onClick={handleNewEvent}>
          <Plus className="mr-2 h-4 w-4" />
          New Event
        </Button>
      </div>

      {/* Calendar Views */}
      <Tabs
        value={activeView}
        onValueChange={(v) => setActiveView(v as typeof activeView)}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="month">Month</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
        </TabsList>

        <TabsContent value="month" className="space-y-4">
          <CalendarGrid
            currentDate={currentDate}
            events={events}
            onDateChange={handleDateChange}
            onEventClick={handleEventClick}
            onDateClick={handleDateClick}
          />
        </TabsContent>

        <TabsContent value="week" className="space-y-4">
          <WeekView
            currentDate={currentDate}
            events={events}
            onDateChange={handleDateChange}
            onEventClick={handleEventClick}
            onTimeSlotClick={handleTimeSlotClick}
          />
        </TabsContent>

        <TabsContent value="day" className="space-y-4">
          <DayView
            currentDate={currentDate}
            events={events}
            onDateChange={handleDateChange}
            onEventClick={handleEventClick}
            onTimeSlotClick={handleTimeSlotClick}
          />
        </TabsContent>

        <TabsContent value="agenda" className="space-y-4">
          <AgendaView
            currentDate={currentDate}
            events={events}
            onDateChange={handleDateChange}
            onEventClick={handleEventClick}
          />
        </TabsContent>
      </Tabs>

      {/* Event Modal */}
      <EventModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        event={selectedEvent}
        defaultDate={selectedDate || undefined}
        onSave={handleSave}
        onDelete={selectedEvent ? handleDelete : undefined}
      />
    </div>
  )
}
