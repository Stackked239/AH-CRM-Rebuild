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
  },
  {
    id: 'c0000001-0000-0000-0000-000000000003',
    account_id: 'a0000001-0000-0000-0000-000000000003',
    salutation: 'Mr.',
    first_name: 'Michael',
    last_name: 'Reynolds',
    full_name: 'Michael Reynolds',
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
  },
  {
    id: 'c0000001-0000-0000-0000-000000000004',
    account_id: 'a0000001-0000-0000-0000-000000000004',
    salutation: 'Ms.',
    first_name: 'Emily',
    last_name: 'Garrett',
    full_name: 'Emily Garrett',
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
  },
  {
    id: 'c0000001-0000-0000-0000-000000000005',
    account_id: 'a0000001-0000-0000-0000-000000000005',
    salutation: 'Dr.',
    first_name: 'Robert',
    last_name: 'Williams',
    full_name: 'Dr. Robert Williams',
    phone: '(843) 555-1005',
    mobile_phone: '(843) 555-1105',
    home_phone: '(843) 555-1205',
    other_phone: null,
    email: 'rwilliams@charlestonmed.com',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Phone',
    has_opted_out_of_email: false,
    birthdate: '1962-03-22',
    description: 'Collector of historic homes, very detail-oriented on restoration quality',
    lead_source: 'Architect Referral',
    first_call_datetime: '2025-11-15T14:00:00Z',
    first_email_datetime: '2025-11-14T09:00:00Z',
    last_activity_date: '2026-02-01T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-11-14T08:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
    last_viewed_at: '2026-02-03T14:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000006',
    account_id: 'a0000001-0000-0000-0000-000000000006',
    salutation: 'Mrs.',
    first_name: 'Linda',
    last_name: 'Patterson',
    full_name: 'Linda Patterson',
    phone: '(205) 555-1006',
    mobile_phone: '(205) 555-1106',
    home_phone: null,
    other_phone: null,
    email: 'linda.patterson@gmail.com',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Recently purchased Victorian, interested in comprehensive restoration',
    lead_source: 'Google',
    first_call_datetime: null,
    first_email_datetime: '2026-01-10T11:00:00Z',
    last_activity_date: '2026-01-25T11:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-25T11:30:00Z',
    last_viewed_at: null,
  },
  {
    id: 'c0000001-0000-0000-0000-000000000007',
    account_id: 'a0000001-0000-0000-0000-000000000007',
    salutation: 'Mr.',
    first_name: 'James',
    last_name: 'Anderson',
    full_name: 'James Anderson',
    phone: '(904) 555-1007',
    mobile_phone: '(904) 555-1107',
    home_phone: null,
    other_phone: null,
    email: 'janderson@andersonlaw.com',
    title: 'Attorney',
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: '1970-08-15',
    description: 'Art glass enthusiast, wants authentic period restoration',
    lead_source: 'Word of Mouth',
    first_call_datetime: '2025-12-22T10:00:00Z',
    first_email_datetime: '2025-12-20T14:00:00Z',
    last_activity_date: '2026-02-02T09:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-12-20T10:00:00Z',
    updated_at: '2026-02-02T09:00:00Z',
    last_viewed_at: '2026-02-04T08:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000008',
    account_id: 'a0000001-0000-0000-0000-000000000008',
    salutation: 'Rev.',
    first_name: 'Thomas',
    last_name: 'Henderson',
    full_name: 'Rev. Thomas Henderson',
    phone: '(478) 555-1008',
    mobile_phone: '(478) 555-1108',
    home_phone: null,
    other_phone: null,
    email: 'pastor@firstmethodistmacon.org',
    title: 'Senior Pastor',
    position_title: 'Senior Pastor',
    department: 'Ministry',
    preferred_contact_method: 'Phone',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Decision maker for church restoration, working with building committee',
    lead_source: 'Referral',
    first_call_datetime: '2025-10-08T11:00:00Z',
    first_email_datetime: '2025-10-05T15:00:00Z',
    last_activity_date: '2026-01-18T14:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-10-05T10:00:00Z',
    updated_at: '2026-01-18T14:00:00Z',
    last_viewed_at: '2026-01-20T10:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000009',
    account_id: 'a0000001-0000-0000-0000-000000000009',
    salutation: 'Ms.',
    first_name: 'Catherine',
    last_name: 'Beaumont',
    full_name: 'Catherine Beaumont',
    phone: '(504) 555-1009',
    mobile_phone: '(504) 555-1109',
    home_phone: null,
    other_phone: null,
    email: 'cbeaumont@riverfronthotels.com',
    title: 'VP of Operations',
    position_title: 'VP of Operations',
    department: 'Operations',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Main contact for hotel group restoration projects, manages multiple properties',
    lead_source: 'Trade Show',
    first_call_datetime: '2025-09-15T10:00:00Z',
    first_email_datetime: '2025-09-12T14:00:00Z',
    last_activity_date: '2026-02-03T16:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-09-12T09:00:00Z',
    updated_at: '2026-02-03T16:00:00Z',
    last_viewed_at: '2026-02-04T11:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000010',
    account_id: 'a0000001-0000-0000-0000-000000000010',
    salutation: 'Mr.',
    first_name: 'David',
    last_name: 'Thompson',
    full_name: 'David Thompson',
    phone: '(904) 555-1010',
    mobile_phone: '(904) 555-1110',
    home_phone: null,
    other_phone: null,
    email: 'dthompson@staugustine.net',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Text',
    has_opted_out_of_email: false,
    birthdate: '1985-11-03',
    description: 'Young professional, bought historic home, interested in shutter restoration',
    lead_source: 'Social Media',
    first_call_datetime: null,
    first_email_datetime: '2025-12-02T16:00:00Z',
    last_activity_date: '2026-01-15T13:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-12-01T08:00:00Z',
    updated_at: '2026-01-15T13:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'c0000001-0000-0000-0000-000000000011',
    account_id: 'a0000001-0000-0000-0000-000000000011',
    salutation: 'Dr.',
    first_name: 'Margaret',
    last_name: 'Chen',
    full_name: 'Dr. Margaret Chen',
    phone: '(251) 555-1011',
    mobile_phone: '(251) 555-1111',
    home_phone: null,
    other_phone: null,
    email: 'mchen@coastalartsmuseum.org',
    title: 'Museum Director',
    position_title: 'Museum Director',
    department: 'Administration',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Leading steel window restoration project, works with board of directors',
    lead_source: 'Contractor Referral',
    first_call_datetime: '2025-08-25T14:00:00Z',
    first_email_datetime: '2025-08-20T10:00:00Z',
    last_activity_date: '2026-01-22T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-08-20T09:00:00Z',
    updated_at: '2026-01-22T10:00:00Z',
    last_viewed_at: '2026-01-28T09:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000012',
    account_id: 'a0000001-0000-0000-0000-000000000012',
    salutation: 'Mrs.',
    first_name: 'Victoria',
    last_name: 'Crawford',
    full_name: 'Victoria Crawford',
    phone: '(404) 555-1012',
    mobile_phone: '(404) 555-1112',
    home_phone: '(404) 555-1212',
    other_phone: null,
    email: 'victoria.crawford@buckhead.net',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Phone',
    has_opted_out_of_email: false,
    birthdate: '1958-07-20',
    description: 'High-end restoration client, quality and authenticity are paramount',
    lead_source: 'Architect Referral',
    first_call_datetime: '2026-01-22T10:00:00Z',
    first_email_datetime: '2026-01-20T15:00:00Z',
    last_activity_date: '2026-02-04T09:30:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-20T10:00:00Z',
    updated_at: '2026-02-04T09:30:00Z',
    last_viewed_at: '2026-02-05T08:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000013',
    account_id: 'a0000001-0000-0000-0000-000000000013',
    salutation: 'Mr.',
    first_name: 'William',
    last_name: 'Foster',
    full_name: 'William Foster',
    phone: '(850) 555-1013',
    mobile_phone: '(850) 555-1113',
    home_phone: null,
    other_phone: null,
    email: 'wfoster@heritagecounty.gov',
    title: 'Facilities Director',
    position_title: 'Facilities Director',
    department: 'Public Works',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Government contact managing courthouse restoration, grant-funded project',
    lead_source: 'Cold Call',
    first_call_datetime: '2025-07-18T11:00:00Z',
    first_email_datetime: '2025-07-15T14:00:00Z',
    last_activity_date: '2026-01-30T11:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-07-15T10:00:00Z',
    updated_at: '2026-01-30T11:00:00Z',
    last_viewed_at: '2026-02-01T14:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000014',
    account_id: 'a0000001-0000-0000-0000-000000000014',
    salutation: 'Ms.',
    first_name: 'Rachel',
    last_name: 'Mitchell',
    full_name: 'Rachel Mitchell',
    phone: '(305) 555-1014',
    mobile_phone: '(305) 555-1114',
    home_phone: null,
    other_phone: null,
    email: 'rachel.m@keywestliving.com',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Text',
    has_opted_out_of_email: false,
    birthdate: '1978-04-12',
    description: 'Key West cottage owner, concerned about hurricane protection with historic aesthetics',
    lead_source: 'Google',
    first_call_datetime: '2025-12-01T15:00:00Z',
    first_email_datetime: '2025-11-28T11:00:00Z',
    last_activity_date: '2026-01-12T15:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2025-11-28T11:00:00Z',
    updated_at: '2026-01-12T15:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'c0000001-0000-0000-0000-000000000015',
    account_id: 'a0000001-0000-0000-0000-000000000015',
    salutation: 'Mr.',
    first_name: 'Charles',
    last_name: 'Whitfield',
    full_name: 'Charles Whitfield',
    phone: '(850) 555-1015',
    mobile_phone: '(850) 555-1115',
    home_phone: null,
    other_phone: null,
    email: 'cwhitfield@oakwoodacademy.edu',
    title: 'Head of School',
    position_title: 'Head of School',
    department: 'Administration',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Leading multi-phase campus restoration, budget conscious but quality focused',
    lead_source: 'Referral',
    first_call_datetime: '2025-06-05T10:00:00Z',
    first_email_datetime: '2025-06-01T14:00:00Z',
    last_activity_date: '2026-02-03T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-06-01T09:00:00Z',
    updated_at: '2026-02-03T10:00:00Z',
    last_viewed_at: '2026-02-04T15:00:00Z',
  },
  {
    id: 'c0000001-0000-0000-0000-000000000016',
    account_id: 'a0000001-0000-0000-0000-000000000002',
    salutation: 'Mr.',
    first_name: 'Richard',
    last_name: 'Smith',
    full_name: 'Richard Smith',
    phone: '(407) 555-1016',
    mobile_phone: '(407) 555-1116',
    home_phone: null,
    other_phone: null,
    email: 'richard@smithestate.com',
    title: null,
    position_title: 'Homeowner',
    department: null,
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: '1972-09-08',
    description: 'Secondary contact for Smith Estate, handles scheduling and logistics',
    lead_source: 'Referral',
    first_call_datetime: '2026-01-08T14:00:00Z',
    first_email_datetime: null,
    last_activity_date: '2026-01-18T11:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000002',
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-08T10:00:00Z',
    updated_at: '2026-01-18T11:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'c0000001-0000-0000-0000-000000000017',
    account_id: 'a0000001-0000-0000-0000-000000000009',
    salutation: 'Mr.',
    first_name: 'Antoine',
    last_name: 'Dubois',
    full_name: 'Antoine Dubois',
    phone: '(504) 555-1017',
    mobile_phone: '(504) 555-1117',
    home_phone: null,
    other_phone: null,
    email: 'adubois@riverfronthotels.com',
    title: 'Property Manager',
    position_title: 'Property Manager',
    department: 'Facilities',
    preferred_contact_method: 'Phone',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'On-site contact for French Quarter property, coordinates with crews',
    lead_source: 'Trade Show',
    first_call_datetime: '2025-10-01T11:00:00Z',
    first_email_datetime: '2025-09-28T10:00:00Z',
    last_activity_date: '2026-01-28T14:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-09-28T09:00:00Z',
    updated_at: '2026-01-28T14:00:00Z',
    last_viewed_at: null,
  },
  {
    id: 'c0000001-0000-0000-0000-000000000018',
    account_id: 'a0000001-0000-0000-0000-000000000008',
    salutation: 'Mrs.',
    first_name: 'Dorothy',
    last_name: 'Barnes',
    full_name: 'Dorothy Barnes',
    phone: '(478) 555-1018',
    mobile_phone: '(478) 555-1118',
    home_phone: null,
    other_phone: null,
    email: 'dbarnes@firstmethodistmacon.org',
    title: 'Building Committee Chair',
    position_title: 'Committee Chair',
    department: 'Volunteers',
    preferred_contact_method: 'Email',
    has_opted_out_of_email: false,
    birthdate: null,
    description: 'Heads building committee, manages restoration fund and volunteers',
    lead_source: 'Referral',
    first_call_datetime: '2025-10-12T14:00:00Z',
    first_email_datetime: '2025-10-10T11:00:00Z',
    last_activity_date: '2026-01-15T10:00:00Z',
    owner_id: '00000000-0000-0000-0000-000000000003',
    created_by: '00000000-0000-0000-0000-000000000003',
    created_at: '2025-10-10T09:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
    last_viewed_at: null,
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getContacts(
  filter?: ContactsFilter,
  sort?: ContactsSort
): Promise<Contact[]> {
  if (isDevMode) {
    // Populate account relation for each contact
    const { getAccounts } = await import('./accounts')
    const allAccounts = await getAccounts()
    let result = mockContacts.map(c => ({
      ...c,
      account: allAccounts.find(a => a.id === c.account_id) || undefined,
    }))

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
    if (!contact) return null

    // Populate account relation
    const { getAccounts } = await import('./accounts')
    const allAccounts = await getAccounts()

    return {
      ...contact,
      account: allAccounts.find(a => a.id === contact.account_id) || undefined,
    }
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
