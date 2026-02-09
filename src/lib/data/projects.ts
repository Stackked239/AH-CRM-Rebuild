import { createClient } from '@/lib/supabase/server'
import type {
  Project,
  ProjectStatus,
  Opportunity,
  BidSheet,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  User,
  Account,
} from '@/types/database'

export interface ProjectsFilter {
  search?: string
  status?: ProjectStatus
  projectManagerId?: string
  accountId?: string
}

export interface ProjectsSort {
  column: keyof Project
  direction: 'asc' | 'desc'
}

// Contact summary for project relations
interface ContactSummary {
  id: string
  full_name: string
}

// Opportunity with partial relations for project
interface OpportunityWithRelations extends Omit<Opportunity, 'account' | 'primary_contact'> {
  account?: Account
  primary_contact?: ContactSummary
}

// Extended project type with relations
export interface ProjectWithRelations extends Omit<Project, 'opportunity' | 'bid_sheet' | 'project_manager'> {
  opportunity?: OpportunityWithRelations
  bid_sheet?: BidSheet
  project_manager?: User
}

// Summary type for list view
export interface ProjectSummary {
  id: string
  name: string
  status: ProjectStatus
  account_name: string | null
  proposal_price: number | null
  start_date: string | null
  target_end_date: string | null
  total_work_completed: number | null
  progress_pct: number
  project_manager_name: string | null
}

// Development mode mock data
const mockProjects: Project[] = [
  {
    id: 'p0000001-0000-0000-0000-000000000001',
    opportunity_id: 'o0000001-0000-0000-0000-000000000001',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    name: 'Johnson Residence - Window Restoration',
    status: 'In Progress',
    proposal_price: 45000,
    materials_budget: 12000,
    labor_budget: 28000,
    target_margin: 0.60,
    start_date: '2026-01-15',
    target_end_date: '2026-04-15',
    actual_end_date: null,
    total_budgeted_hrs: 480,
    total_actual_hrs: 156,
    total_carpentry_hrs: 48,
    total_work_completed: 14500,
    gross_margin: 0.58,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-02-03T14:30:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000002',
    opportunity_id: 'o0000001-0000-0000-0000-000000000002',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000002',
    name: 'Smith Estate - Full Restoration',
    status: 'Not Started',
    proposal_price: 125000,
    materials_budget: 35000,
    labor_budget: 75000,
    target_margin: 0.60,
    start_date: '2026-03-01',
    target_end_date: '2026-09-30',
    actual_end_date: null,
    total_budgeted_hrs: 1200,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000003',
    opportunity_id: 'o0000001-0000-0000-0000-000000000003',
    bid_sheet_id: null,
    name: 'Historic Downtown - Office Building',
    status: 'On Hold',
    proposal_price: 280000,
    materials_budget: 85000,
    labor_budget: 165000,
    target_margin: 0.60,
    start_date: '2026-01-20',
    target_end_date: '2026-12-15',
    actual_end_date: null,
    total_budgeted_hrs: 2800,
    total_actual_hrs: 320,
    total_carpentry_hrs: 85,
    total_work_completed: 28000,
    gross_margin: 0.55,
    project_manager_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-28T09:00:00Z',
    updated_at: '2026-01-28T11:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000004',
    opportunity_id: 'o0000001-0000-0000-0000-000000000004',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000004',
    name: 'Colonial Inn - Phase 1',
    status: 'Completed',
    proposal_price: 65000,
    materials_budget: 18000,
    labor_budget: 38000,
    target_margin: 0.60,
    start_date: '2025-10-01',
    target_end_date: '2025-12-31',
    actual_end_date: '2025-12-28',
    total_budgeted_hrs: 650,
    total_actual_hrs: 612,
    total_carpentry_hrs: 180,
    total_work_completed: 65000,
    gross_margin: 0.62,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-09-20T10:00:00Z',
    updated_at: '2025-12-28T16:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000005',
    opportunity_id: 'o0000001-0000-0000-0000-000000000005',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000005',
    name: 'Williams Historic Home - Queen Anne',
    status: 'Not Started',
    proposal_price: 85000,
    materials_budget: 24000,
    labor_budget: 48000,
    target_margin: 0.60,
    start_date: '2026-02-15',
    target_end_date: '2026-06-30',
    actual_end_date: null,
    total_budgeted_hrs: 720,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T10:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000006',
    opportunity_id: 'o0000001-0000-0000-0000-000000000009',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000006',
    name: 'Riverfront Hotel - Phase 1',
    status: 'In Progress',
    proposal_price: 156000,
    materials_budget: 42000,
    labor_budget: 92000,
    target_margin: 0.60,
    start_date: '2025-11-15',
    target_end_date: '2026-04-30',
    actual_end_date: null,
    total_budgeted_hrs: 1450,
    total_actual_hrs: 680,
    total_carpentry_hrs: 195,
    total_work_completed: 72500,
    gross_margin: 0.59,
    project_manager_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-11-10T09:00:00Z',
    updated_at: '2026-02-04T15:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000007',
    opportunity_id: 'o0000001-0000-0000-0000-000000000008',
    bid_sheet_id: null,
    name: 'First Methodist Church - Stained Glass',
    status: 'Not Started',
    proposal_price: 145000,
    materials_budget: 45000,
    labor_budget: 82000,
    target_margin: 0.60,
    start_date: '2026-06-01',
    target_end_date: '2026-12-15',
    actual_end_date: null,
    total_budgeted_hrs: 1380,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-15T11:00:00Z',
    updated_at: '2026-01-15T11:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000008',
    opportunity_id: 'o0000001-0000-0000-0000-000000000013',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000008',
    name: 'Heritage Courthouse Restoration',
    status: 'Not Started',
    proposal_price: 320000,
    materials_budget: 95000,
    labor_budget: 185000,
    target_margin: 0.60,
    start_date: '2026-05-01',
    target_end_date: '2027-03-31',
    actual_end_date: null,
    total_budgeted_hrs: 3200,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-25T10:00:00Z',
    updated_at: '2026-01-25T10:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000009',
    opportunity_id: 'o0000001-0000-0000-0000-000000000015',
    bid_sheet_id: null,
    name: 'Oakwood Academy - Main Building',
    status: 'Not Started',
    proposal_price: 178000,
    materials_budget: 52000,
    labor_budget: 105000,
    target_margin: 0.60,
    start_date: '2026-06-15',
    target_end_date: '2026-11-30',
    actual_end_date: null,
    total_budgeted_hrs: 1650,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-02-01T09:00:00Z',
    updated_at: '2026-02-01T09:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000010',
    opportunity_id: null,
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000010',
    name: 'Henderson Residence - Complete',
    status: 'Completed',
    proposal_price: 38000,
    materials_budget: 10000,
    labor_budget: 22000,
    target_margin: 0.60,
    start_date: '2025-07-01',
    target_end_date: '2025-09-15',
    actual_end_date: '2025-09-12',
    total_budgeted_hrs: 380,
    total_actual_hrs: 365,
    total_carpentry_hrs: 95,
    total_work_completed: 38000,
    gross_margin: 0.63,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-06-20T10:00:00Z',
    updated_at: '2025-09-12T16:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000011',
    opportunity_id: null,
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000011',
    name: 'Magnolia Inn - Shutters',
    status: 'Completed',
    proposal_price: 28500,
    materials_budget: 8500,
    labor_budget: 15000,
    target_margin: 0.60,
    start_date: '2025-08-15',
    target_end_date: '2025-10-31',
    actual_end_date: '2025-10-28',
    total_budgeted_hrs: 285,
    total_actual_hrs: 272,
    total_carpentry_hrs: 140,
    total_work_completed: 28500,
    gross_margin: 0.61,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-08-01T10:00:00Z',
    updated_at: '2025-10-28T15:00:00Z',
  },
  {
    id: 'p0000001-0000-0000-0000-000000000012',
    opportunity_id: null,
    bid_sheet_id: null,
    name: 'Baxter House - Emergency Repair',
    status: 'In Progress',
    proposal_price: 12500,
    materials_budget: 3500,
    labor_budget: 7500,
    target_margin: 0.55,
    start_date: '2026-02-01',
    target_end_date: '2026-02-28',
    actual_end_date: null,
    total_budgeted_hrs: 125,
    total_actual_hrs: 45,
    total_carpentry_hrs: 12,
    total_work_completed: 4800,
    gross_margin: 0.52,
    project_manager_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-28T14:00:00Z',
    updated_at: '2026-02-04T11:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// ============================================
// PROJECT CRUD OPERATIONS
// ============================================

export async function getProjects(
  filter?: ProjectsFilter,
  sort?: ProjectsSort
): Promise<ProjectSummary[]> {
  if (isDevMode) {
    let result = mockProjects.map(p => ({
      id: p.id,
      name: p.name,
      status: p.status,
      account_name: p.name.includes('Johnson') ? 'Johnson Family' :
                    p.name.includes('Smith') ? 'Smith Estate Trust' :
                    p.name.includes('Downtown') ? 'Historic Downtown LLC' :
                    'Colonial Inn Holdings',
      proposal_price: p.proposal_price,
      start_date: p.start_date,
      target_end_date: p.target_end_date,
      total_work_completed: p.total_work_completed,
      progress_pct: p.proposal_price ? Math.round(((p.total_work_completed || 0) / p.proposal_price) * 100) : 0,
      project_manager_name: 'Austin Warren',
    }))

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.account_name?.toLowerCase().includes(search)
      )
    }

    if (filter?.status) {
      result = result.filter(p => p.status === filter.status)
    }

    // Apply sorting
    if (sort) {
      result.sort((a, b) => {
        const aVal = a[sort.column as keyof ProjectSummary]
        const bVal = b[sort.column as keyof ProjectSummary]
        if (aVal === null || aVal === undefined) return 1
        if (bVal === null || bVal === undefined) return -1
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }

  const supabase = await createClient()

  let query = supabase
    .from('projects')
    .select(`
      id,
      name,
      status,
      proposal_price,
      start_date,
      target_end_date,
      total_work_completed,
      opportunity:opportunities (
        account:accounts (
          name
        )
      ),
      project_manager:users!projects_project_manager_id_fkey (
        full_name
      )
    `)

  if (filter?.search) {
    query = query.or(`name.ilike.%${filter.search}%`)
  }

  if (filter?.status) {
    query = query.eq('status', filter.status)
  }

  if (filter?.projectManagerId) {
    query = query.eq('project_manager_id', filter.projectManagerId)
  }

  if (sort) {
    query = query.order(sort.column, { ascending: sort.direction === 'asc' })
  } else {
    query = query.order('updated_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching projects:', error)
    return []
  }

  // Transform to ProjectSummary
  return (data || []).map((p: Record<string, unknown>) => ({
    id: p.id as string,
    name: p.name as string,
    status: p.status as ProjectStatus,
    account_name: (p.opportunity as { account?: { name?: string } })?.account?.name || null,
    proposal_price: p.proposal_price as number | null,
    start_date: p.start_date as string | null,
    target_end_date: p.target_end_date as string | null,
    total_work_completed: p.total_work_completed as number | null,
    progress_pct: (p.proposal_price as number)
      ? Math.round((((p.total_work_completed as number) || 0) / (p.proposal_price as number)) * 100)
      : 0,
    project_manager_name: (p.project_manager as { full_name?: string })?.full_name || null,
  }))
}

export async function getProject(id: string): Promise<ProjectWithRelations | null> {
  if (isDevMode) {
    const project = mockProjects.find(p => p.id === id)
    if (!project) return null

    // Add mock relations
    return {
      ...project,
      opportunity: {
        id: project.opportunity_id || project.id,
        name: project.name,
        account_id: 'a0000001-0000-0000-0000-000000000001',
        primary_contact_id: 'c0000001-0000-0000-0000-000000000001',
        contact_email: 'contact@example.com',
        description: null,
        stage_name: 'Closed Won',
        amount: project.proposal_price,
        probability: 1.0,
        close_date: project.start_date,
        type: null,
        next_step: null,
        lead_source: 'Website',
        opportunity_type: 'Residential',
        street: '123 Historic Ave',
        city_town: 'Orlando',
        state: 'FL',
        zip_code: '32801',
        lead_temperature: null,
        lead_in_budget_range: null,
        lead_in_services: null,
        lead_in_lead_source: null,
        internal_referral: null,
        referred_by: null,
        amount_weighted: project.proposal_price,
        commercial_milestone: null,
        confidence_tier: null,
        external_dependency: null,
        tier_weight: 0,
        tier_weighted_value: 0,
        knowify_job_id: null,
        preferred_contact_method_from_contact: null,
        last_stage_change_date: null,
        qualified_prospect_timestamp: null,
        rom_timestamp: null,
        proposal_sent_timestamp: null,
        lead_cold_timestamp: null,
        rom_day_counter: null,
        next_activity_date: null,
        last_activity_date: null,
        last_meaningful_activity: null,
        has_open_activity: false,
        has_overdue_task: false,
        days_since_milestone_change: null,
        owner_id: '00000000-0000-0000-0000-000000000002',
        created_by: '00000000-0000-0000-0000-000000000002',
        created_at: project.created_at,
        updated_at: project.updated_at,
        last_viewed_at: null,
        account: {
          id: 'a0000001-0000-0000-0000-000000000001',
          name: 'Johnson Family',
          type: 'Residential',
          shipping_street: '123 Historic Ave',
          shipping_city: 'Orlando',
          shipping_state: 'FL',
          shipping_postal_code: '32801',
          shipping_country: 'USA',
          phone: '(407) 555-1234',
          website: null,
          industry: null,
          number_of_employees: null,
          description: null,
          last_activity_date: null,
          owner_id: '00000000-0000-0000-0000-000000000002',
          created_by: '00000000-0000-0000-0000-000000000002',
          created_at: project.created_at,
          updated_at: project.updated_at,
          last_viewed_at: null,
        },
        primary_contact: {
          id: 'c0000001-0000-0000-0000-000000000001',
          full_name: 'John Johnson',
        },
      },
      project_manager: {
        id: '00000000-0000-0000-0000-000000000002',
        email: 'austin@example.com',
        full_name: 'Austin Warren',
        role: 'admin',
        avatar_url: null,
        phone: '(407) 555-0001',
        is_active: true,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      },
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      opportunity:opportunities (
        *,
        account:accounts (*),
        primary_contact:contacts (id, full_name)
      ),
      bid_sheet:bid_sheets (*),
      project_manager:users!projects_project_manager_id_fkey (*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching project:', error)
    return null
  }

  return data as ProjectWithRelations
}

export interface CreateProjectData {
  opportunity_id: string
  bid_sheet_id?: string
  name: string
  proposal_price?: number
  materials_budget?: number
  labor_budget?: number
  target_margin?: number
  start_date?: string
  target_end_date?: string
  project_manager_id?: string
}

export async function createProject(data: CreateProjectData): Promise<Project | null> {
  const newProject: Partial<Project> = {
    opportunity_id: data.opportunity_id,
    bid_sheet_id: data.bid_sheet_id || null,
    name: data.name,
    status: 'Not Started',
    proposal_price: data.proposal_price || null,
    materials_budget: data.materials_budget || null,
    labor_budget: data.labor_budget || null,
    target_margin: data.target_margin || 0.60,
    start_date: data.start_date || null,
    target_end_date: data.target_end_date || null,
    actual_end_date: null,
    total_budgeted_hrs: null,
    total_actual_hrs: 0,
    total_carpentry_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
    project_manager_id: data.project_manager_id || null,
  }

  if (isDevMode) {
    const project: Project = {
      ...newProject,
      id: crypto.randomUUID(),
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as Project
    mockProjects.push(project)
    return project
  }

  const supabase = await createClient()

  const { data: project, error } = await supabase
    .from('projects')
    .insert(newProject)
    .select()
    .single()

  if (error) {
    console.error('Error creating project:', error)
    return null
  }

  return project as Project
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
  if (isDevMode) {
    const index = mockProjects.findIndex(p => p.id === id)
    if (index === -1) return null
    mockProjects[index] = {
      ...mockProjects[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockProjects[index]
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating project:', error)
    return null
  }

  return data as Project
}

export async function updateProjectStatus(id: string, status: ProjectStatus): Promise<Project | null> {
  const updates: Partial<Project> = { status }

  // If completing, set actual end date
  if (status === 'Completed') {
    updates.actual_end_date = new Date().toISOString().split('T')[0]
  }

  return updateProject(id, updates)
}

export async function deleteProject(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockProjects.findIndex(p => p.id === id)
    if (index === -1) return false
    mockProjects.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting project:', error)
    return false
  }

  return true
}

// ============================================
// PROJECT STATISTICS
// ============================================

export interface ProjectMetrics {
  notStarted: number
  inProgress: number
  onHold: number
  completed: number
  totalValue: number
  completedValue: number
}

export async function getProjectMetrics(): Promise<ProjectMetrics> {
  if (isDevMode) {
    const notStarted = mockProjects.filter(p => p.status === 'Not Started').length
    const inProgress = mockProjects.filter(p => p.status === 'In Progress').length
    const onHold = mockProjects.filter(p => p.status === 'On Hold').length
    const completed = mockProjects.filter(p => p.status === 'Completed').length
    const totalValue = mockProjects.reduce((sum, p) => sum + (p.proposal_price || 0), 0)
    const completedValue = mockProjects
      .filter(p => p.status === 'Completed')
      .reduce((sum, p) => sum + (p.proposal_price || 0), 0)

    return { notStarted, inProgress, onHold, completed, totalValue, completedValue }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select('status, proposal_price')

  if (error) {
    console.error('Error fetching project metrics:', error)
    return { notStarted: 0, inProgress: 0, onHold: 0, completed: 0, totalValue: 0, completedValue: 0 }
  }

  const projects = data || []

  return {
    notStarted: projects.filter(p => p.status === 'Not Started').length,
    inProgress: projects.filter(p => p.status === 'In Progress').length,
    onHold: projects.filter(p => p.status === 'On Hold').length,
    completed: projects.filter(p => p.status === 'Completed').length,
    totalValue: projects.reduce((sum, p) => sum + (p.proposal_price || 0), 0),
    completedValue: projects
      .filter(p => p.status === 'Completed')
      .reduce((sum, p) => sum + (p.proposal_price || 0), 0),
  }
}

// ============================================
// BID SHEET LINE ITEMS FOR PROJECT
// ============================================

export async function getProjectWindows(projectId: string): Promise<BidSheetWindow[]> {
  const project = await getProject(projectId)
  if (!project?.bid_sheet_id) return []

  if (isDevMode) {
    // Return mock windows for the bid sheet
    return []
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('bid_sheet_windows')
    .select('*')
    .eq('bid_sheet_id', project.bid_sheet_id)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching project windows:', error)
    return []
  }

  return data as BidSheetWindow[]
}

export async function getProjectDoors(projectId: string): Promise<BidSheetDoor[]> {
  const project = await getProject(projectId)
  if (!project?.bid_sheet_id) return []

  if (isDevMode) {
    return []
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('bid_sheet_doors')
    .select('*')
    .eq('bid_sheet_id', project.bid_sheet_id)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching project doors:', error)
    return []
  }

  return data as BidSheetDoor[]
}

export async function getProjectShutters(projectId: string): Promise<BidSheetShutter[]> {
  const project = await getProject(projectId)
  if (!project?.bid_sheet_id) return []

  if (isDevMode) {
    return []
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('bid_sheet_shutters')
    .select('*')
    .eq('bid_sheet_id', project.bid_sheet_id)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching project shutters:', error)
    return []
  }

  return data as BidSheetShutter[]
}

// ============================================
// CONSTANTS
// ============================================

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Not Started',
  'In Progress',
  'On Hold',
  'Completed',
  'Cancelled',
]
