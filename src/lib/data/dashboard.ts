import { createClient } from '@/lib/supabase/server'
import type { OpportunityStage, Activity, Opportunity } from '@/types/database'
import { getOpportunities, OPPORTUNITY_STAGES } from './opportunities'
import { getActivities, getOpenTasks } from './activities'
import { getBidSheets } from './bid-sheets'
import { getProjects } from './projects'

export interface DashboardMetrics {
  totalPipelineValue: number
  monthlyRevenue: number
  activeProjects: number
  pendingProposals: number
  conversionRate: number
  openOpportunities: number
}

export interface RecentActivity {
  id: string
  type: Activity['activity_type']
  subject: string
  description: string | null
  relatedToType: Activity['related_to_type']
  relatedToId: string
  relatedToName: string | null
  createdAt: string
  amount: number | null
}

export interface UpcomingTask {
  id: string
  subject: string
  dueDate: string
  priority: Activity['priority']
  relatedToType: Activity['related_to_type']
  relatedToId: string
  relatedToName: string | null
}

export interface OpportunityByStage {
  stage: OpportunityStage
  count: number
  value: number
}

export interface DashboardData {
  metrics: DashboardMetrics
  recentActivities: RecentActivity[]
  upcomingTasks: UpcomingTask[]
  opportunitiesByStage: OpportunityByStage[]
}

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

/**
 * Get dashboard metrics including pipeline value, monthly revenue, etc.
 */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  if (isDevMode) {
    // Use mock data from the existing data functions
    const opportunities = await getOpportunities()
    const projects = await getProjects()
    const bidSheets = await getBidSheets()

    // Calculate open opportunities (not Closed Won or Closed Lost)
    const openOpportunities = opportunities.filter(
      o => o.stage_name !== 'Closed Won' && o.stage_name !== 'Closed Lost'
    )

    // Total pipeline value: sum of amounts from open opportunities
    const totalPipelineValue = openOpportunities.reduce(
      (sum, o) => sum + (o.amount || 0),
      0
    )

    // Monthly revenue: sum of won opportunities this month
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const wonThisMonth = opportunities.filter(o => {
      if (o.stage_name !== 'Closed Won') return false
      // In mock data, check if the opportunity was updated this month (proxy for close date)
      const updated = new Date(o.updated_at)
      return updated >= startOfMonth
    })
    const monthlyRevenue = wonThisMonth.reduce((sum, o) => sum + (o.amount || 0), 0)

    // Active projects: count of in-progress projects
    const activeProjects = projects.filter(p => p.status === 'In Progress').length

    // Pending proposals: count of bid sheets in 'sent' status
    const pendingProposals = bidSheets.filter(b => b.status === 'sent').length

    // Conversion rate: won / (won + lost) percentage
    const wonCount = opportunities.filter(o => o.stage_name === 'Closed Won').length
    const lostCount = opportunities.filter(o => o.stage_name === 'Closed Lost').length
    const totalClosed = wonCount + lostCount
    const conversionRate = totalClosed > 0 ? Math.round((wonCount / totalClosed) * 100) : 0

    return {
      totalPipelineValue,
      monthlyRevenue,
      activeProjects,
      pendingProposals,
      conversionRate,
      openOpportunities: openOpportunities.length,
    }
  }

  const supabase = await createClient()

  // Get all opportunities for calculations
  const { data: opportunities, error: oppError } = await supabase
    .from('opportunities')
    .select('id, amount, stage_name, updated_at')

  if (oppError) {
    console.error('Error fetching opportunities for dashboard:', oppError)
    return {
      totalPipelineValue: 0,
      monthlyRevenue: 0,
      activeProjects: 0,
      pendingProposals: 0,
      conversionRate: 0,
      openOpportunities: 0,
    }
  }

  const opps = opportunities || []

  // Open opportunities
  const openOpps = opps.filter(
    o => o.stage_name !== 'Closed Won' && o.stage_name !== 'Closed Lost'
  )

  // Total pipeline value
  const totalPipelineValue = openOpps.reduce((sum, o) => sum + (o.amount || 0), 0)

  // Monthly revenue (won this month)
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const wonThisMonth = opps.filter(o => {
    if (o.stage_name !== 'Closed Won') return false
    const updated = new Date(o.updated_at)
    return updated >= startOfMonth
  })
  const monthlyRevenue = wonThisMonth.reduce((sum, o) => sum + (o.amount || 0), 0)

  // Active projects count
  const { count: activeProjects } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'In Progress')

  // Pending proposals count
  const { count: pendingProposals } = await supabase
    .from('bid_sheets')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'sent')

  // Conversion rate
  const wonCount = opps.filter(o => o.stage_name === 'Closed Won').length
  const lostCount = opps.filter(o => o.stage_name === 'Closed Lost').length
  const totalClosed = wonCount + lostCount
  const conversionRate = totalClosed > 0 ? Math.round((wonCount / totalClosed) * 100) : 0

  return {
    totalPipelineValue,
    monthlyRevenue,
    activeProjects: activeProjects || 0,
    pendingProposals: pendingProposals || 0,
    conversionRate,
    openOpportunities: openOpps.length,
  }
}

/**
 * Get recent activities for the dashboard feed
 */
export async function getRecentActivities(limit: number = 10): Promise<RecentActivity[]> {
  if (isDevMode) {
    const activities = await getActivities()
    const opportunities = await getOpportunities()

    // Create a map of opportunity IDs to names
    const oppMap = new Map(opportunities.map(o => [o.id, o]))

    return activities.slice(0, limit).map(activity => {
      const opp = activity.related_to_type === 'opportunity'
        ? oppMap.get(activity.related_to_id)
        : null

      return {
        id: activity.id,
        type: activity.activity_type,
        subject: activity.subject || 'No subject',
        description: activity.description,
        relatedToType: activity.related_to_type,
        relatedToId: activity.related_to_id,
        relatedToName: opp?.name || null,
        createdAt: activity.created_at,
        amount: opp?.amount || null,
      }
    })
  }

  const supabase = await createClient()

  const { data: activities, error } = await supabase
    .from('activities')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching recent activities:', error)
    return []
  }

  // Get related opportunity names
  const oppIds = activities
    .filter(a => a.related_to_type === 'opportunity')
    .map(a => a.related_to_id)

  let oppMap = new Map<string, Opportunity>()

  if (oppIds.length > 0) {
    const { data: opps } = await supabase
      .from('opportunities')
      .select('id, name, amount')
      .in('id', oppIds)

    if (opps) {
      oppMap = new Map(opps.map(o => [o.id, o as Opportunity]))
    }
  }

  return activities.map(activity => {
    const opp = activity.related_to_type === 'opportunity'
      ? oppMap.get(activity.related_to_id)
      : null

    return {
      id: activity.id,
      type: activity.activity_type,
      subject: activity.subject || 'No subject',
      description: activity.description,
      relatedToType: activity.related_to_type,
      relatedToId: activity.related_to_id,
      relatedToName: opp?.name || null,
      createdAt: activity.created_at,
      amount: opp?.amount || null,
    }
  })
}

/**
 * Get upcoming tasks with future due dates
 */
export async function getUpcomingTasks(limit: number = 10): Promise<UpcomingTask[]> {
  if (isDevMode) {
    const tasks = await getOpenTasks()
    const opportunities = await getOpportunities()

    const oppMap = new Map(opportunities.map(o => [o.id, o]))

    // Filter to only tasks with due dates and sort by due date
    const upcomingTasks = tasks
      .filter(t => t.due_date)
      .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
      .slice(0, limit)

    return upcomingTasks.map(task => {
      const opp = task.related_to_type === 'opportunity'
        ? oppMap.get(task.related_to_id)
        : null

      return {
        id: task.id,
        subject: task.subject || 'No subject',
        dueDate: task.due_date!,
        priority: task.priority,
        relatedToType: task.related_to_type,
        relatedToId: task.related_to_id,
        relatedToName: opp?.name || null,
      }
    })
  }

  const supabase = await createClient()

  const { data: tasks, error } = await supabase
    .from('activities')
    .select('*')
    .eq('activity_type', 'task')
    .in('status', ['Open', 'In Progress'])
    .not('due_date', 'is', null)
    .order('due_date', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Error fetching upcoming tasks:', error)
    return []
  }

  // Get related opportunity names
  const oppIds = tasks
    .filter(t => t.related_to_type === 'opportunity')
    .map(t => t.related_to_id)

  let oppMap = new Map<string, Opportunity>()

  if (oppIds.length > 0) {
    const { data: opps } = await supabase
      .from('opportunities')
      .select('id, name')
      .in('id', oppIds)

    if (opps) {
      oppMap = new Map(opps.map(o => [o.id, o as Opportunity]))
    }
  }

  return tasks.map(task => {
    const opp = task.related_to_type === 'opportunity'
      ? oppMap.get(task.related_to_id)
      : null

    return {
      id: task.id,
      subject: task.subject || 'No subject',
      dueDate: task.due_date!,
      priority: task.priority,
      relatedToType: task.related_to_type,
      relatedToId: task.related_to_id,
      relatedToName: opp?.name || null,
    }
  })
}

/**
 * Get opportunities grouped by stage with counts and values
 */
export async function getOpportunitiesByStage(): Promise<OpportunityByStage[]> {
  if (isDevMode) {
    const opportunities = await getOpportunities()

    return OPPORTUNITY_STAGES.map(stage => {
      const stageOpps = opportunities.filter(o => o.stage_name === stage)
      return {
        stage,
        count: stageOpps.length,
        value: stageOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
      }
    })
  }

  const supabase = await createClient()

  const { data: opportunities, error } = await supabase
    .from('opportunities')
    .select('stage_name, amount')

  if (error) {
    console.error('Error fetching opportunities by stage:', error)
    return OPPORTUNITY_STAGES.map(stage => ({ stage, count: 0, value: 0 }))
  }

  return OPPORTUNITY_STAGES.map(stage => {
    const stageOpps = (opportunities || []).filter(o => o.stage_name === stage)
    return {
      stage,
      count: stageOpps.length,
      value: stageOpps.reduce((sum, o) => sum + (o.amount || 0), 0),
    }
  })
}

/**
 * Get all dashboard data in a single call
 */
export async function getDashboardData(): Promise<DashboardData> {
  const [metrics, recentActivities, upcomingTasks, opportunitiesByStage] = await Promise.all([
    getDashboardMetrics(),
    getRecentActivities(10),
    getUpcomingTasks(5),
    getOpportunitiesByStage(),
  ])

  return {
    metrics,
    recentActivities,
    upcomingTasks,
    opportunitiesByStage,
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`
  }
  return `$${value.toLocaleString()}`
}

/**
 * Format date relative to today
 */
export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = date.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    const absDays = Math.abs(diffDays)
    if (absDays === 0) return 'Today'
    if (absDays === 1) return 'Yesterday'
    if (absDays < 7) return `${absDays} days ago`
    return date.toLocaleDateString()
  }

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays < 7) return `In ${diffDays} days`
  return date.toLocaleDateString()
}

/**
 * Get activity type display info
 */
export function getActivityTypeInfo(type: Activity['activity_type']): { label: string; color: string } {
  const typeMap: Record<Activity['activity_type'], { label: string; color: string }> = {
    call: { label: 'Call', color: 'bg-blue-100 text-blue-800' },
    email: { label: 'Email', color: 'bg-green-100 text-green-800' },
    meeting: { label: 'Meeting', color: 'bg-purple-100 text-purple-800' },
    site_visit: { label: 'Site Visit', color: 'bg-orange-100 text-orange-800' },
    note: { label: 'Note', color: 'bg-gray-100 text-gray-800' },
    task: { label: 'Task', color: 'bg-yellow-100 text-yellow-800' },
    sms: { label: 'SMS', color: 'bg-indigo-100 text-indigo-800' },
  }
  return typeMap[type] || { label: type, color: 'bg-gray-100 text-gray-800' }
}
