import type { CalendarEventType } from '@/types/database'

export interface CreateCalendarEventData {
  title: string
  description?: string | null
  start_time: string
  end_time: string
  all_day?: boolean
  event_type?: CalendarEventType | null
  location?: string | null
  opportunity_id?: string | null
  project_id?: string | null
  attendees?: string[]
  recurrence_rule?: string | null
}

// Event type colors for UI
export const EVENT_TYPE_COLORS: Record<CalendarEventType, { bg: string; border: string; text: string }> = {
  site_visit: { bg: 'bg-green-100', border: 'border-green-500', text: 'text-green-700' },
  installation: { bg: 'bg-blue-100', border: 'border-blue-500', text: 'text-blue-700' },
  meeting: { bg: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-700' },
  follow_up: { bg: 'bg-orange-100', border: 'border-orange-500', text: 'text-orange-700' },
  crew_schedule: { bg: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-700' },
  other: { bg: 'bg-gray-100', border: 'border-gray-500', text: 'text-gray-700' },
}

export const EVENT_TYPES: { value: CalendarEventType; label: string }[] = [
  { value: 'site_visit', label: 'Site Visit' },
  { value: 'installation', label: 'Installation' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'crew_schedule', label: 'Crew Schedule' },
  { value: 'other', label: 'Other' },
]
