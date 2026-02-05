import { createClient } from '@/lib/supabase/server'
import type { Account } from '@/types/database'

export interface AccountsFilter {
  search?: string
  type?: string
  ownerId?: string
}

export interface AccountsSort {
  column: keyof Account
  direction: 'asc' | 'desc'
}

// Development mode mock data
const mockAccounts: Account[] = [
  {
    id: 'a0000001-0000-0000-0000-000000000001',
    name: 'Johnson Residence',
    type: 'Residential',
    shipping_street: '123 Historic Ave',
    shipping_city: 'Orlando',
    shipping_state: 'FL',
    shipping_postal_code: '32801',
    shipping_country: 'USA',
    phone: '(407) 555-0101',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Beautiful 1920s colonial home with original wood windows requiring restoration',
    last_activity_date: '2026-01-28T14:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-14T08:00:00Z',
    updated_at: '2026-01-14T08:00:00Z',
    last_viewed_at: '2026-02-01T09:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000002',
    name: 'Smith Estate',
    type: 'Residential',
    shipping_street: '456 Heritage Lane',
    shipping_city: 'Winter Park',
    shipping_state: 'FL',
    shipping_postal_code: '32789',
    shipping_country: 'USA',
    phone: '(407) 555-0102',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Large estate property with 45 historic windows and 8 exterior doors',
    last_activity_date: '2026-01-20T16:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-05T10:00:00Z',
    updated_at: '2026-01-05T10:00:00Z',
    last_viewed_at: '2026-01-25T10:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000003',
    name: 'Historic Downtown Association',
    type: 'Commercial',
    shipping_street: '789 Main Street',
    shipping_city: 'Tampa',
    shipping_state: 'FL',
    shipping_postal_code: '33602',
    shipping_country: 'USA',
    phone: '(813) 555-0103',
    website: 'https://historicdowntown.org',
    industry: 'Non-Profit',
    number_of_employees: 25,
    description: 'Historic preservation non-profit managing multiple downtown buildings',
    last_activity_date: '2026-01-10T11:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-14T09:00:00Z',
    updated_at: '2025-12-14T09:00:00Z',
    last_viewed_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000004',
    name: 'Colonial Inn',
    type: 'Commercial',
    shipping_street: '321 Colonial Blvd',
    shipping_city: 'Savannah',
    shipping_state: 'GA',
    shipping_postal_code: '31401',
    shipping_country: 'USA',
    phone: '(912) 555-0104',
    website: 'https://colonialinn.com',
    industry: 'Hospitality',
    number_of_employees: 45,
    description: 'Historic boutique hotel requiring window and door restoration',
    last_activity_date: '2026-01-30T15:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
    last_viewed_at: null,
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getAccounts(
  filter?: AccountsFilter,
  sort?: AccountsSort
): Promise<Account[]> {
  if (isDevMode) {
    let result = [...mockAccounts]

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(a =>
        a.name.toLowerCase().includes(search) ||
        a.shipping_city?.toLowerCase().includes(search) ||
        a.phone?.toLowerCase().includes(search)
      )
    }

    if (filter?.type) {
      result = result.filter(a => a.type === filter.type)
    }

    if (filter?.ownerId) {
      result = result.filter(a => a.owner_id === filter.ownerId)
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
    .from('accounts')
    .select('*')

  if (filter?.search) {
    query = query.or(`name.ilike.%${filter.search}%,shipping_city.ilike.%${filter.search}%,phone.ilike.%${filter.search}%`)
  }

  if (filter?.type) {
    query = query.eq('type', filter.type)
  }

  if (filter?.ownerId) {
    query = query.eq('owner_id', filter.ownerId)
  }

  if (sort) {
    query = query.order(sort.column, { ascending: sort.direction === 'asc' })
  } else {
    query = query.order('updated_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching accounts:', error)
    return []
  }

  return data as Account[]
}

export async function getAccount(id: string): Promise<Account | null> {
  if (isDevMode) {
    const account = mockAccounts.find(a => a.id === id)
    return account || null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('accounts')
    .select(`
      *,
      owner:users(*),
      contacts:contacts(*),
      opportunities:opportunities(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching account:', error)
    return null
  }

  return data as Account
}

export async function createAccount(account: Partial<Account>): Promise<Account | null> {
  if (isDevMode) {
    const newAccount: Account = {
      id: crypto.randomUUID(),
      name: account.name || '',
      type: account.type || null,
      shipping_street: account.shipping_street || null,
      shipping_city: account.shipping_city || null,
      shipping_state: account.shipping_state || null,
      shipping_postal_code: account.shipping_postal_code || null,
      shipping_country: account.shipping_country || 'USA',
      phone: account.phone || null,
      website: account.website || null,
      industry: account.industry || null,
      number_of_employees: account.number_of_employees || null,
      description: account.description || null,
      last_activity_date: null,
      owner_id: account.owner_id || '00000000-0000-0000-0000-000000000002',
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_viewed_at: null,
    }
    mockAccounts.push(newAccount)
    return newAccount
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('accounts')
    .insert(account)
    .select()
    .single()

  if (error) {
    console.error('Error creating account:', error)
    return null
  }

  return data as Account
}

export async function updateAccount(id: string, updates: Partial<Account>): Promise<Account | null> {
  if (isDevMode) {
    const index = mockAccounts.findIndex(a => a.id === id)
    if (index === -1) return null

    const updatedAccount = {
      ...mockAccounts[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    mockAccounts[index] = updatedAccount
    return updatedAccount
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('accounts')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating account:', error)
    return null
  }

  return data as Account
}

export async function deleteAccount(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockAccounts.findIndex(a => a.id === id)
    if (index === -1) return false
    mockAccounts.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('accounts')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting account:', error)
    return false
  }

  return true
}

export const ACCOUNT_TYPES = ['Residential', 'Commercial']

export const INDUSTRIES = [
  'Non-Profit',
  'Hospitality',
  'Education',
  'Healthcare',
  'Government',
  'Religious',
  'Retail',
  'Office',
  'Industrial',
  'Mixed Use',
  'Other',
]

export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
]
