'use server'

import { revalidatePath } from 'next/cache'
import {
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent as deleteCalendarEventData,
  CreateCalendarEventData,
} from '@/lib/data/calendar'
import { CalendarEvent } from '@/types/database'

export async function createEventAction(data: CreateCalendarEventData): Promise<CalendarEvent | null> {
  const event = await createCalendarEvent(data)
  if (event) {
    revalidatePath('/calendar')
    revalidatePath('/dashboard')
    // Revalidate related record pages if linked
    if (event.opportunity_id) {
      revalidatePath(`/opportunities/${event.opportunity_id}`)
    }
    if (event.project_id) {
      revalidatePath(`/projects/${event.project_id}`)
    }
  }
  return event
}

export async function updateEventAction(id: string, data: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
  const event = await updateCalendarEvent(id, data)
  if (event) {
    revalidatePath('/calendar')
    revalidatePath('/dashboard')
    // Revalidate related record pages if linked
    if (event.opportunity_id) {
      revalidatePath(`/opportunities/${event.opportunity_id}`)
    }
    if (event.project_id) {
      revalidatePath(`/projects/${event.project_id}`)
    }
  }
  return event
}

export async function deleteEventAction(id: string): Promise<boolean> {
  const success = await deleteCalendarEventData(id)
  if (success) {
    revalidatePath('/calendar')
    revalidatePath('/dashboard')
  }
  return success
}
