import { createClient } from '@/lib/supabase/server'
import type { CalendarEvent, CalendarEventType, Opportunity, Project } from '@/types/database'
import { EVENT_TYPE_COLORS, EVENT_TYPES } from './calendar-constants'
import type { CreateCalendarEventData } from './calendar-constants'

// Re-export for convenience
export { EVENT_TYPE_COLORS, EVENT_TYPES }
export type { CreateCalendarEventData }

export interface CalendarEventsFilter {
  search?: string
  eventType?: CalendarEventType
  opportunityId?: string
  projectId?: string
  createdBy?: string
}

// Development mode mock data
const mockCalendarEvents: CalendarEvent[] = [
  {
    id: 'ce000001-0000-0000-0000-000000000001',
    title: 'Site Visit - Johnson Residence',
    description: 'Initial site assessment for window restoration project',
    start_time: '2026-02-06T09:00:00Z',
    end_time: '2026-02-06T11:00:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: '123 Historic Ave, Orlando, FL 32801',
    opportunity_id: 'o0000001-0000-0000-0000-000000000001',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T10:00:00Z',
    updated_at: '2026-01-28T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000002',
    title: 'Installation - Smith Estate Phase 1',
    description: 'Begin window installation for first floor',
    start_time: '2026-02-10T08:00:00Z',
    end_time: '2026-02-10T17:00:00Z',
    all_day: false,
    event_type: 'installation',
    location: '456 Heritage Lane, Winter Park, FL 32789',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000002',
    attendees: ['00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-01T09:00:00Z',
    updated_at: '2026-02-01T09:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000003',
    title: 'Sales Meeting - Historic Downtown',
    description: 'Discuss project timeline and requirements with building owner',
    start_time: '2026-02-07T14:00:00Z',
    end_time: '2026-02-07T15:30:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '789 Main Street, Tampa, FL 33602',
    opportunity_id: 'o0000001-0000-0000-0000-000000000003',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-02T11:00:00Z',
    updated_at: '2026-02-02T11:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000004',
    title: 'Follow-up Call - Colonial Inn',
    description: 'Quarterly check-in on project progress',
    start_time: '2026-02-08T10:00:00Z',
    end_time: '2026-02-08T10:30:00Z',
    all_day: false,
    event_type: 'follow_up',
    location: null,
    opportunity_id: 'o0000001-0000-0000-0000-000000000004',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-03T14:00:00Z',
    updated_at: '2026-02-03T14:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000005',
    title: 'Crew Schedule - Window Restoration Team',
    description: 'Full crew on-site for restoration work',
    start_time: '2026-02-11T07:00:00Z',
    end_time: '2026-02-11T16:00:00Z',
    all_day: false,
    event_type: 'crew_schedule',
    location: '123 Historic Ave, Orlando, FL 32801',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000001',
    attendees: ['00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000008'],
    recurrence_rule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;COUNT=20',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000006',
    title: 'Team Planning Day',
    description: 'Monthly team planning and review',
    start_time: '2026-02-15T00:00:00Z',
    end_time: '2026-02-15T23:59:59Z',
    all_day: true,
    event_type: 'other',
    location: 'Office',
    opportunity_id: null,
    project_id: null,
    attendees: [],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000007',
    title: 'Site Visit - Williams Historic Home',
    description: 'Initial assessment for Queen Anne restoration',
    start_time: '2026-02-09T09:00:00Z',
    end_time: '2026-02-09T12:00:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: '892 Magnolia Drive, Charleston, SC 29401',
    opportunity_id: 'o0000001-0000-0000-0000-000000000005',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-04T09:00:00Z',
    updated_at: '2026-02-04T09:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000008',
    title: 'Meeting - Architect Review',
    description: 'Review preservation requirements with architect',
    start_time: '2026-02-12T11:00:00Z',
    end_time: '2026-02-12T12:30:00Z',
    all_day: false,
    event_type: 'meeting',
    location: 'Virtual - Zoom',
    opportunity_id: 'o0000001-0000-0000-0000-000000000003',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-05T10:00:00Z',
    updated_at: '2026-02-05T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000009',
    title: 'Riverfront Hotel - Weekly Progress',
    description: 'Weekly on-site progress review and crew coordination',
    start_time: '2026-02-05T08:00:00Z',
    end_time: '2026-02-05T09:00:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '250 River Walk, New Orleans, LA 70130',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000006',
    attendees: ['00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'],
    recurrence_rule: 'FREQ=WEEKLY;BYDAY=WE;COUNT=12',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-11-20T10:00:00Z',
    updated_at: '2025-11-20T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000010',
    title: 'Crawford Manor Site Visit',
    description: 'Joint site assessment with Harrison Architects',
    start_time: '2026-02-10T10:00:00Z',
    end_time: '2026-02-10T13:00:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: '789 Peachtree Circle, Atlanta, GA 30305',
    opportunity_id: 'o0000001-0000-0000-0000-000000000012',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-04T14:00:00Z',
    updated_at: '2026-02-04T14:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000011',
    title: 'First Methodist - Committee Meeting',
    description: 'Building committee decision meeting on restoration proposal',
    start_time: '2026-02-15T14:00:00Z',
    end_time: '2026-02-15T16:00:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '100 Church Street, Macon, GA 31201',
    opportunity_id: 'o0000001-0000-0000-0000-000000000008',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-20T10:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000012',
    title: 'Patterson Victorian Assessment',
    description: 'On-site assessment for new Victorian restoration lead',
    start_time: '2026-02-08T14:00:00Z',
    end_time: '2026-02-08T16:30:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: '1245 Oak Street, Birmingham, AL 35203',
    opportunity_id: 'o0000001-0000-0000-0000-000000000006',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T11:00:00Z',
    updated_at: '2026-01-28T11:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000013',
    title: 'Anderson Art Glass Consultation',
    description: 'Finalize art glass specifications with homeowner',
    start_time: '2026-02-07T10:00:00Z',
    end_time: '2026-02-07T11:30:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '567 Riverside Terrace, Jacksonville, FL 32204',
    opportunity_id: 'o0000001-0000-0000-0000-000000000007',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-02T09:00:00Z',
    updated_at: '2026-02-02T09:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000014',
    title: 'Courthouse - County Commission',
    description: 'Final presentation to county commission',
    start_time: '2026-02-25T09:00:00Z',
    end_time: '2026-02-25T11:00:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '1 Justice Square, Pensacola, FL 32502',
    opportunity_id: 'o0000001-0000-0000-0000-000000000013',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-30T15:00:00Z',
    updated_at: '2026-01-30T15:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000015',
    title: 'Coastal Arts Museum ROM',
    description: 'Present ROM for steel window restoration',
    start_time: '2026-02-18T13:00:00Z',
    end_time: '2026-02-18T15:00:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '1500 Museum Drive, Mobile, AL 36602',
    opportunity_id: 'o0000001-0000-0000-0000-000000000011',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-03T11:00:00Z',
    updated_at: '2026-02-03T11:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000016',
    title: 'Oakwood Academy Board Meeting',
    description: 'Final budget approval meeting with board of trustees',
    start_time: '2026-02-20T10:00:00Z',
    end_time: '2026-02-20T12:00:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '500 Academy Road, Tallahassee, FL 32301',
    opportunity_id: 'o0000001-0000-0000-0000-000000000015',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-05T10:00:00Z',
    updated_at: '2026-02-05T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000017',
    title: 'Johnson Residence - Installation Day 1',
    description: 'Begin reinstallation of restored windows',
    start_time: '2026-02-17T07:00:00Z',
    end_time: '2026-02-17T16:00:00Z',
    all_day: false,
    event_type: 'installation',
    location: '123 Historic Ave, Orlando, FL 32801',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000001',
    attendees: ['00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000009'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-01T14:00:00Z',
    updated_at: '2026-02-01T14:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000018',
    title: 'Riverfront Phase 2 Survey',
    description: 'Site survey for Phase 2 scope documentation',
    start_time: '2026-02-15T09:00:00Z',
    end_time: '2026-02-15T13:00:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: '250 River Walk, New Orleans, LA 70130',
    opportunity_id: 'o0000001-0000-0000-0000-000000000016',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000003'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-03T10:00:00Z',
    updated_at: '2026-02-03T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000019',
    title: 'Thompson Follow-up Call',
    description: 'Follow up on shutter restoration interest',
    start_time: '2026-02-12T14:00:00Z',
    end_time: '2026-02-12T14:30:00Z',
    all_day: false,
    event_type: 'follow_up',
    location: null,
    opportunity_id: 'o0000001-0000-0000-0000-000000000010',
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-01T16:00:00Z',
    updated_at: '2026-02-01T16:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000020',
    title: 'Williams Home - Project Kickoff',
    description: 'Project kickoff meeting with homeowner',
    start_time: '2026-02-10T09:00:00Z',
    end_time: '2026-02-10T10:30:00Z',
    all_day: false,
    event_type: 'meeting',
    location: '892 Magnolia Drive, Charleston, SC 29401',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000005',
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T11:00:00Z',
    updated_at: '2026-01-20T11:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000021',
    title: 'Sales Team Weekly Standup',
    description: 'Weekly pipeline review and coordination',
    start_time: '2026-02-05T09:00:00Z',
    end_time: '2026-02-05T09:30:00Z',
    all_day: false,
    event_type: 'other',
    location: 'Office - Conference Room',
    opportunity_id: null,
    project_id: null,
    attendees: ['00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000007'],
    recurrence_rule: 'FREQ=WEEKLY;BYDAY=WE;COUNT=52',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-01-05T10:00:00Z',
    updated_at: '2025-01-05T10:00:00Z',
  },
  {
    id: 'ce000001-0000-0000-0000-000000000022',
    title: 'Baxter Emergency Repair Completion',
    description: 'Final inspection for emergency window repair',
    start_time: '2026-02-28T10:00:00Z',
    end_time: '2026-02-28T11:00:00Z',
    all_day: false,
    event_type: 'site_visit',
    location: 'Baxter House, Orlando',
    opportunity_id: null,
    project_id: 'p0000001-0000-0000-0000-000000000012',
    attendees: ['00000000-0000-0000-0000-000000000002'],
    recurrence_rule: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-04T11:00:00Z',
    updated_at: '2026-02-04T11:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

/**
 * Get calendar events within a date range
 */
export async function getCalendarEvents(
  startDate: string,
  endDate: string,
  filter?: CalendarEventsFilter
): Promise<CalendarEvent[]> {
  if (isDevMode) {
    let result = mockCalendarEvents.filter(event => {
      const eventStart = new Date(event.start_time)
      const rangeStart = new Date(startDate)
      const rangeEnd = new Date(endDate)
      return eventStart >= rangeStart && eventStart <= rangeEnd
    })

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(e =>
        e.title.toLowerCase().includes(search) ||
        e.description?.toLowerCase().includes(search) ||
        e.location?.toLowerCase().includes(search)
      )
    }

    if (filter?.eventType) {
      result = result.filter(e => e.event_type === filter.eventType)
    }

    if (filter?.opportunityId) {
      result = result.filter(e => e.opportunity_id === filter.opportunityId)
    }

    if (filter?.projectId) {
      result = result.filter(e => e.project_id === filter.projectId)
    }

    if (filter?.createdBy) {
      result = result.filter(e => e.created_by === filter.createdBy)
    }

    // Sort by start time
    result.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())

    return result
  }

  const supabase = await createClient()

  let query = supabase
    .from('calendar_events')
    .select(`
      *,
      opportunity:opportunities(*),
      project:projects(*)
    `)
    .gte('start_time', startDate)
    .lte('start_time', endDate)

  if (filter?.search) {
    query = query.or(`title.ilike.%${filter.search}%,description.ilike.%${filter.search}%,location.ilike.%${filter.search}%`)
  }

  if (filter?.eventType) {
    query = query.eq('event_type', filter.eventType)
  }

  if (filter?.opportunityId) {
    query = query.eq('opportunity_id', filter.opportunityId)
  }

  if (filter?.projectId) {
    query = query.eq('project_id', filter.projectId)
  }

  if (filter?.createdBy) {
    query = query.eq('created_by', filter.createdBy)
  }

  query = query.order('start_time', { ascending: true })

  const { data, error } = await query

  if (error) {
    console.error('Error fetching calendar events:', error)
    return []
  }

  return data as CalendarEvent[]
}

/**
 * Get a single calendar event by ID
 */
export async function getCalendarEvent(id: string): Promise<CalendarEvent | null> {
  if (isDevMode) {
    const event = mockCalendarEvents.find(e => e.id === id)
    return event || null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('calendar_events')
    .select(`
      *,
      opportunity:opportunities(*),
      project:projects(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching calendar event:', error)
    return null
  }

  return data as CalendarEvent
}


/**
 * Create a new calendar event
 */
export async function createCalendarEvent(data: CreateCalendarEventData): Promise<CalendarEvent | null> {
  const newEvent: Partial<CalendarEvent> = {
    title: data.title,
    description: data.description || null,
    start_time: data.start_time,
    end_time: data.end_time,
    all_day: data.all_day || false,
    event_type: data.event_type || null,
    location: data.location || null,
    opportunity_id: data.opportunity_id || null,
    project_id: data.project_id || null,
    attendees: data.attendees || [],
    recurrence_rule: data.recurrence_rule || null,
  }

  if (isDevMode) {
    const event: CalendarEvent = {
      ...newEvent,
      id: crypto.randomUUID(),
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as CalendarEvent
    mockCalendarEvents.push(event)
    return event
  }

  const supabase = await createClient()

  const { data: event, error } = await supabase
    .from('calendar_events')
    .insert(newEvent)
    .select()
    .single()

  if (error) {
    console.error('Error creating calendar event:', error)
    return null
  }

  return event as CalendarEvent
}

/**
 * Update an existing calendar event
 */
export async function updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
  if (isDevMode) {
    const index = mockCalendarEvents.findIndex(e => e.id === id)
    if (index === -1) return null

    mockCalendarEvents[index] = {
      ...mockCalendarEvents[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockCalendarEvents[index]
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('calendar_events')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating calendar event:', error)
    return null
  }

  return data as CalendarEvent
}

/**
 * Delete a calendar event
 */
export async function deleteCalendarEvent(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockCalendarEvents.findIndex(e => e.id === id)
    if (index === -1) return false
    mockCalendarEvents.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('calendar_events')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting calendar event:', error)
    return false
  }

  return true
}

/**
 * Get upcoming events (for dashboard widgets)
 */
export async function getUpcomingEvents(limit: number = 5): Promise<CalendarEvent[]> {
  const now = new Date().toISOString()
  const futureDate = new Date()
  futureDate.setMonth(futureDate.getMonth() + 3)

  if (isDevMode) {
    return mockCalendarEvents
      .filter(e => new Date(e.start_time) >= new Date(now))
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
      .slice(0, limit)
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('calendar_events')
    .select('*')
    .gte('start_time', now)
    .order('start_time', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Error fetching upcoming events:', error)
    return []
  }

  return data as CalendarEvent[]
}

