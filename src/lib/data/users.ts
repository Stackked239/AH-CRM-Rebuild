import { createClient } from '@/lib/supabase/server'
import type { User, UserRole } from '@/types/database'

// Mock data for development mode
const mockUsers: User[] = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'admin@austinhardware.com',
    full_name: 'System Admin',
    role: 'admin',
    avatar_url: null,
    phone: '(407) 555-0001',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    email: 'austin.warren@austinhardware.com',
    full_name: 'Austin Warren',
    role: 'owner_executive',
    avatar_url: null,
    phone: '(407) 555-0002',
    is_active: true,
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-01-15T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    email: 'marcus.chen@austinhardware.com',
    full_name: 'Marcus Chen',
    role: 'sales_manager',
    avatar_url: null,
    phone: '(407) 555-0003',
    is_active: true,
    created_at: '2024-02-01T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000004',
    email: 'david.rodriguez@austinhardware.com',
    full_name: 'David Rodriguez',
    role: 'field_crew',
    avatar_url: null,
    phone: '(407) 555-0004',
    is_active: true,
    created_at: '2024-03-01T00:00:00Z',
    updated_at: '2024-03-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000005',
    email: 'jennifer.brooks@austinhardware.com',
    full_name: 'Jennifer Brooks',
    role: 'finance',
    avatar_url: null,
    phone: '(407) 555-0005',
    is_active: true,
    created_at: '2024-03-15T00:00:00Z',
    updated_at: '2024-03-15T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000006',
    email: 'mike.thompson@austinhardware.com',
    full_name: 'Mike Thompson',
    role: 'sales_rep',
    avatar_url: null,
    phone: '(407) 555-0006',
    is_active: true,
    created_at: '2024-04-01T00:00:00Z',
    updated_at: '2024-04-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000007',
    email: 'sarah.martinez@austinhardware.com',
    full_name: 'Sarah Martinez',
    role: 'sales_rep',
    avatar_url: null,
    phone: '(407) 555-0007',
    is_active: true,
    created_at: '2024-05-01T00:00:00Z',
    updated_at: '2024-05-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000008',
    email: 'james.wilson@austinhardware.com',
    full_name: 'James Wilson',
    role: 'field_crew',
    avatar_url: null,
    phone: '(407) 555-0008',
    is_active: true,
    created_at: '2024-06-01T00:00:00Z',
    updated_at: '2024-06-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000009',
    email: 'robert.garcia@austinhardware.com',
    full_name: 'Robert Garcia',
    role: 'field_crew',
    avatar_url: null,
    phone: '(407) 555-0009',
    is_active: true,
    created_at: '2024-07-01T00:00:00Z',
    updated_at: '2024-07-01T00:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000010',
    email: 'lisa.johnson@austinhardware.com',
    full_name: 'Lisa Johnson',
    role: 'admin',
    avatar_url: null,
    phone: '(407) 555-0010',
    is_active: false,
    created_at: '2024-02-15T00:00:00Z',
    updated_at: '2025-08-01T00:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'sales_rep', label: 'Sales Rep' },
  { value: 'sales_manager', label: 'Sales Manager' },
  { value: 'admin', label: 'Administrator' },
  { value: 'finance', label: 'Finance' },
  { value: 'owner_executive', label: 'Owner/Executive' },
  { value: 'field_crew', label: 'Field Crew' },
]

export async function getUsers(includeInactive = false): Promise<User[]> {
  if (isDevMode) {
    return includeInactive ? mockUsers : mockUsers.filter(u => u.is_active)
  }

  const supabase = await createClient()
  let query = supabase
    .from('users')
    .select('*')
    .order('full_name', { ascending: true })

  if (!includeInactive) {
    query = query.eq('is_active', true)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }

  return data as User[]
}

export async function getUser(id: string): Promise<User | null> {
  if (isDevMode) {
    return mockUsers.find(u => u.id === id) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching user:', error)
    return null
  }

  return data as User
}

export async function createUser(user: {
  email: string
  full_name: string
  role: UserRole
  phone?: string | null
}): Promise<User | null> {
  if (isDevMode) {
    const newUser: User = {
      id: crypto.randomUUID(),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      avatar_url: null,
      phone: user.phone || null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockUsers.push(newUser)
    return newUser
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .insert({
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone || null,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating user:', error)
    return null
  }

  return data as User
}

export async function updateUser(
  id: string,
  updates: Partial<Pick<User, 'full_name' | 'role' | 'phone' | 'email'>>
): Promise<User | null> {
  if (isDevMode) {
    const index = mockUsers.findIndex(u => u.id === id)
    if (index === -1) return null

    mockUsers[index] = {
      ...mockUsers[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockUsers[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating user:', error)
    return null
  }

  return data as User
}

export async function deactivateUser(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockUsers.findIndex(u => u.id === id)
    if (index === -1) return false

    mockUsers[index] = {
      ...mockUsers[index],
      is_active: false,
      updated_at: new Date().toISOString(),
    }
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('users')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    console.error('Error deactivating user:', error)
    return false
  }

  return true
}

export async function reactivateUser(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockUsers.findIndex(u => u.id === id)
    if (index === -1) return false

    mockUsers[index] = {
      ...mockUsers[index],
      is_active: true,
      updated_at: new Date().toISOString(),
    }
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('users')
    .update({
      is_active: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    console.error('Error reactivating user:', error)
    return false
  }

  return true
}
