import { Metadata } from 'next'
import { getCalendarEvents } from '@/lib/data/calendar'
import { CalendarClient } from './calendar-client'

export const metadata: Metadata = {
  title: 'Calendar | AH CRM',
  description: 'Schedule and manage events',
}

export default async function CalendarPage() {
  // Fetch events for the current month and surrounding months
  const now = new Date()
  const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString()
  const endDate = new Date(now.getFullYear(), now.getMonth() + 3, 0).toISOString()

  const events = await getCalendarEvents(startDate, endDate)

  return <CalendarClient initialEvents={events} />
}
