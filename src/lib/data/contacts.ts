import { createClient } from '@/lib/supabase/server'
import type { Contact } from '@/types/database'

export interface ContactsFilter {
  search?: string
  accountId?: string
  ownerId?: string
  leadSource?: string
}

export interface ContactsSort {
  column: keyof Contact
  direction: 'asc' | 'desc'
}

// Development mode mock data
const mockContacts: Contact[] = [
  {
    id: 'c0000001-0000-0000-0000-000000000001',
    account_id: 'a0000001-0000-0000-0000-000000000001',
    salutation: 'Mr.',
    first_name: 'John',
    last_name: 'Johnson',
    full_name: 'John Johnson',
    phone: '(407) 555-1001',
    mobile_phone: '(407) 555-1101',
    home_phone: null,
    other_phone: null,
    email: 'john@johnson.com',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Primary contact for the Johnson Residence restoration project',
    lead_source: 'Website',
    first_call_datetime: '2026-01-15T10:00:00Z',
    first_email_datetime: '2026-01-14T09:00:00Z',
    last_activity_date: '2026-01-28T14:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-14T08:00:00Z',
    updated_at: '2026-01-28T14:30:00Z',
    last_viewed_at: '2026-02-01T09:00:00Z',
    account: {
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
      description: null,
      last_activity_date: '2026-01-28T14:30:00Z',
      owner_id: '00000000-0000-0000-0000-000000000002',
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: '2026-01-14T08:00:00Z',
      updated_at: '2026-01-14T08:00:00Z',
      last_viewed_at: null,
    }
  },
  {
    id: 'c0000001-0000-0000-0000-000000000002',
    account_id: 'a0000001-0000-0000-0000-000000000002',
    salutation: 'Mrs.',
    first_name: 'Sarah',
    last_name: 'Smith',
    full_name: 'Sarah Smith',
    phone: '(407) 555-1002',
    mobile_phone: '(407) 555-1102',
    home_phone: '(407) 555-1202',
    other_phone: null,
    email: 'sarah@smithestate.com',
    title: null,
    position_title: 'Estate Owner',
    department: null,
    preferred_contact_method: 'Phone',
    has_opted_out_of_email: false,
    birthdate: '1975-06-15',
    description: 'Primary contact for Smith Estate full restoration project',
    lead_source: 'Referral',
    first_call_datetime: '2026-01-05T11:00:00Z',
    first_email_datetime: null,
    last_activity_date: '2026-01-20T16:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-05T10:00:00Z',
    updated_at: '2026-01-20T16:00:00Z',
    last_viewed_at: '2026-01-25T10:00:00Z',
    account: {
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
      description: null,
      last_activity_date: '2026-01-20T16:00:00Z',
      owner_id: '00000000-0000-0000-0000-000000000002',
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: '2026-01-05T10:00:00Z',
      updated_at: '2026-01-05T10:00:00Z',
      last_viewed_at: null,
    }
  },
  {
    id: 'c0000001-0000-0000-0000-000000000003',
    account_id: 'a0000001-0000-0000-0000-000000000003',
    salutation: 'Mr.',
    first_name: 'Michael',
    last_name: 'Downtown',
    full_name: 'Michael Downtown',
    phone: '(813) 555-1003',
    mobile_phone: '(813) 555-1103',
    home_phone: null,
    other_phone: null,
    email: 'michael@historicdowntown.org',
    title: 'Executive Director',
    position_title: 'Executive Director',
    department: 'Administration',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Decision maker for Historic Downtown Association commercial projects',
    lead_source: 'Trade Show',
    first_call_datetime: '2025-12-15T14:00:00Z',
    first_email_datetime: '2025-12-14T10:00:00Z',
    last_activity_date: '2026-01-10T11:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-14T09:00:00Z',
    updated_at: '2026-01-10T11:00:00Z',
    last_viewed_at: '2026-01-15T08:00:00Z',
    account: {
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
      description: null,
      last_activity_date: '2026-01-10T11:00:00Z',
      owner_id: '00000000-0000-0000-0000-000000000003',
      created_by: '00000000-0000-0000-0000-000000000003',
      created_at: '2025-12-14T09:00:00Z',
      updated_at: '2025-12-14T09:00:00Z',
      last_viewed_at: null,
    }
  },
  {
    id: 'c0000001-0000-0000-0000-000000000004',
    account_id: 'a0000001-0000-0000-0000-000000000004',
    salutation: 'Ms.',
    first_name: 'Emily',
    last_name: 'Colonial',
    full_name: 'Emily Colonial',
    phone: '(912) 555-1004',
    mobile_phone: '(912) 555-1104',
    home_phone: null,
    other_phone: null,
    email: 'emily@colonialinn.com',
    title: 'General Manager',
    position_title: 'General Manager',
    department: 'Operations',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Primary contact for Colonial Inn commercial restoration',
    lead_source: 'Website',
    first_call_datetime: null,
    first_email_datetime: '2026-01-28T09:00:00Z',
    last_activity_date: '2026-01-30T15:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-30T15:00:00Z',
    last_viewed_at: null,
    account: {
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
      description: null,
      last_activity_date: '2026-01-30T15:00:00Z',
      owner_id: '00000000-0000-0000-0000-000000000003',
      created_by: '00000000-0000-0000-0000-000000000003',
      created_at: '2026-01-28T08:00:00Z',
      updated_at: '2026-01-28T08:00:00Z',
      last_viewed_at: null,
    }
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getContacts(
  filter?: ContactsFilter,
  sort?: ContactsSort
): Promise<Contact[]> {
  if (isDevMode) {
    let result = [...mockContacts]

    // Apply filters
    if (filter?.search) {
      const search = filter.search.toLowerCase()
      result = result.filter(c =>
        c.full_name.toLowerCase().includes(search) ||
        c.email?.toLowerCase().includes(search) ||
        c.phone?.toLowerCase().includes(search) ||
        c.account?.name?.toLowerCase().includes(search)
      )
    }

    if (filter?.accountId) {
      result = result.filter(c => c.account_id === filter.accountId)
    }

    if (filter?.ownerId) {
      result = result.filter(c => c.owner_id === filter.ownerId)
    }

    if (filter?.leadSource) {
      result = result.filter(c => c.lead_source === filter.leadSource)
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
    .from('contacts')
    .select(`
      *,
      account:accounts(*)
    `)

  if (filter?.search) {
    query = query.or(`full_name.ilike.%${filter.search}%,email.ilike.%${filter.search}%,phone.ilike.%${filter.search}%`)
  }

  if (filter?.accountId) {
    query = query.eq('account_id', filter.accountId)
  }

  if (filter?.ownerId) {
    query = query.eq('owner_id', filter.ownerId)
  }

  if (filter?.leadSource) {
    query = query.eq('lead_source', filter.leadSource)
  }

  if (sort) {
    query = query.order(sort.column, { ascending: sort.direction === 'asc' })
  } else {
    query = query.order('updated_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching contacts:', error)
    return []
  }

  return data as Contact[]
}

export async function getContact(id: string): Promise<Contact | null> {
  if (isDevMode) {
    const contact = mockContacts.find(c => c.id === id)
    return contact || null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('contacts')
    .select(`
      *,
      account:accounts(*),
      owner:users(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching contact:', error)
    return null
  }

  return data as Contact
}

export async function createContact(contact: Partial<Contact>): Promise<Contact | null> {
  if (isDevMode) {
    const newContact: Contact = {
      id: crypto.randomUUID(),
      account_id: contact.account_id || null,
      salutation: contact.salutation || null,
      first_name: contact.first_name || '',
      last_name: contact.last_name || '',
      full_name: `${contact.first_name || ''} ${contact.last_name || ''}`.trim(),
      phone: contact.phone || null,
      mobile_phone: contact.mobile_phone || null,
      home_phone: contact.home_phone || null,
      other_phone: contact.other_phone || null,
      email: contact.email || null,
      title: contact.title || null,
      position_title: contact.position_title || null,
      department: contact.department || null,
      preferred_contact_method: contact.preferred_contact_method || null,
      has_opted_out_of_email: contact.has_opted_out_of_email || false,
      birthdate: contact.birthdate || null,
      description: contact.description || null,
      lead_source: contact.lead_source || null,
      first_call_datetime: null,
      first_email_datetime: null,
      last_activity_date: null,
      owner_id: contact.owner_id || '00000000-0000-0000-0000-000000000002',
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_viewed_at: null,
    }
    mockContacts.push(newContact)
    return newContact
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('contacts')
    .insert({
      ...contact,
      full_name: `${contact.first_name || ''} ${contact.last_name || ''}`.trim(),
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating contact:', error)
    return null
  }

  return data as Contact
}

export async function updateContact(id: string, updates: Partial<Contact>): Promise<Contact | null> {
  if (isDevMode) {
    const index = mockContacts.findIndex(c => c.id === id)
    if (index === -1) return null

    const updatedContact = {
      ...mockContacts[index],
      ...updates,
      full_name: updates.first_name || updates.last_name
        ? `${updates.first_name || mockContacts[index].first_name} ${updates.last_name || mockContacts[index].last_name}`.trim()
        : mockContacts[index].full_name,
      updated_at: new Date().toISOString(),
    }
    mockContacts[index] = updatedContact
    return updatedContact
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('contacts')
    .update({
      ...updates,
      full_name: updates.first_name || updates.last_name
        ? `${updates.first_name} ${updates.last_name}`.trim()
        : undefined,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating contact:', error)
    return null
  }

  return data as Contact
}

export async function deleteContact(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockContacts.findIndex(c => c.id === id)
    if (index === -1) return false
    mockContacts.splice(index, 1)
    return true
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting contact:', error)
    return false
  }

  return true
}

export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Trade Show',
  'Cold Call',
  'Google',
  'Social Media',
  'Word of Mouth',
  'Architect Referral',
  'Contractor Referral',
  'Other',
]

export const SALUTATIONS = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.']
