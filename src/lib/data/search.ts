import { createClient } from '@/lib/supabase/server'
import type { Contact, Account, Opportunity, Project, ProjectStatus, OpportunityStage, OpportunityType } from '@/types/database'

export type SearchResultType = 'contact' | 'account' | 'opportunity' | 'project'

export interface SearchResult {
  id: string
  type: SearchResultType
  name: string
  preview: string
  url: string
}

export interface GroupedSearchResults {
  contacts: SearchResult[]
  accounts: SearchResult[]
  opportunities: SearchResult[]
  projects: SearchResult[]
}

// Mock data for dev mode
const mockContacts = [
  { id: 'c0000001-0000-0000-0000-000000000001', full_name: 'John Johnson', email: 'john@johnson.com', phone: '(407) 555-1001' },
  { id: 'c0000001-0000-0000-0000-000000000002', full_name: 'Sarah Smith', email: 'sarah@smithestate.com', phone: '(407) 555-1002' },
  { id: 'c0000001-0000-0000-0000-000000000003', full_name: 'Michael Downtown', email: 'michael@historicdowntown.org', phone: '(813) 555-1003' },
  { id: 'c0000001-0000-0000-0000-000000000004', full_name: 'Emily Colonial', email: 'emily@colonialinn.com', phone: '(912) 555-1004' },
]

const mockAccounts = [
  { id: 'a0000001-0000-0000-0000-000000000001', name: 'Johnson Residence', type: 'Residential', shipping_city: 'Orlando' },
  { id: 'a0000001-0000-0000-0000-000000000002', name: 'Smith Estate', type: 'Residential', shipping_city: 'Winter Park' },
  { id: 'a0000001-0000-0000-0000-000000000003', name: 'Historic Downtown Association', type: 'Commercial', shipping_city: 'Tampa' },
  { id: 'a0000001-0000-0000-0000-000000000004', name: 'Colonial Inn', type: 'Commercial', shipping_city: 'Savannah' },
]

const mockOpportunities = [
  { id: 'o0000001-0000-0000-0000-000000000001', name: 'Johnson Residence - Window Restoration', stage_name: 'Proposal Sent', amount: 45000, opportunity_type: 'Residential' },
  { id: 'o0000001-0000-0000-0000-000000000002', name: 'Smith Estate - Full Restoration', stage_name: 'ROM', amount: 125000, opportunity_type: 'Residential' },
  { id: 'o0000001-0000-0000-0000-000000000003', name: 'Historic Downtown - Office Building', stage_name: 'Qualified Prospect', amount: 280000, opportunity_type: 'Commercial' },
  { id: 'o0000001-0000-0000-0000-000000000004', name: 'Colonial Inn Restoration', stage_name: 'Lead - Cold', amount: 165000, opportunity_type: 'Commercial' },
]

const mockProjects = [
  { id: 'p0000001-0000-0000-0000-000000000001', name: 'Johnson Residence - Window Restoration', status: 'In Progress', proposal_price: 45000 },
  { id: 'p0000001-0000-0000-0000-000000000002', name: 'Smith Estate - Full Restoration', status: 'Not Started', proposal_price: 125000 },
  { id: 'p0000001-0000-0000-0000-000000000003', name: 'Historic Downtown - Office Building', status: 'On Hold', proposal_price: 280000 },
  { id: 'p0000001-0000-0000-0000-000000000004', name: 'Colonial Inn - Phase 1', status: 'Completed', proposal_price: 65000 },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return ''
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export async function globalSearch(query: string): Promise<GroupedSearchResults> {
  const searchTerm = query.toLowerCase().trim()

  if (!searchTerm || searchTerm.length < 2) {
    return {
      contacts: [],
      accounts: [],
      opportunities: [],
      projects: [],
    }
  }

  if (isDevMode) {
    return searchMockData(searchTerm)
  }

  return searchSupabase(searchTerm)
}

function searchMockData(searchTerm: string): GroupedSearchResults {
  // Search contacts
  const contacts = mockContacts
    .filter(c =>
      c.full_name.toLowerCase().includes(searchTerm) ||
      c.email?.toLowerCase().includes(searchTerm) ||
      c.phone?.toLowerCase().includes(searchTerm)
    )
    .slice(0, 5)
    .map(c => ({
      id: c.id,
      type: 'contact' as SearchResultType,
      name: c.full_name,
      preview: c.email || c.phone || '',
      url: `/contacts/${c.id}`,
    }))

  // Search accounts
  const accounts = mockAccounts
    .filter(a =>
      a.name.toLowerCase().includes(searchTerm) ||
      a.shipping_city?.toLowerCase().includes(searchTerm)
    )
    .slice(0, 5)
    .map(a => ({
      id: a.id,
      type: 'account' as SearchResultType,
      name: a.name,
      preview: [a.type, a.shipping_city].filter(Boolean).join(' - '),
      url: `/accounts/${a.id}`,
    }))

  // Search opportunities
  const opportunities = mockOpportunities
    .filter(o =>
      o.name.toLowerCase().includes(searchTerm) ||
      o.stage_name.toLowerCase().includes(searchTerm)
    )
    .slice(0, 5)
    .map(o => ({
      id: o.id,
      type: 'opportunity' as SearchResultType,
      name: o.name,
      preview: `${o.stage_name} - ${formatCurrency(o.amount)}`,
      url: `/opportunities/${o.id}`,
    }))

  // Search projects
  const projects = mockProjects
    .filter(p =>
      p.name.toLowerCase().includes(searchTerm) ||
      p.status.toLowerCase().includes(searchTerm)
    )
    .slice(0, 5)
    .map(p => ({
      id: p.id,
      type: 'project' as SearchResultType,
      name: p.name,
      preview: `${p.status} - ${formatCurrency(p.proposal_price)}`,
      url: `/projects/${p.id}`,
    }))

  return {
    contacts,
    accounts,
    opportunities,
    projects,
  }
}

async function searchSupabase(searchTerm: string): Promise<GroupedSearchResults> {
  const supabase = await createClient()

  // Run all searches in parallel
  const [contactsResult, accountsResult, opportunitiesResult, projectsResult] = await Promise.all([
    // Search contacts
    supabase
      .from('contacts')
      .select('id, full_name, email, phone')
      .or(`full_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`)
      .limit(5),

    // Search accounts
    supabase
      .from('accounts')
      .select('id, name, type, shipping_city')
      .or(`name.ilike.%${searchTerm}%,shipping_city.ilike.%${searchTerm}%`)
      .limit(5),

    // Search opportunities
    supabase
      .from('opportunities')
      .select('id, name, stage_name, amount')
      .or(`name.ilike.%${searchTerm}%,city_town.ilike.%${searchTerm}%`)
      .limit(5),

    // Search projects
    supabase
      .from('projects')
      .select('id, name, status, proposal_price')
      .or(`name.ilike.%${searchTerm}%`)
      .limit(5),
  ])

  const contacts: SearchResult[] = (contactsResult.data || []).map((c: { id: string; full_name: string; email: string | null; phone: string | null }) => ({
    id: c.id,
    type: 'contact' as SearchResultType,
    name: c.full_name,
    preview: c.email || c.phone || '',
    url: `/contacts/${c.id}`,
  }))

  const accounts: SearchResult[] = (accountsResult.data || []).map((a: { id: string; name: string; type: string | null; shipping_city: string | null }) => ({
    id: a.id,
    type: 'account' as SearchResultType,
    name: a.name,
    preview: [a.type, a.shipping_city].filter(Boolean).join(' - '),
    url: `/accounts/${a.id}`,
  }))

  const opportunities: SearchResult[] = (opportunitiesResult.data || []).map((o: { id: string; name: string; stage_name: OpportunityStage; amount: number | null }) => ({
    id: o.id,
    type: 'opportunity' as SearchResultType,
    name: o.name,
    preview: `${o.stage_name} - ${formatCurrency(o.amount)}`,
    url: `/opportunities/${o.id}`,
  }))

  const projects: SearchResult[] = (projectsResult.data || []).map((p: { id: string; name: string; status: ProjectStatus; proposal_price: number | null }) => ({
    id: p.id,
    type: 'project' as SearchResultType,
    name: p.name,
    preview: `${p.status} - ${formatCurrency(p.proposal_price)}`,
    url: `/projects/${p.id}`,
  }))

  return {
    contacts,
    accounts,
    opportunities,
    projects,
  }
}
