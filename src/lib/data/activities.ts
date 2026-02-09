import { createClient } from '@/lib/supabase/server'
import type { Activity, ActivityType, TaskStatus, TaskPriority } from '@/types/database'

export interface ActivitiesFilter {
  search?: string
  relatedToType?: 'contact' | 'account' | 'opportunity' | 'project'
  relatedToId?: string
  activityType?: ActivityType
  assignedTo?: string
  status?: TaskStatus
}

export interface ActivitiesSort {
  column: keyof Activity
  direction: 'asc' | 'desc'
}

// Development mode mock data
const mockActivities: Activity[] = [
  {
    id: 'act0001-0000-0000-0000-000000000001',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000001',
    activity_type: 'call',
    subject: 'Initial consultation call',
    description: 'Discussed project scope and timeline. Customer is very interested in full restoration of 12 windows.',
    call_duration_seconds: 1800,
    call_direction: 'outbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-22T10:00:00Z',
    completed_at: '2026-01-22T10:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000002',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000001',
    activity_type: 'site_visit',
    subject: 'Site assessment',
    description: 'Measured all windows, documented condition. 8 windows in good condition, 4 need significant repair.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-24T14:00:00Z',
    completed_at: '2026-01-24T16:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000003',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000001',
    activity_type: 'email',
    subject: 'Proposal sent',
    description: 'Sent Heritage tier proposal via email with detailed scope and timeline.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T09:00:00Z',
    completed_at: '2026-01-28T09:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000004',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000001',
    activity_type: 'task',
    subject: 'Follow up on proposal',
    description: 'Call to check on proposal status and answer any questions.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-05',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T14:30:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000005',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000002',
    activity_type: 'meeting',
    subject: 'Design consultation',
    description: 'Met with homeowner to discuss restoration options and preferences for finish and hardware.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-15T10:00:00Z',
    completed_at: '2026-01-15T12:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000006',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000002',
    activity_type: 'task',
    subject: 'Prepare bid sheet',
    description: 'Create detailed bid sheet for full restoration of 45 windows and 8 doors.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-06',
    priority: 'Medium',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T16:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000007',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000003',
    activity_type: 'call',
    subject: 'Architect introduction',
    description: 'Connected with project architect, discussed historic preservation requirements.',
    call_duration_seconds: 2400,
    call_direction: 'outbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-05T14:00:00Z',
    completed_at: '2026-01-05T14:40:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000008',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000003',
    activity_type: 'task',
    subject: 'Schedule site visit with GC',
    description: 'Coordinate with general contractor to schedule joint site visit.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-08',
    priority: 'Medium',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-10T11:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000009',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000005',
    activity_type: 'site_visit',
    subject: 'Detailed window assessment',
    description: 'Completed full assessment of 28 Queen Anne windows. Documented original hardware and millwork profiles.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-12-01T09:00:00Z',
    completed_at: '2025-12-01T12:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000010',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000005',
    activity_type: 'email',
    subject: 'Heritage tier proposal delivered',
    description: 'Sent comprehensive Heritage tier proposal with detailed restoration scope.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-12-18T10:00:00Z',
    completed_at: '2025-12-18T10:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000011',
    related_to_type: 'project',
    related_to_id: 'p0000001-0000-0000-0000-000000000001',
    activity_type: 'note',
    subject: 'Window removal complete',
    description: 'All 12 windows removed safely. Minor repair needed on two jambs. Materials ordered.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000004',
    created_at: '2026-01-28T16:00:00Z',
    completed_at: '2026-01-28T16:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000012',
    related_to_type: 'project',
    related_to_id: 'p0000001-0000-0000-0000-000000000006',
    activity_type: 'task',
    subject: 'Order glazing materials',
    description: 'Order period-appropriate glass for Phase 1 windows. Lead time is 3 weeks.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-10',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-01T09:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000013',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000007',
    activity_type: 'call',
    subject: 'Art glass consultation',
    description: 'Discussed art glass specifications with homeowner. Wants authentic period reproduction.',
    call_duration_seconds: 2700,
    call_direction: 'outbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-20T14:00:00Z',
    completed_at: '2026-01-20T14:45:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000014',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000007',
    activity_type: 'task',
    subject: 'Get art glass supplier quote',
    description: 'Contact Kokomo Opalescent for reproduction art glass pricing.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-07',
    priority: 'Medium',
    status: 'In Progress',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-25T10:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000015',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000008',
    activity_type: 'meeting',
    subject: 'Building committee presentation',
    description: 'Presented restoration proposal to church building committee. Very positive reception.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-12T10:00:00Z',
    completed_at: '2026-01-12T11:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000016',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000008',
    activity_type: 'task',
    subject: 'Follow up on committee decision',
    description: 'Check on building committee vote scheduled for February meeting.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-15',
    priority: 'Medium',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-18T15:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000017',
    related_to_type: 'project',
    related_to_id: 'p0000001-0000-0000-0000-000000000006',
    activity_type: 'note',
    subject: 'First floor windows 50% complete',
    description: 'Sash restoration proceeding on schedule. Quality is excellent. Client very pleased with progress.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-30T14:00:00Z',
    completed_at: '2026-01-30T14:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000018',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000012',
    activity_type: 'call',
    subject: 'Initial contact with Mrs. Crawford',
    description: 'Referral from Harrison Architects. Large estate with significant restoration needs.',
    call_duration_seconds: 1500,
    call_direction: 'inbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T11:00:00Z',
    completed_at: '2026-01-20T11:25:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000019',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000012',
    activity_type: 'task',
    subject: 'Schedule site visit with architect',
    description: 'Coordinate with Harrison & Associates for joint site assessment.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-10',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T10:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000020',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000013',
    activity_type: 'meeting',
    subject: 'County commission briefing',
    description: 'Presented to county commission on restoration approach. Grant compliance requirements discussed.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-20T14:00:00Z',
    completed_at: '2026-01-20T16:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000021',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000013',
    activity_type: 'task',
    subject: 'Prepare grant compliance documentation',
    description: 'Document historic preservation methods for state grant compliance.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-25',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-30T11:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000022',
    related_to_type: 'contact',
    related_to_id: 'c0000001-0000-0000-0000-000000000009',
    activity_type: 'call',
    subject: 'Phase 2 discussion',
    description: 'Discussed Phase 2 scope and timeline. Budget approved, ready to proceed with ROM.',
    call_duration_seconds: 1800,
    call_direction: 'outbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-01T10:00:00Z',
    completed_at: '2026-02-01T10:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000023',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000011',
    activity_type: 'site_visit',
    subject: 'Steel window assessment',
    description: 'Documented all 65 steel casement windows. Several need frame welding repairs.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-09-20T09:00:00Z',
    completed_at: '2025-09-20T13:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000024',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000011',
    activity_type: 'task',
    subject: 'Submit ROM estimate',
    description: 'Complete ROM for steel window restoration including thermal improvement options.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-18',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-22T10:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000025',
    related_to_type: 'project',
    related_to_id: 'p0000001-0000-0000-0000-000000000012',
    activity_type: 'note',
    subject: 'Emergency repair started',
    description: 'Water damage repair on three ground floor windows. Temporary protection in place.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000004',
    created_at: '2026-02-02T08:00:00Z',
    completed_at: '2026-02-02T08:00:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000026',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000015',
    activity_type: 'meeting',
    subject: 'Board of trustees meeting',
    description: 'Presented phased restoration plan to trustees. Budget discussion ongoing.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-25T10:00:00Z',
    completed_at: '2026-01-25T11:30:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000027',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000015',
    activity_type: 'task',
    subject: 'Value engineering alternatives',
    description: 'Prepare alternative scope options for budget constraints.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-20',
    priority: 'Medium',
    status: 'In Progress',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-03T10:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000028',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000006',
    activity_type: 'call',
    subject: 'Budget discussion',
    description: 'Discussed budget range and restoration priorities. Customer wants Standard tier for most windows.',
    call_duration_seconds: 1200,
    call_direction: 'outbound',
    call_disposition: 'Connected',
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-18T11:00:00Z',
    completed_at: '2026-01-18T11:20:00Z',
  },
  {
    id: 'act0001-0000-0000-0000-000000000029',
    related_to_type: 'opportunity',
    related_to_id: 'o0000001-0000-0000-0000-000000000006',
    activity_type: 'task',
    subject: 'Complete site assessment',
    description: 'Schedule and complete on-site window measurements and condition assessment.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: '2026-02-08',
    priority: 'High',
    status: 'Open',
    is_meaningful: true,
    assigned_to: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-25T14:00:00Z',
    completed_at: null,
  },
  {
    id: 'act0001-0000-0000-0000-000000000030',
    related_to_type: 'account',
    related_to_id: 'a0000001-0000-0000-0000-000000000009',
    activity_type: 'email',
    subject: 'Phase 2 proposal follow-up',
    description: 'Sent Phase 2 ROM for review. Waiting on board approval.',
    call_duration_seconds: null,
    call_direction: null,
    call_disposition: null,
    due_date: null,
    priority: null,
    status: 'Completed',
    is_meaningful: true,
    assigned_to: null,
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-03T09:00:00Z',
    completed_at: '2026-02-03T09:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getActivities(
  filter?: ActivitiesFilter,
  sort?: ActivitiesSort
): Promise<Activity[]> {
  if (isDevMode) {
    let result = [...mockActivities]

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(a =>
        a.subject?.toLowerCase().includes(search) ||
        a.description?.toLowerCase().includes(search)
      )
    }

    if (filter?.relatedToType) {
      result = result.filter(a => a.related_to_type === filter.relatedToType)
    }

    if (filter?.relatedToId) {
      result = result.filter(a => a.related_to_id === filter.relatedToId)
    }

    if (filter?.activityType) {
      result = result.filter(a => a.activity_type === filter.activityType)
    }

    if (filter?.assignedTo) {
      result = result.filter(a => a.assigned_to === filter.assignedTo)
    }

    if (filter?.status) {
      result = result.filter(a => a.status === filter.status)
    }

    // Apply sorting
    if (sort) {
      result.sort((a, b) => {
        const aVal = a[sort.column]
        const bVal = b[sort.column]
        if (aVal === null || aVal === undefined) return 1
        if (bVal === null || bVal === undefined) return -1
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
        return 0
      })
    } else {
      // Default sort by created_at descending
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }

    return result
  }

  const supabase = await createClient()

  let query = supabase
    .from('activities')
    .select('*')

  if (filter?.search) {
    query = query.or(`subject.ilike.%${filter.search}%,description.ilike.%${filter.search}%`)
  }

  if (filter?.relatedToType) {
    query = query.eq('related_to_type', filter.relatedToType)
  }

  if (filter?.relatedToId) {
    query = query.eq('related_to_id', filter.relatedToId)
  }

  if (filter?.activityType) {
    query = query.eq('activity_type', filter.activityType)
  }

  if (filter?.assignedTo) {
    query = query.eq('assigned_to', filter.assignedTo)
  }

  if (filter?.status) {
    query = query.eq('status', filter.status)
  }

  if (sort) {
    query = query.order(sort.column, { ascending: sort.direction === 'asc' })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching activities:', error)
    return []
  }

  return data as Activity[]
}

export async function getActivity(id: string): Promise<Activity | null> {
  if (isDevMode) {
    const activity = mockActivities.find(a => a.id === id)
    return activity || null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching activity:', error)
    return null
  }

  return data as Activity
}

export async function createActivity(activity: Partial<Activity>): Promise<Activity | null> {
  if (isDevMode) {
    const newActivity: Activity = {
      id: crypto.randomUUID(),
      related_to_type: activity.related_to_type || 'opportunity',
      related_to_id: activity.related_to_id || '',
      activity_type: activity.activity_type || 'note',
      subject: activity.subject || null,
      description: activity.description || null,
      call_duration_seconds: activity.call_duration_seconds || null,
      call_direction: activity.call_direction || null,
      call_disposition: activity.call_disposition || null,
      due_date: activity.due_date || null,
      priority: activity.priority || null,
      status: activity.status || (activity.activity_type === 'task' ? 'Open' : 'Completed'),
      is_meaningful: activity.is_meaningful ?? true,
      assigned_to: activity.assigned_to || null,
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      completed_at: activity.activity_type !== 'task' ? new Date().toISOString() : null,
    }
    mockActivities.unshift(newActivity)
    return newActivity
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('activities')
    .insert(activity)
    .select()
    .single()

  if (error) {
    console.error('Error creating activity:', error)
    return null
  }

  return data as Activity
}

export async function updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | null> {
  if (isDevMode) {
    const index = mockActivities.findIndex(a => a.id === id)
    if (index === -1) return null

    const updatedActivity = {
      ...mockActivities[index],
      ...updates,
    }

    // Set completed_at when status changes to Completed
    if (updates.status === 'Completed' && !mockActivities[index].completed_at) {
      updatedActivity.completed_at = new Date().toISOString()
    }

    mockActivities[index] = updatedActivity
    return updatedActivity
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('activities')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating activity:', error)
    return null
  }

  return data as Activity
}

export async function deleteActivity(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockActivities.findIndex(a => a.id === id)
    if (index === -1) return false
    mockActivities.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('activities')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting activity:', error)
    return false
  }

  return true
}

// Get open tasks (for dashboard)
export async function getOpenTasks(userId?: string): Promise<Activity[]> {
  if (isDevMode) {
    let tasks = mockActivities.filter(a =>
      a.activity_type === 'task' &&
      (a.status === 'Open' || a.status === 'In Progress')
    )

    if (userId) {
      tasks = tasks.filter(t => t.assigned_to === userId)
    }

    return tasks.sort((a, b) => {
      // Sort by due date, null dates at the end
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    })
  }

  const supabase = await createClient()

  let query = supabase
    .from('activities')
    .select('*')
    .eq('activity_type', 'task')
    .in('status', ['Open', 'In Progress'])
    .order('due_date', { ascending: true, nullsFirst: false })

  if (userId) {
    query = query.eq('assigned_to', userId)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching open tasks:', error)
    return []
  }

  return data as Activity[]
}

export const ACTIVITY_TYPES: { value: ActivityType; label: string }[] = [
  { value: 'call', label: 'Call' },
  { value: 'email', label: 'Email' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'site_visit', label: 'Site Visit' },
  { value: 'note', label: 'Note' },
  { value: 'task', label: 'Task' },
  { value: 'sms', label: 'SMS' },
]

export const CALL_DIRECTIONS = ['inbound', 'outbound']

export const CALL_DISPOSITIONS = [
  'Connected',
  'Left Voicemail',
  'No Answer',
  'Busy',
  'Wrong Number',
]

export const TASK_STATUSES: TaskStatus[] = ['Open', 'In Progress', 'Completed', 'Deferred']

export const TASK_PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low']
