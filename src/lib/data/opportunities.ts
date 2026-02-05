import { createClient } from '@/lib/supabase/server'
import type { Opportunity, OpportunityStage, OpportunityType, LeadTemperature, CommercialMilestone, ConfidenceTier } from '@/types/database'
import { getStageProbability, getTierWeight } from '@/lib/utils'

export interface OpportunitiesFilter {
  search?: string
  accountId?: string
  ownerId?: string
  opportunityType?: OpportunityType
  stageName?: OpportunityStage
  commercialMilestone?: CommercialMilestone
  confidenceTier?: ConfidenceTier
}

export interface OpportunitiesSort {
  column: keyof Opportunity
  direction: 'asc' | 'desc'
}

// Development mode mock data
const mockOpportunities: Opportunity[] = [
  {
    id: 'o0000001-0000-0000-0000-000000000001',
    name: 'Johnson Residence - Window Restoration',
    account_id: 'a0000001-0000-0000-0000-000000000001',
    primary_contact_id: 'c0000001-0000-0000-0000-000000000001',
    contact_email: 'john@johnson.com',
    description: '12 double-hung windows requiring full restoration including lead paint remediation',
    stage_name: 'Proposal Sent',
    amount: 45000,
    probability: 0.60,
    close_date: '2026-03-15',
    type: null,
    next_step: 'Follow up on proposal',
    lead_source: 'Website',
    opportunity_type: 'Residential',
    street: '123 Historic Ave',
    city_town: 'Orlando',
    state: 'FL',
    zip_code: '32801',
    lead_temperature: 'Hot',
    lead_in_budget_range: true,
    lead_in_services: 'Window Restoration',
    lead_in_lead_source: 'Website',
    internal_referral: null,
    referred_by: null,
    amount_weighted: 27000,
    commercial_milestone: null,
    confidence_tier: null,
    external_dependency: 'None',
    tier_weight: 0,
    tier_weighted_value: 0,
    knowify_job_id: null,
    preferred_contact_method_from_contact: 'Email',
    last_stage_change_date: '2026-01-28T10:00:00Z',
    qualified_prospect_timestamp: '2026-01-20T10:00:00Z',
    rom_timestamp: '2026-01-25T10:00:00Z',
    proposal_sent_timestamp: '2026-01-28T10:00:00Z',
    lead_cold_timestamp: '2026-01-14T10:00:00Z',
    rom_day_counter: 3,
    next_activity_date: '2026-02-05',
    last_activity_date: '2026-01-28T14:30:00Z',
    last_meaningful_activity: '2026-01-28T14:30:00Z',
    has_open_activity: true,
    has_overdue_task: false,
    days_since_milestone_change: 8,
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-14T08:00:00Z',
    updated_at: '2026-01-28T14:30:00Z',
    last_viewed_at: '2026-02-01T09:00:00Z',
  },
  {
    id: 'o0000001-0000-0000-0000-000000000002',
    name: 'Smith Estate - Full Restoration',
    account_id: 'a0000001-0000-0000-0000-000000000002',
    primary_contact_id: 'c0000001-0000-0000-0000-000000000002',
    contact_email: 'sarah@smithestate.com',
    description: '45 windows and 8 exterior doors - comprehensive historic restoration',
    stage_name: 'ROM',
    amount: 125000,
    probability: 0.40,
    close_date: '2026-05-01',
    type: null,
    next_step: 'Prepare detailed bid sheet',
    lead_source: 'Referral',
    opportunity_type: 'Residential',
    street: '456 Heritage Lane',
    city_town: 'Winter Park',
    state: 'FL',
    zip_code: '32789',
    lead_temperature: 'Warm',
    lead_in_budget_range: true,
    lead_in_services: 'Full Restoration',
    lead_in_lead_source: 'Referral',
    internal_referral: null,
    referred_by: 'Historic Society',
    amount_weighted: 50000,
    commercial_milestone: null,
    confidence_tier: null,
    external_dependency: 'None',
    tier_weight: 0,
    tier_weighted_value: 0,
    knowify_job_id: null,
    preferred_contact_method_from_contact: 'Phone',
    last_stage_change_date: '2026-01-20T10:00:00Z',
    qualified_prospect_timestamp: '2026-01-10T10:00:00Z',
    rom_timestamp: '2026-01-20T10:00:00Z',
    proposal_sent_timestamp: null,
    lead_cold_timestamp: '2026-01-05T10:00:00Z',
    rom_day_counter: 16,
    next_activity_date: '2026-02-06',
    last_activity_date: '2026-01-20T16:00:00Z',
    last_meaningful_activity: '2026-01-20T16:00:00Z',
    has_open_activity: true,
    has_overdue_task: false,
    days_since_milestone_change: 16,
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-05T10:00:00Z',
    updated_at: '2026-01-20T16:00:00Z',
    last_viewed_at: '2026-01-25T10:00:00Z',
  },
  {
    id: 'o0000001-0000-0000-0000-000000000003',
    name: 'Historic Downtown - Office Building',
    account_id: 'a0000001-0000-0000-0000-000000000003',
    primary_contact_id: 'c0000001-0000-0000-0000-000000000003',
    contact_email: 'michael@historicdowntown.org',
    description: '150 windows across 3-story historic office building',
    stage_name: 'Qualified Prospect',
    amount: 280000,
    probability: 0.20,
    close_date: '2026-08-01',
    type: null,
    next_step: 'Schedule site visit with GC',
    lead_source: 'Trade Show',
    opportunity_type: 'Commercial',
    street: '789 Main Street',
    city_town: 'Tampa',
    state: 'FL',
    zip_code: '33602',
    lead_temperature: null,
    lead_in_budget_range: null,
    lead_in_services: null,
    lead_in_lead_source: null,
    internal_referral: null,
    referred_by: null,
    amount_weighted: null,
    commercial_milestone: 'Architect / consultant engaged',
    confidence_tier: 'Tier 2',
    external_dependency: 'Board approval',
    tier_weight: 0.50,
    tier_weighted_value: 140000,
    knowify_job_id: null,
    preferred_contact_method_from_contact: 'Email',
    last_stage_change_date: '2025-12-20T10:00:00Z',
    qualified_prospect_timestamp: '2025-12-20T10:00:00Z',
    rom_timestamp: null,
    proposal_sent_timestamp: null,
    lead_cold_timestamp: '2025-12-14T10:00:00Z',
    rom_day_counter: null,
    next_activity_date: '2026-02-08',
    last_activity_date: '2026-01-10T11:00:00Z',
    last_meaningful_activity: '2026-01-10T11:00:00Z',
    has_open_activity: true,
    has_overdue_task: false,
    days_since_milestone_change: 47,
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-14T09:00:00Z',
    updated_at: '2026-01-10T11:00:00Z',
    last_viewed_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'o0000001-0000-0000-0000-000000000004',
    name: 'Colonial Inn Restoration',
    account_id: 'a0000001-0000-0000-0000-000000000004',
    primary_contact_id: 'c0000001-0000-0000-0000-000000000004',
    contact_email: 'emily@colonialinn.com',
    description: '60 windows and 12 doors - historic boutique hotel restoration',
    stage_name: 'Lead - Cold',
    amount: 165000,
    probability: 0.05,
    close_date: '2026-10-01',
    type: null,
    next_step: 'Initial discovery call',
    lead_source: 'Website',
    opportunity_type: 'Commercial',
    street: '321 Colonial Blvd',
    city_town: 'Savannah',
    state: 'GA',
    zip_code: '31401',
    lead_temperature: null,
    lead_in_budget_range: null,
    lead_in_services: null,
    lead_in_lead_source: null,
    internal_referral: null,
    referred_by: null,
    amount_weighted: null,
    commercial_milestone: 'Target project identified',
    confidence_tier: 'Tier 3',
    external_dependency: 'Grant funding',
    tier_weight: 0.20,
    tier_weighted_value: 33000,
    knowify_job_id: null,
    preferred_contact_method_from_contact: 'Email',
    last_stage_change_date: '2026-01-28T10:00:00Z',
    qualified_prospect_timestamp: null,
    rom_timestamp: null,
    proposal_sent_timestamp: null,
    lead_cold_timestamp: '2026-01-28T10:00:00Z',
    rom_day_counter: null,
    next_activity_date: '2026-02-10',
    last_activity_date: '2026-01-30T15:00:00Z',
    last_meaningful_activity: '2026-01-30T15:00:00Z',
    has_open_activity: true,
    has_overdue_task: false,
    days_since_milestone_change: 8,
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-30T15:00:00Z',
    last_viewed_at: null,
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getOpportunities(
  filter?: OpportunitiesFilter,
  sort?: OpportunitiesSort
): Promise<Opportunity[]> {
  if (isDevMode) {
    let result = [...mockOpportunities]

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(o =>
        o.name.toLowerCase().includes(search) ||
        o.city_town?.toLowerCase().includes(search) ||
        o.description?.toLowerCase().includes(search)
      )
    }

    if (filter?.accountId) {
      result = result.filter(o => o.account_id === filter.accountId)
    }

    if (filter?.ownerId) {
      result = result.filter(o => o.owner_id === filter.ownerId)
    }

    if (filter?.opportunityType) {
      result = result.filter(o => o.opportunity_type === filter.opportunityType)
    }

    if (filter?.stageName) {
      result = result.filter(o => o.stage_name === filter.stageName)
    }

    if (filter?.commercialMilestone) {
      result = result.filter(o => o.commercial_milestone === filter.commercialMilestone)
    }

    if (filter?.confidenceTier) {
      result = result.filter(o => o.confidence_tier === filter.confidenceTier)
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
    }

    return result
  }

  const supabase = await createClient()

  let query = supabase
    .from('opportunities')
    .select(`
      *,
      account:accounts(*),
      primary_contact:contacts(*)
    `)

  if (filter?.search) {
    query = query.or(`name.ilike.%${filter.search}%,city_town.ilike.%${filter.search}%,description.ilike.%${filter.search}%`)
  }

  if (filter?.accountId) {
    query = query.eq('account_id', filter.accountId)
  }

  if (filter?.ownerId) {
    query = query.eq('owner_id', filter.ownerId)
  }

  if (filter?.opportunityType) {
    query = query.eq('opportunity_type', filter.opportunityType)
  }

  if (filter?.stageName) {
    query = query.eq('stage_name', filter.stageName)
  }

  if (filter?.commercialMilestone) {
    query = query.eq('commercial_milestone', filter.commercialMilestone)
  }

  if (filter?.confidenceTier) {
    query = query.eq('confidence_tier', filter.confidenceTier)
  }

  if (sort) {
    query = query.order(sort.column, { ascending: sort.direction === 'asc' })
  } else {
    query = query.order('updated_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching opportunities:', error)
    return []
  }

  return data as Opportunity[]
}

export async function getOpportunity(id: string): Promise<Opportunity | null> {
  if (isDevMode) {
    const opportunity = mockOpportunities.find(o => o.id === id)
    return opportunity || null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('opportunities')
    .select(`
      *,
      account:accounts(*),
      primary_contact:contacts(*),
      owner:users(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching opportunity:', error)
    return null
  }

  return data as Opportunity
}

export async function createOpportunity(opportunity: Partial<Opportunity>): Promise<Opportunity | null> {
  if (isDevMode) {
    const newOpportunity: Opportunity = {
      id: crypto.randomUUID(),
      name: opportunity.name || '',
      account_id: opportunity.account_id || null,
      primary_contact_id: opportunity.primary_contact_id || null,
      contact_email: opportunity.contact_email || null,
      description: opportunity.description || null,
      stage_name: opportunity.stage_name || 'Lead - Cold',
      amount: opportunity.amount || null,
      probability: getStageProbability(opportunity.stage_name || 'Lead - Cold'),
      close_date: opportunity.close_date || null,
      type: opportunity.type || null,
      next_step: opportunity.next_step || null,
      lead_source: opportunity.lead_source || null,
      opportunity_type: opportunity.opportunity_type || 'Residential',
      street: opportunity.street || null,
      city_town: opportunity.city_town || null,
      state: opportunity.state || null,
      zip_code: opportunity.zip_code || null,
      lead_temperature: opportunity.lead_temperature || null,
      lead_in_budget_range: opportunity.lead_in_budget_range || null,
      lead_in_services: opportunity.lead_in_services || null,
      lead_in_lead_source: opportunity.lead_in_lead_source || null,
      internal_referral: opportunity.internal_referral || null,
      referred_by: opportunity.referred_by || null,
      amount_weighted: opportunity.amount ? opportunity.amount * getStageProbability(opportunity.stage_name || 'Lead - Cold') : null,
      commercial_milestone: opportunity.commercial_milestone || null,
      confidence_tier: opportunity.confidence_tier || null,
      external_dependency: opportunity.external_dependency || 'None',
      tier_weight: opportunity.confidence_tier ? getTierWeight(opportunity.confidence_tier) : 0,
      tier_weighted_value: opportunity.amount && opportunity.confidence_tier
        ? opportunity.amount * getTierWeight(opportunity.confidence_tier)
        : 0,
      knowify_job_id: null,
      preferred_contact_method_from_contact: null,
      last_stage_change_date: new Date().toISOString(),
      qualified_prospect_timestamp: null,
      rom_timestamp: null,
      proposal_sent_timestamp: null,
      lead_cold_timestamp: new Date().toISOString(),
      rom_day_counter: null,
      next_activity_date: null,
      last_activity_date: null,
      last_meaningful_activity: null,
      has_open_activity: false,
      has_overdue_task: false,
      days_since_milestone_change: 0,
      owner_id: opportunity.owner_id || '00000000-0000-0000-0000-000000000002',
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_viewed_at: null,
    }
    mockOpportunities.push(newOpportunity)
    return newOpportunity
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('opportunities')
    .insert({
      ...opportunity,
      probability: getStageProbability(opportunity.stage_name || 'Lead - Cold'),
      tier_weight: opportunity.confidence_tier ? getTierWeight(opportunity.confidence_tier) : 0,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating opportunity:', error)
    return null
  }

  return data as Opportunity
}

export async function updateOpportunity(id: string, updates: Partial<Opportunity>): Promise<Opportunity | null> {
  if (isDevMode) {
    const index = mockOpportunities.findIndex(o => o.id === id)
    if (index === -1) return null

    const updatedOpportunity = {
      ...mockOpportunities[index],
      ...updates,
      probability: updates.stage_name
        ? getStageProbability(updates.stage_name)
        : mockOpportunities[index].probability,
      tier_weight: updates.confidence_tier
        ? getTierWeight(updates.confidence_tier)
        : mockOpportunities[index].tier_weight,
      updated_at: new Date().toISOString(),
    }
    mockOpportunities[index] = updatedOpportunity
    return updatedOpportunity
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('opportunities')
    .update({
      ...updates,
      probability: updates.stage_name ? getStageProbability(updates.stage_name) : undefined,
      tier_weight: updates.confidence_tier ? getTierWeight(updates.confidence_tier) : undefined,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating opportunity:', error)
    return null
  }

  return data as Opportunity
}

export async function deleteOpportunity(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockOpportunities.findIndex(o => o.id === id)
    if (index === -1) return false
    mockOpportunities.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('opportunities')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting opportunity:', error)
    return false
  }

  return true
}

// Group opportunities by stage for Kanban view
export function groupOpportunitiesByStage(opportunities: Opportunity[]): Record<OpportunityStage, Opportunity[]> {
  const stages: OpportunityStage[] = [
    'Lead - Cold',
    'Qualified Prospect',
    'ROM',
    'Proposal Sent',
    'Closed Won',
    'Closed Lost',
  ]

  const grouped: Record<OpportunityStage, Opportunity[]> = {} as Record<OpportunityStage, Opportunity[]>

  stages.forEach(stage => {
    grouped[stage] = opportunities.filter(o => o.stage_name === stage)
  })

  return grouped
}

// Calculate pipeline metrics
export function calculatePipelineMetrics(opportunities: Opportunity[]) {
  const residential = opportunities.filter(o => o.opportunity_type === 'Residential')
  const commercial = opportunities.filter(o => o.opportunity_type === 'Commercial')

  const residentialTotal = residential.reduce((sum, o) => sum + (o.amount || 0), 0)
  const residentialWeighted = residential.reduce((sum, o) => sum + (o.amount_weighted || 0), 0)

  const commercialTotal = commercial.reduce((sum, o) => sum + (o.amount || 0), 0)
  const commercialWeighted = commercial.reduce((sum, o) => sum + (o.tier_weighted_value || 0), 0)

  return {
    residential: {
      count: residential.length,
      total: residentialTotal,
      weighted: residentialWeighted,
    },
    commercial: {
      count: commercial.length,
      total: commercialTotal,
      weighted: commercialWeighted,
    },
    combined: {
      count: opportunities.length,
      total: residentialTotal + commercialTotal,
      weighted: residentialWeighted + commercialWeighted,
    },
  }
}

export const OPPORTUNITY_STAGES: OpportunityStage[] = [
  'Lead - Cold',
  'Qualified Prospect',
  'ROM',
  'Proposal Sent',
  'Closed Won',
  'Closed Lost',
]

export const COMMERCIAL_MILESTONES: CommercialMilestone[] = [
  'Target project identified',
  'Architect / consultant engaged',
  'Spec influence established',
  'Included in drawings / bid set',
  'GC engagement / bid invitation',
  'Bid submitted',
  'Clarifications / VE underway',
  'Award pending (external approval)',
  'Contract executed',
]

export const CONFIDENCE_TIERS: ConfidenceTier[] = ['Tier 1', 'Tier 2', 'Tier 3']

export const EXTERNAL_DEPENDENCIES = [
  'None',
  'Grant funding',
  'Board approval',
  'Public bid calendar',
  'GC award pending',
  'Other',
]
