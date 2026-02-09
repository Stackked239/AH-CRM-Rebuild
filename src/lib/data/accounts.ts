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
  {
    id: 'a0000001-0000-0000-0000-000000000005',
    name: 'Williams Historic Home',
    type: 'Residential',
    shipping_street: '892 Magnolia Drive',
    shipping_city: 'Charleston',
    shipping_state: 'SC',
    shipping_postal_code: '29401',
    shipping_country: 'USA',
    phone: '(843) 555-0105',
    website: null,
    industry: null,
    number_of_employees: null,
    description: '1890s Queen Anne Victorian with 28 original windows and ornate millwork',
    last_activity_date: '2026-02-01T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-11-15T09:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
    last_viewed_at: '2026-02-03T14:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000006',
    name: 'Patterson Victorian',
    type: 'Residential',
    shipping_street: '1245 Oak Street',
    shipping_city: 'Birmingham',
    shipping_state: 'AL',
    shipping_postal_code: '35203',
    shipping_country: 'USA',
    phone: '(205) 555-0106',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Turn-of-century Victorian requiring comprehensive window restoration',
    last_activity_date: '2026-01-25T11:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-25T11:30:00Z',
    last_viewed_at: null,
  },
  {
    id: 'a0000001-0000-0000-0000-000000000007',
    name: 'Anderson Property',
    type: 'Residential',
    shipping_street: '567 Riverside Terrace',
    shipping_city: 'Jacksonville',
    shipping_state: 'FL',
    shipping_postal_code: '32204',
    shipping_country: 'USA',
    phone: '(904) 555-0107',
    website: null,
    industry: null,
    number_of_employees: null,
    description: '1920s Craftsman bungalow with custom art glass windows',
    last_activity_date: '2026-02-02T09:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-20T10:00:00Z',
    updated_at: '2026-02-02T09:00:00Z',
    last_viewed_at: '2026-02-04T08:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000008',
    name: 'First Methodist Church',
    type: 'Commercial',
    shipping_street: '100 Church Street',
    shipping_city: 'Macon',
    shipping_state: 'GA',
    shipping_postal_code: '31201',
    shipping_country: 'USA',
    phone: '(478) 555-0108',
    website: 'https://firstmethodistmacon.org',
    industry: 'Religious',
    number_of_employees: 12,
    description: 'Historic 1870s church with stained glass windows requiring restoration',
    last_activity_date: '2026-01-18T14:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-10-05T10:00:00Z',
    updated_at: '2026-01-18T14:00:00Z',
    last_viewed_at: '2026-01-20T10:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000009',
    name: 'Riverfront Hotel Group',
    type: 'Commercial',
    shipping_street: '250 River Walk',
    shipping_city: 'New Orleans',
    shipping_state: 'LA',
    shipping_postal_code: '70130',
    shipping_country: 'USA',
    phone: '(504) 555-0109',
    website: 'https://riverfronthotels.com',
    industry: 'Hospitality',
    number_of_employees: 85,
    description: 'Historic French Quarter hotel with 120+ windows requiring phased restoration',
    last_activity_date: '2026-02-03T16:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-09-12T09:00:00Z',
    updated_at: '2026-02-03T16:00:00Z',
    last_viewed_at: '2026-02-04T11:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000010',
    name: 'Thompson Bungalow',
    type: 'Residential',
    shipping_street: '334 Palmetto Way',
    shipping_city: 'St. Augustine',
    shipping_state: 'FL',
    shipping_postal_code: '32084',
    shipping_country: 'USA',
    phone: '(904) 555-0110',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Spanish Colonial Revival with decorative shutters and casement windows',
    last_activity_date: '2026-01-15T13:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-12-01T08:00:00Z',
    updated_at: '2026-01-15T13:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'a0000001-0000-0000-0000-000000000011',
    name: 'Coastal Arts Museum',
    type: 'Commercial',
    shipping_street: '1500 Museum Drive',
    shipping_city: 'Mobile',
    shipping_state: 'AL',
    shipping_postal_code: '36602',
    shipping_country: 'USA',
    phone: '(251) 555-0111',
    website: 'https://coastalartsmuseum.org',
    industry: 'Non-Profit',
    number_of_employees: 35,
    description: '1920s Beaux-Arts building with steel casement windows throughout',
    last_activity_date: '2026-01-22T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-08-20T09:00:00Z',
    updated_at: '2026-01-22T10:00:00Z',
    last_viewed_at: '2026-01-28T09:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000012',
    name: 'Crawford Manor',
    type: 'Residential',
    shipping_street: '789 Peachtree Circle',
    shipping_city: 'Atlanta',
    shipping_state: 'GA',
    shipping_postal_code: '30305',
    shipping_country: 'USA',
    phone: '(404) 555-0112',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Grand 1905 Georgian Revival mansion, full exterior restoration needed',
    last_activity_date: '2026-02-04T09:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T10:00:00Z',
    updated_at: '2026-02-04T09:30:00Z',
    last_viewed_at: '2026-02-05T08:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000013',
    name: 'Heritage County Courthouse',
    type: 'Commercial',
    shipping_street: '1 Justice Square',
    shipping_city: 'Pensacola',
    shipping_state: 'FL',
    shipping_postal_code: '32502',
    shipping_country: 'USA',
    phone: '(850) 555-0113',
    website: 'https://heritagecounty.gov',
    industry: 'Government',
    number_of_employees: 150,
    description: '1890s Romanesque Revival courthouse, historic preservation grant project',
    last_activity_date: '2026-01-30T11:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-07-15T10:00:00Z',
    updated_at: '2026-01-30T11:00:00Z',
    last_viewed_at: '2026-02-01T14:00:00Z',
  },
  {
    id: 'a0000001-0000-0000-0000-000000000014',
    name: 'Mitchell Cottage',
    type: 'Residential',
    shipping_street: '42 Seaside Lane',
    shipping_city: 'Key West',
    shipping_state: 'FL',
    shipping_postal_code: '33040',
    shipping_country: 'USA',
    phone: '(305) 555-0114',
    website: null,
    industry: null,
    number_of_employees: null,
    description: 'Classic Keys cottage with hurricane-rated window restoration needs',
    last_activity_date: '2026-01-12T15:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-11-28T11:00:00Z',
    updated_at: '2026-01-12T15:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'a0000001-0000-0000-0000-000000000015',
    name: 'Oakwood Academy',
    type: 'Commercial',
    shipping_street: '500 Academy Road',
    shipping_city: 'Tallahassee',
    shipping_state: 'FL',
    shipping_postal_code: '32301',
    shipping_country: 'USA',
    phone: '(850) 555-0115',
    website: 'https://oakwoodacademy.edu',
    industry: 'Education',
    number_of_employees: 120,
    description: 'Private academy with multiple historic campus buildings, phased restoration',
    last_activity_date: '2026-02-03T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-06-01T09:00:00Z',
    updated_at: '2026-02-03T10:00:00Z',
    last_viewed_at: '2026-02-04T15:00:00Z',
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
    if (!account) return null

    // Populate relations from other mock data modules
    const { getContacts } = await import('./contacts')
    const { getOpportunities } = await import('./opportunities')
    const [allContacts, allOpportunities] = await Promise.all([
      getContacts(),
      getOpportunities(),
    ])

    return {
      ...account,
      contacts: allContacts.filter(c => c.account_id === id),
      opportunities: allOpportunities.filter(o => o.account_id === id),
    }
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
