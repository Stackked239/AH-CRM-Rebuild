import { createClient } from '@/lib/supabase/server'
import type { OpportunityStage, ActivityType, ProjectStatus } from '@/types/database'
import { OPPORTUNITY_STAGES } from './opportunities'

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface PipelineByStage {
  stage: OpportunityStage
  count: number
  value: number
  weightedValue: number
}

export interface PipelineByOwner {
  ownerId: string
  ownerName: string
  count: number
  value: number
  weightedValue: number
}

export interface SalesPipelineReport {
  byStage: PipelineByStage[]
  byOwner: PipelineByOwner[]
  totals: {
    count: number
    value: number
    weightedValue: number
  }
}

export interface WinLossRecord {
  id: string
  name: string
  amount: number
  stage: OpportunityStage
  leadSource: string | null
  ownerName: string
  closedDate: string
  opportunityType: string
}

export interface WinLossReport {
  records: WinLossRecord[]
  summary: {
    totalWon: number
    totalLost: number
    wonValue: number
    lostValue: number
    winRate: number
    avgDealSize: number
  }
  bySource: {
    source: string
    won: number
    lost: number
    winRate: number
    wonValue: number
  }[]
}

export interface RevenueByPeriod {
  period: string
  revenue: number
  dealCount: number
}

export interface RevenueReport {
  byPeriod: RevenueByPeriod[]
  totals: {
    totalRevenue: number
    dealCount: number
    avgDealSize: number
  }
}

export interface ActivityByRep {
  repId: string
  repName: string
  calls: number
  emails: number
  meetings: number
  siteVisits: number
  tasks: number
  total: number
}

export interface ActivityReport {
  byRep: ActivityByRep[]
  byType: {
    type: ActivityType
    count: number
  }[]
  totals: {
    total: number
    calls: number
    emails: number
    meetings: number
    siteVisits: number
    tasks: number
  }
}

export interface LeadSourceConversion {
  source: string
  leads: number
  qualified: number
  proposals: number
  won: number
  lost: number
  conversionRate: number
  revenue: number
}

export interface LeadSourceReport {
  bySource: LeadSourceConversion[]
  totals: {
    totalLeads: number
    totalWon: number
    overallConversionRate: number
    totalRevenue: number
  }
}

export interface ProjectProfitability {
  id: string
  name: string
  status: ProjectStatus
  proposalPrice: number
  materialsBudget: number
  laborBudget: number
  totalBudget: number
  actualHours: number
  budgetedHours: number
  workCompleted: number
  grossMargin: number | null
  targetMargin: number
  variance: number
}

export interface ProjectProfitabilityReport {
  projects: ProjectProfitability[]
  summary: {
    totalProposalValue: number
    totalBudget: number
    avgMargin: number
    avgVariance: number
    onTrackCount: number
    atRiskCount: number
    overBudgetCount: number
  }
}

// ============================================
// MOCK DATA FOR DEV MODE
// ============================================

const mockUsers = [
  { id: '00000000-0000-0000-0000-000000000002', full_name: 'Austin Warren' },
  { id: '00000000-0000-0000-0000-000000000003', full_name: 'Sarah Johnson' },
  { id: '00000000-0000-0000-0000-000000000004', full_name: 'Mike Chen' },
]

const mockOpportunities = [
  {
    id: 'o1',
    name: 'Johnson Residence - Window Restoration',
    amount: 45000,
    amount_weighted: 27000,
    stage_name: 'Proposal Sent' as OpportunityStage,
    lead_source: 'Website',
    owner_id: '00000000-0000-0000-0000-000000000002',
    opportunity_type: 'Residential',
    close_date: '2026-01-28',
    created_at: '2026-01-14T08:00:00Z',
  },
  {
    id: 'o2',
    name: 'Smith Estate - Full Restoration',
    amount: 125000,
    amount_weighted: 50000,
    stage_name: 'ROM' as OpportunityStage,
    lead_source: 'Referral',
    owner_id: '00000000-0000-0000-0000-000000000002',
    opportunity_type: 'Residential',
    close_date: '2026-05-01',
    created_at: '2026-01-05T10:00:00Z',
  },
  {
    id: 'o3',
    name: 'Historic Downtown - Office Building',
    amount: 280000,
    amount_weighted: 56000,
    stage_name: 'Qualified Prospect' as OpportunityStage,
    lead_source: 'Trade Show',
    owner_id: '00000000-0000-0000-0000-000000000003',
    opportunity_type: 'Commercial',
    close_date: '2026-08-01',
    created_at: '2025-12-14T09:00:00Z',
  },
  {
    id: 'o4',
    name: 'Colonial Inn Restoration',
    amount: 165000,
    amount_weighted: 8250,
    stage_name: 'Lead - Cold' as OpportunityStage,
    lead_source: 'Website',
    owner_id: '00000000-0000-0000-0000-000000000003',
    opportunity_type: 'Commercial',
    close_date: '2026-10-01',
    created_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'o5',
    name: 'Heritage Home - Window Project',
    amount: 32000,
    amount_weighted: 32000,
    stage_name: 'Closed Won' as OpportunityStage,
    lead_source: 'Referral',
    owner_id: '00000000-0000-0000-0000-000000000002',
    opportunity_type: 'Residential',
    close_date: '2026-01-15',
    created_at: '2025-12-01T10:00:00Z',
  },
  {
    id: 'o6',
    name: 'Oak Street Residence',
    amount: 28000,
    amount_weighted: 28000,
    stage_name: 'Closed Won' as OpportunityStage,
    lead_source: 'Website',
    owner_id: '00000000-0000-0000-0000-000000000003',
    opportunity_type: 'Residential',
    close_date: '2026-01-20',
    created_at: '2025-11-15T10:00:00Z',
  },
  {
    id: 'o7',
    name: 'Maple Avenue Project',
    amount: 18000,
    amount_weighted: 0,
    stage_name: 'Closed Lost' as OpportunityStage,
    lead_source: 'Trade Show',
    owner_id: '00000000-0000-0000-0000-000000000004',
    opportunity_type: 'Residential',
    close_date: '2026-01-10',
    created_at: '2025-10-20T10:00:00Z',
  },
  {
    id: 'o8',
    name: 'Victorian Manor',
    amount: 95000,
    amount_weighted: 95000,
    stage_name: 'Closed Won' as OpportunityStage,
    lead_source: 'Referral',
    owner_id: '00000000-0000-0000-0000-000000000002',
    opportunity_type: 'Residential',
    close_date: '2025-12-15',
    created_at: '2025-09-01T10:00:00Z',
  },
]

const mockActivities = [
  { id: 'a1', activity_type: 'call' as ActivityType, created_by: '00000000-0000-0000-0000-000000000002', created_at: '2026-01-22T10:00:00Z' },
  { id: 'a2', activity_type: 'site_visit' as ActivityType, created_by: '00000000-0000-0000-0000-000000000002', created_at: '2026-01-24T14:00:00Z' },
  { id: 'a3', activity_type: 'email' as ActivityType, created_by: '00000000-0000-0000-0000-000000000002', created_at: '2026-01-28T09:00:00Z' },
  { id: 'a4', activity_type: 'task' as ActivityType, created_by: '00000000-0000-0000-0000-000000000002', created_at: '2026-01-28T14:30:00Z' },
  { id: 'a5', activity_type: 'meeting' as ActivityType, created_by: '00000000-0000-0000-0000-000000000002', created_at: '2026-01-15T10:00:00Z' },
  { id: 'a6', activity_type: 'call' as ActivityType, created_by: '00000000-0000-0000-0000-000000000003', created_at: '2026-01-05T14:00:00Z' },
  { id: 'a7', activity_type: 'email' as ActivityType, created_by: '00000000-0000-0000-0000-000000000003', created_at: '2026-01-10T11:00:00Z' },
  { id: 'a8', activity_type: 'meeting' as ActivityType, created_by: '00000000-0000-0000-0000-000000000003', created_at: '2026-01-20T10:00:00Z' },
  { id: 'a9', activity_type: 'call' as ActivityType, created_by: '00000000-0000-0000-0000-000000000004', created_at: '2026-01-18T09:00:00Z' },
  { id: 'a10', activity_type: 'site_visit' as ActivityType, created_by: '00000000-0000-0000-0000-000000000004', created_at: '2026-01-25T11:00:00Z' },
]

const mockProjects = [
  {
    id: 'p1',
    name: 'Johnson Residence - Window Restoration',
    status: 'In Progress' as ProjectStatus,
    proposal_price: 45000,
    materials_budget: 12000,
    labor_budget: 28000,
    target_margin: 0.60,
    total_budgeted_hrs: 480,
    total_actual_hrs: 156,
    total_work_completed: 14500,
    gross_margin: 0.58,
  },
  {
    id: 'p2',
    name: 'Smith Estate - Full Restoration',
    status: 'Not Started' as ProjectStatus,
    proposal_price: 125000,
    materials_budget: 35000,
    labor_budget: 75000,
    target_margin: 0.60,
    total_budgeted_hrs: 1200,
    total_actual_hrs: 0,
    total_work_completed: 0,
    gross_margin: null,
  },
  {
    id: 'p3',
    name: 'Historic Downtown - Office Building',
    status: 'On Hold' as ProjectStatus,
    proposal_price: 280000,
    materials_budget: 85000,
    labor_budget: 165000,
    target_margin: 0.60,
    total_budgeted_hrs: 2800,
    total_actual_hrs: 320,
    total_work_completed: 28000,
    gross_margin: 0.55,
  },
  {
    id: 'p4',
    name: 'Colonial Inn - Phase 1',
    status: 'Completed' as ProjectStatus,
    proposal_price: 65000,
    materials_budget: 18000,
    labor_budget: 38000,
    target_margin: 0.60,
    total_budgeted_hrs: 650,
    total_actual_hrs: 612,
    total_work_completed: 65000,
    gross_margin: 0.62,
  },
]

// ============================================
// SALES PIPELINE REPORT
// ============================================

export async function getSalesPipelineReport(): Promise<SalesPipelineReport> {
  if (isDevMode) {
    // Filter out closed opportunities for pipeline
    const pipelineOpps = mockOpportunities.filter(
      o => o.stage_name !== 'Closed Won' && o.stage_name !== 'Closed Lost'
    )

    const byStage: PipelineByStage[] = OPPORTUNITY_STAGES
      .filter(stage => stage !== 'Closed Won' && stage !== 'Closed Lost')
      .map(stage => {
        const stageOpps = pipelineOpps.filter(o => o.stage_name === stage)
        return {
          stage,
          count: stageOpps.length,
          value: stageOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
          weightedValue: stageOpps.reduce((sum, o) => sum + (o.amount_weighted || 0), 0),
        }
      })

    const byOwner: PipelineByOwner[] = mockUsers.map(user => {
      const userOpps = pipelineOpps.filter(o => o.owner_id === user.id)
      return {
        ownerId: user.id,
        ownerName: user.full_name,
        count: userOpps.length,
        value: userOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
        weightedValue: userOpps.reduce((sum, o) => sum + (o.amount_weighted || 0), 0),
      }
    }).filter(o => o.count > 0)

    return {
      byStage,
      byOwner,
      totals: {
        count: pipelineOpps.length,
        value: pipelineOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
        weightedValue: pipelineOpps.reduce((sum, o) => sum + (o.amount_weighted || 0), 0),
      },
    }
  }

  const supabase = await createClient()

  // Get all open opportunities with owner info
  const { data: opportunities, error } = await supabase
    .from('opportunities')
    .select(`
      id,
      name,
      amount,
      amount_weighted,
      tier_weighted_value,
      stage_name,
      opportunity_type,
      owner_id,
      owner:users!opportunities_owner_id_fkey(id, full_name)
    `)
    .not('stage_name', 'in', '("Closed Won","Closed Lost")')

  if (error) {
    console.error('Error fetching pipeline report:', error)
    return {
      byStage: [],
      byOwner: [],
      totals: { count: 0, value: 0, weightedValue: 0 },
    }
  }

  const opps = opportunities || []

  const byStage: PipelineByStage[] = OPPORTUNITY_STAGES
    .filter(stage => stage !== 'Closed Won' && stage !== 'Closed Lost')
    .map(stage => {
      const stageOpps = opps.filter(o => o.stage_name === stage)
      return {
        stage,
        count: stageOpps.length,
        value: stageOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
        weightedValue: stageOpps.reduce((sum, o) => {
          // Use tier_weighted_value for Commercial, amount_weighted for Residential
          if (o.opportunity_type === 'Commercial') {
            return sum + (o.tier_weighted_value || 0)
          }
          return sum + (o.amount_weighted || 0)
        }, 0),
      }
    })

  // Group by owner
  const ownerMap = new Map<string, { name: string; opps: typeof opps }>()
  opps.forEach(o => {
    if (!o.owner_id) return
    // Handle both single object and array returns from Supabase
    const ownerData = o.owner as unknown
    const ownerObj = Array.isArray(ownerData) ? ownerData[0] : ownerData
    const owner = ownerObj as { id: string; full_name: string } | null | undefined
    if (!ownerMap.has(o.owner_id)) {
      ownerMap.set(o.owner_id, {
        name: owner?.full_name || 'Unknown',
        opps: [],
      })
    }
    ownerMap.get(o.owner_id)!.opps.push(o)
  })

  const byOwner: PipelineByOwner[] = Array.from(ownerMap.entries()).map(([ownerId, data]) => ({
    ownerId,
    ownerName: data.name,
    count: data.opps.length,
    value: data.opps.reduce((sum, o) => sum + (o.amount || 0), 0),
    weightedValue: data.opps.reduce((sum, o) => {
      if (o.opportunity_type === 'Commercial') {
        return sum + (o.tier_weighted_value || 0)
      }
      return sum + (o.amount_weighted || 0)
    }, 0),
  }))

  return {
    byStage,
    byOwner,
    totals: {
      count: opps.length,
      value: opps.reduce((sum, o) => sum + (o.amount || 0), 0),
      weightedValue: opps.reduce((sum, o) => {
        if (o.opportunity_type === 'Commercial') {
          return sum + (o.tier_weighted_value || 0)
        }
        return sum + (o.amount_weighted || 0)
      }, 0),
    },
  }
}

// ============================================
// WIN/LOSS REPORT
// ============================================

export async function getWinLossReport(startDate?: string, endDate?: string): Promise<WinLossReport> {
  if (isDevMode) {
    let closedOpps = mockOpportunities.filter(
      o => o.stage_name === 'Closed Won' || o.stage_name === 'Closed Lost'
    )

    // Apply date filters
    if (startDate) {
      closedOpps = closedOpps.filter(o => o.close_date >= startDate)
    }
    if (endDate) {
      closedOpps = closedOpps.filter(o => o.close_date <= endDate)
    }

    const records: WinLossRecord[] = closedOpps.map(o => ({
      id: o.id,
      name: o.name,
      amount: o.amount || 0,
      stage: o.stage_name,
      leadSource: o.lead_source,
      ownerName: mockUsers.find(u => u.id === o.owner_id)?.full_name || 'Unknown',
      closedDate: o.close_date,
      opportunityType: o.opportunity_type,
    }))

    const won = closedOpps.filter(o => o.stage_name === 'Closed Won')
    const lost = closedOpps.filter(o => o.stage_name === 'Closed Lost')

    const wonValue = won.reduce((sum, o) => sum + (o.amount || 0), 0)
    const lostValue = lost.reduce((sum, o) => sum + (o.amount || 0), 0)

    // Group by lead source
    const sourceMap = new Map<string, { won: number; lost: number; wonValue: number }>()
    closedOpps.forEach(o => {
      const source = o.lead_source || 'Unknown'
      if (!sourceMap.has(source)) {
        sourceMap.set(source, { won: 0, lost: 0, wonValue: 0 })
      }
      const data = sourceMap.get(source)!
      if (o.stage_name === 'Closed Won') {
        data.won++
        data.wonValue += o.amount || 0
      } else {
        data.lost++
      }
    })

    const bySource = Array.from(sourceMap.entries()).map(([source, data]) => ({
      source,
      won: data.won,
      lost: data.lost,
      winRate: data.won + data.lost > 0 ? Math.round((data.won / (data.won + data.lost)) * 100) : 0,
      wonValue: data.wonValue,
    }))

    return {
      records,
      summary: {
        totalWon: won.length,
        totalLost: lost.length,
        wonValue,
        lostValue,
        winRate: won.length + lost.length > 0 ? Math.round((won.length / (won.length + lost.length)) * 100) : 0,
        avgDealSize: won.length > 0 ? Math.round(wonValue / won.length) : 0,
      },
      bySource,
    }
  }

  const supabase = await createClient()

  let query = supabase
    .from('opportunities')
    .select(`
      id,
      name,
      amount,
      stage_name,
      lead_source,
      opportunity_type,
      close_date,
      owner:users!opportunities_owner_id_fkey(full_name)
    `)
    .in('stage_name', ['Closed Won', 'Closed Lost'])

  if (startDate) {
    query = query.gte('close_date', startDate)
  }
  if (endDate) {
    query = query.lte('close_date', endDate)
  }

  const { data: opportunities, error } = await query.order('close_date', { ascending: false })

  if (error) {
    console.error('Error fetching win/loss report:', error)
    return {
      records: [],
      summary: { totalWon: 0, totalLost: 0, wonValue: 0, lostValue: 0, winRate: 0, avgDealSize: 0 },
      bySource: [],
    }
  }

  const opps = opportunities || []

  const records: WinLossRecord[] = opps.map(o => {
    // Handle both single object and array returns from Supabase
    const ownerData = o.owner as unknown
    const ownerObj = Array.isArray(ownerData) ? ownerData[0] : ownerData
    const owner = ownerObj as { full_name: string } | null | undefined

    return {
      id: o.id,
      name: o.name,
      amount: o.amount || 0,
      stage: o.stage_name as OpportunityStage,
      leadSource: o.lead_source,
      ownerName: owner?.full_name || 'Unknown',
      closedDate: o.close_date || '',
      opportunityType: o.opportunity_type,
    }
  })

  const won = opps.filter(o => o.stage_name === 'Closed Won')
  const lost = opps.filter(o => o.stage_name === 'Closed Lost')

  const wonValue = won.reduce((sum, o) => sum + (o.amount || 0), 0)
  const lostValue = lost.reduce((sum, o) => sum + (o.amount || 0), 0)

  // Group by lead source
  const sourceMap = new Map<string, { won: number; lost: number; wonValue: number }>()
  opps.forEach(o => {
    const source = o.lead_source || 'Unknown'
    if (!sourceMap.has(source)) {
      sourceMap.set(source, { won: 0, lost: 0, wonValue: 0 })
    }
    const data = sourceMap.get(source)!
    if (o.stage_name === 'Closed Won') {
      data.won++
      data.wonValue += o.amount || 0
    } else {
      data.lost++
    }
  })

  const bySource = Array.from(sourceMap.entries()).map(([source, data]) => ({
    source,
    won: data.won,
    lost: data.lost,
    winRate: data.won + data.lost > 0 ? Math.round((data.won / (data.won + data.lost)) * 100) : 0,
    wonValue: data.wonValue,
  }))

  return {
    records,
    summary: {
      totalWon: won.length,
      totalLost: lost.length,
      wonValue,
      lostValue,
      winRate: won.length + lost.length > 0 ? Math.round((won.length / (won.length + lost.length)) * 100) : 0,
      avgDealSize: won.length > 0 ? Math.round(wonValue / won.length) : 0,
    },
    bySource,
  }
}

// ============================================
// REVENUE REPORT
// ============================================

export async function getRevenueReport(startDate?: string, endDate?: string): Promise<RevenueReport> {
  if (isDevMode) {
    let wonOpps = mockOpportunities.filter(o => o.stage_name === 'Closed Won')

    if (startDate) {
      wonOpps = wonOpps.filter(o => o.close_date >= startDate)
    }
    if (endDate) {
      wonOpps = wonOpps.filter(o => o.close_date <= endDate)
    }

    // Group by month
    const monthMap = new Map<string, { revenue: number; count: number }>()
    wonOpps.forEach(o => {
      const month = o.close_date.substring(0, 7) // YYYY-MM
      if (!monthMap.has(month)) {
        monthMap.set(month, { revenue: 0, count: 0 })
      }
      const data = monthMap.get(month)!
      data.revenue += o.amount || 0
      data.count++
    })

    const byPeriod: RevenueByPeriod[] = Array.from(monthMap.entries())
      .map(([period, data]) => ({
        period,
        revenue: data.revenue,
        dealCount: data.count,
      }))
      .sort((a, b) => a.period.localeCompare(b.period))

    const totalRevenue = wonOpps.reduce((sum, o) => sum + (o.amount || 0), 0)

    return {
      byPeriod,
      totals: {
        totalRevenue,
        dealCount: wonOpps.length,
        avgDealSize: wonOpps.length > 0 ? Math.round(totalRevenue / wonOpps.length) : 0,
      },
    }
  }

  const supabase = await createClient()

  let query = supabase
    .from('opportunities')
    .select('id, amount, close_date')
    .eq('stage_name', 'Closed Won')

  if (startDate) {
    query = query.gte('close_date', startDate)
  }
  if (endDate) {
    query = query.lte('close_date', endDate)
  }

  const { data: opportunities, error } = await query.order('close_date', { ascending: true })

  if (error) {
    console.error('Error fetching revenue report:', error)
    return {
      byPeriod: [],
      totals: { totalRevenue: 0, dealCount: 0, avgDealSize: 0 },
    }
  }

  const opps = opportunities || []

  // Group by month
  const monthMap = new Map<string, { revenue: number; count: number }>()
  opps.forEach(o => {
    if (!o.close_date) return
    const month = o.close_date.substring(0, 7)
    if (!monthMap.has(month)) {
      monthMap.set(month, { revenue: 0, count: 0 })
    }
    const data = monthMap.get(month)!
    data.revenue += o.amount || 0
    data.count++
  })

  const byPeriod: RevenueByPeriod[] = Array.from(monthMap.entries())
    .map(([period, data]) => ({
      period,
      revenue: data.revenue,
      dealCount: data.count,
    }))
    .sort((a, b) => a.period.localeCompare(b.period))

  const totalRevenue = opps.reduce((sum, o) => sum + (o.amount || 0), 0)

  return {
    byPeriod,
    totals: {
      totalRevenue,
      dealCount: opps.length,
      avgDealSize: opps.length > 0 ? Math.round(totalRevenue / opps.length) : 0,
    },
  }
}

// ============================================
// ACTIVITY REPORT
// ============================================

export async function getActivityReport(startDate?: string, endDate?: string): Promise<ActivityReport> {
  if (isDevMode) {
    let activities = [...mockActivities]

    if (startDate) {
      activities = activities.filter(a => a.created_at >= startDate)
    }
    if (endDate) {
      activities = activities.filter(a => a.created_at <= endDate)
    }

    // Group by rep
    const repMap = new Map<string, { calls: number; emails: number; meetings: number; siteVisits: number; tasks: number }>()
    mockUsers.forEach(u => {
      repMap.set(u.id, { calls: 0, emails: 0, meetings: 0, siteVisits: 0, tasks: 0 })
    })

    activities.forEach(a => {
      const data = repMap.get(a.created_by)
      if (!data) return
      switch (a.activity_type) {
        case 'call': data.calls++; break
        case 'email': data.emails++; break
        case 'meeting': data.meetings++; break
        case 'site_visit': data.siteVisits++; break
        case 'task': data.tasks++; break
      }
    })

    const byRep: ActivityByRep[] = mockUsers.map(u => {
      const data = repMap.get(u.id)!
      return {
        repId: u.id,
        repName: u.full_name,
        calls: data.calls,
        emails: data.emails,
        meetings: data.meetings,
        siteVisits: data.siteVisits,
        tasks: data.tasks,
        total: data.calls + data.emails + data.meetings + data.siteVisits + data.tasks,
      }
    }).filter(r => r.total > 0)

    // Group by type
    const typeMap = new Map<ActivityType, number>()
    activities.forEach(a => {
      typeMap.set(a.activity_type, (typeMap.get(a.activity_type) || 0) + 1)
    })

    const byType = Array.from(typeMap.entries()).map(([type, count]) => ({ type, count }))

    const totals = {
      total: activities.length,
      calls: activities.filter(a => a.activity_type === 'call').length,
      emails: activities.filter(a => a.activity_type === 'email').length,
      meetings: activities.filter(a => a.activity_type === 'meeting').length,
      siteVisits: activities.filter(a => a.activity_type === 'site_visit').length,
      tasks: activities.filter(a => a.activity_type === 'task').length,
    }

    return { byRep, byType, totals }
  }

  const supabase = await createClient()

  let query = supabase
    .from('activities')
    .select(`
      id,
      activity_type,
      created_by,
      created_at,
      creator:users!activities_created_by_fkey(id, full_name)
    `)

  if (startDate) {
    query = query.gte('created_at', startDate)
  }
  if (endDate) {
    query = query.lte('created_at', endDate)
  }

  const { data: activities, error } = await query

  if (error) {
    console.error('Error fetching activity report:', error)
    return {
      byRep: [],
      byType: [],
      totals: { total: 0, calls: 0, emails: 0, meetings: 0, siteVisits: 0, tasks: 0 },
    }
  }

  const acts = activities || []

  // Group by rep
  const repMap = new Map<string, { name: string; calls: number; emails: number; meetings: number; siteVisits: number; tasks: number }>()
  acts.forEach(a => {
    if (!a.created_by) return
    // Handle both single object and array returns from Supabase
    const creatorData = a.creator as unknown
    const creatorObj = Array.isArray(creatorData) ? creatorData[0] : creatorData
    const creator = creatorObj as { id: string; full_name: string } | null | undefined
    if (!repMap.has(a.created_by)) {
      repMap.set(a.created_by, { name: creator?.full_name || 'Unknown', calls: 0, emails: 0, meetings: 0, siteVisits: 0, tasks: 0 })
    }
    const data = repMap.get(a.created_by)!
    switch (a.activity_type) {
      case 'call': data.calls++; break
      case 'email': data.emails++; break
      case 'meeting': data.meetings++; break
      case 'site_visit': data.siteVisits++; break
      case 'task': data.tasks++; break
    }
  })

  const byRep: ActivityByRep[] = Array.from(repMap.entries()).map(([repId, data]) => ({
    repId,
    repName: data.name,
    calls: data.calls,
    emails: data.emails,
    meetings: data.meetings,
    siteVisits: data.siteVisits,
    tasks: data.tasks,
    total: data.calls + data.emails + data.meetings + data.siteVisits + data.tasks,
  }))

  // Group by type
  const typeMap = new Map<ActivityType, number>()
  acts.forEach(a => {
    typeMap.set(a.activity_type as ActivityType, (typeMap.get(a.activity_type as ActivityType) || 0) + 1)
  })

  const byType = Array.from(typeMap.entries()).map(([type, count]) => ({ type, count }))

  const totals = {
    total: acts.length,
    calls: acts.filter(a => a.activity_type === 'call').length,
    emails: acts.filter(a => a.activity_type === 'email').length,
    meetings: acts.filter(a => a.activity_type === 'meeting').length,
    siteVisits: acts.filter(a => a.activity_type === 'site_visit').length,
    tasks: acts.filter(a => a.activity_type === 'task').length,
  }

  return { byRep, byType, totals }
}

// ============================================
// LEAD SOURCE REPORT
// ============================================

export async function getLeadSourceReport(): Promise<LeadSourceReport> {
  if (isDevMode) {
    const sourceMap = new Map<string, { leads: number; qualified: number; proposals: number; won: number; lost: number; revenue: number }>()

    mockOpportunities.forEach(o => {
      const source = o.lead_source || 'Unknown'
      if (!sourceMap.has(source)) {
        sourceMap.set(source, { leads: 0, qualified: 0, proposals: 0, won: 0, lost: 0, revenue: 0 })
      }
      const data = sourceMap.get(source)!
      data.leads++

      if (o.stage_name === 'Qualified Prospect' || o.stage_name === 'ROM' || o.stage_name === 'Proposal Sent' || o.stage_name === 'Closed Won') {
        data.qualified++
      }
      if (o.stage_name === 'Proposal Sent' || o.stage_name === 'Closed Won') {
        data.proposals++
      }
      if (o.stage_name === 'Closed Won') {
        data.won++
        data.revenue += o.amount || 0
      }
      if (o.stage_name === 'Closed Lost') {
        data.lost++
      }
    })

    const bySource: LeadSourceConversion[] = Array.from(sourceMap.entries()).map(([source, data]) => ({
      source,
      leads: data.leads,
      qualified: data.qualified,
      proposals: data.proposals,
      won: data.won,
      lost: data.lost,
      conversionRate: data.leads > 0 ? Math.round((data.won / data.leads) * 100) : 0,
      revenue: data.revenue,
    }))

    const totals = {
      totalLeads: mockOpportunities.length,
      totalWon: mockOpportunities.filter(o => o.stage_name === 'Closed Won').length,
      overallConversionRate: mockOpportunities.length > 0
        ? Math.round((mockOpportunities.filter(o => o.stage_name === 'Closed Won').length / mockOpportunities.length) * 100)
        : 0,
      totalRevenue: mockOpportunities.filter(o => o.stage_name === 'Closed Won').reduce((sum, o) => sum + (o.amount || 0), 0),
    }

    return { bySource, totals }
  }

  const supabase = await createClient()

  const { data: opportunities, error } = await supabase
    .from('opportunities')
    .select('id, stage_name, lead_source, amount')

  if (error) {
    console.error('Error fetching lead source report:', error)
    return {
      bySource: [],
      totals: { totalLeads: 0, totalWon: 0, overallConversionRate: 0, totalRevenue: 0 },
    }
  }

  const opps = opportunities || []

  const sourceMap = new Map<string, { leads: number; qualified: number; proposals: number; won: number; lost: number; revenue: number }>()

  opps.forEach(o => {
    const source = o.lead_source || 'Unknown'
    if (!sourceMap.has(source)) {
      sourceMap.set(source, { leads: 0, qualified: 0, proposals: 0, won: 0, lost: 0, revenue: 0 })
    }
    const data = sourceMap.get(source)!
    data.leads++

    if (['Qualified Prospect', 'ROM', 'Proposal Sent', 'Closed Won'].includes(o.stage_name)) {
      data.qualified++
    }
    if (['Proposal Sent', 'Closed Won'].includes(o.stage_name)) {
      data.proposals++
    }
    if (o.stage_name === 'Closed Won') {
      data.won++
      data.revenue += o.amount || 0
    }
    if (o.stage_name === 'Closed Lost') {
      data.lost++
    }
  })

  const bySource: LeadSourceConversion[] = Array.from(sourceMap.entries()).map(([source, data]) => ({
    source,
    leads: data.leads,
    qualified: data.qualified,
    proposals: data.proposals,
    won: data.won,
    lost: data.lost,
    conversionRate: data.leads > 0 ? Math.round((data.won / data.leads) * 100) : 0,
    revenue: data.revenue,
  }))

  const totalWon = opps.filter(o => o.stage_name === 'Closed Won').length

  const totals = {
    totalLeads: opps.length,
    totalWon,
    overallConversionRate: opps.length > 0 ? Math.round((totalWon / opps.length) * 100) : 0,
    totalRevenue: opps.filter(o => o.stage_name === 'Closed Won').reduce((sum, o) => sum + (o.amount || 0), 0),
  }

  return { bySource, totals }
}

// ============================================
// PROJECT PROFITABILITY REPORT
// ============================================

export async function getProjectProfitabilityReport(): Promise<ProjectProfitabilityReport> {
  if (isDevMode) {
    const projects: ProjectProfitability[] = mockProjects.map(p => {
      const totalBudget = (p.materials_budget || 0) + (p.labor_budget || 0)
      const variance = p.gross_margin !== null && p.target_margin
        ? (p.gross_margin - p.target_margin) * 100
        : 0

      return {
        id: p.id,
        name: p.name,
        status: p.status,
        proposalPrice: p.proposal_price || 0,
        materialsBudget: p.materials_budget || 0,
        laborBudget: p.labor_budget || 0,
        totalBudget,
        actualHours: p.total_actual_hrs || 0,
        budgetedHours: p.total_budgeted_hrs || 0,
        workCompleted: p.total_work_completed || 0,
        grossMargin: p.gross_margin,
        targetMargin: p.target_margin,
        variance,
      }
    })

    const activeProjects = projects.filter(p => p.status === 'In Progress' || p.status === 'Completed')

    const projectsWithMargin = activeProjects.filter(p => p.grossMargin !== null)
    const avgMargin = projectsWithMargin.length > 0
      ? projectsWithMargin.reduce((sum, p) => sum + (p.grossMargin || 0), 0) / projectsWithMargin.length
      : 0

    const avgVariance = projectsWithMargin.length > 0
      ? projectsWithMargin.reduce((sum, p) => sum + p.variance, 0) / projectsWithMargin.length
      : 0

    return {
      projects,
      summary: {
        totalProposalValue: projects.reduce((sum, p) => sum + p.proposalPrice, 0),
        totalBudget: projects.reduce((sum, p) => sum + p.totalBudget, 0),
        avgMargin: Math.round(avgMargin * 100),
        avgVariance: Math.round(avgVariance * 10) / 10,
        onTrackCount: projects.filter(p => p.variance >= 0).length,
        atRiskCount: projects.filter(p => p.variance < 0 && p.variance >= -5).length,
        overBudgetCount: projects.filter(p => p.variance < -5).length,
      },
    }
  }

  const supabase = await createClient()

  const { data: projectsData, error } = await supabase
    .from('projects')
    .select(`
      id,
      name,
      status,
      proposal_price,
      materials_budget,
      labor_budget,
      total_budgeted_hrs,
      total_actual_hrs,
      total_work_completed,
      gross_margin,
      target_margin
    `)

  if (error) {
    console.error('Error fetching project profitability report:', error)
    return {
      projects: [],
      summary: { totalProposalValue: 0, totalBudget: 0, avgMargin: 0, avgVariance: 0, onTrackCount: 0, atRiskCount: 0, overBudgetCount: 0 },
    }
  }

  const projects: ProjectProfitability[] = (projectsData || []).map(p => {
    const totalBudget = (p.materials_budget || 0) + (p.labor_budget || 0)
    const variance = p.gross_margin !== null && p.target_margin
      ? (p.gross_margin - p.target_margin) * 100
      : 0

    return {
      id: p.id,
      name: p.name,
      status: p.status as ProjectStatus,
      proposalPrice: p.proposal_price || 0,
      materialsBudget: p.materials_budget || 0,
      laborBudget: p.labor_budget || 0,
      totalBudget,
      actualHours: p.total_actual_hrs || 0,
      budgetedHours: p.total_budgeted_hrs || 0,
      workCompleted: p.total_work_completed || 0,
      grossMargin: p.gross_margin,
      targetMargin: p.target_margin || 0.60,
      variance,
    }
  })

  const activeProjects = projects.filter(p => p.status === 'In Progress' || p.status === 'Completed')

  const projectsWithMargin = activeProjects.filter(p => p.grossMargin !== null)
  const avgMargin = projectsWithMargin.length > 0
    ? projectsWithMargin.reduce((sum, p) => sum + (p.grossMargin || 0), 0) / projectsWithMargin.length
    : 0

  const avgVariance = projectsWithMargin.length > 0
    ? projectsWithMargin.reduce((sum, p) => sum + p.variance, 0) / projectsWithMargin.length
    : 0

  return {
    projects,
    summary: {
      totalProposalValue: projects.reduce((sum, p) => sum + p.proposalPrice, 0),
      totalBudget: projects.reduce((sum, p) => sum + p.totalBudget, 0),
      avgMargin: Math.round(avgMargin * 100),
      avgVariance: Math.round(avgVariance * 10) / 10,
      onTrackCount: projects.filter(p => p.variance >= 0).length,
      atRiskCount: projects.filter(p => p.variance < 0 && p.variance >= -5).length,
      overBudgetCount: projects.filter(p => p.variance < -5).length,
    },
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `$${Math.round(value / 1000)}K`
  }
  return `$${value.toLocaleString()}`
}

export function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  const date = new Date(parseInt(year), parseInt(month) - 1)
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export function exportToCSV(data: Record<string, unknown>[], filename: string): string {
  if (data.length === 0) return ''

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header]
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value ?? ''
      }).join(',')
    ),
  ].join('\n')

  return csvContent
}
