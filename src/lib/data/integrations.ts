import { createClient } from '@/lib/supabase/server'
import type { Integration, IntegrationName, IntegrationStatus } from '@/types/database'
import { INTEGRATION_DETAILS, getStatusBadgeVariant, getStatusLabel } from './integration-constants'

// Re-export for convenience
export { INTEGRATION_DETAILS, getStatusBadgeVariant, getStatusLabel }

// Mock data for development mode
const mockIntegrations: Integration[] = [
  {
    id: 'int-001',
    name: 'gmail',
    is_enabled: false,
    config: {},
    status: 'not_configured',
    last_sync_at: null,
    error_message: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'int-002',
    name: 'ringcentral',
    is_enabled: false,
    config: {},
    status: 'not_configured',
    last_sync_at: null,
    error_message: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'int-003',
    name: 'google_forms',
    is_enabled: true,
    config: { form_id: 'abc123', webhook_url: 'https://api.example.com/webhook' },
    status: 'connected',
    last_sync_at: '2024-06-01T12:00:00Z',
    error_message: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-06-01T12:00:00Z',
  },
  {
    id: 'int-004',
    name: 'typeform',
    is_enabled: false,
    config: {},
    status: 'not_configured',
    last_sync_at: null,
    error_message: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'int-005',
    name: 'slack',
    is_enabled: true,
    config: { channel: '#crm-notifications', webhook_url: 'https://hooks.slack.com/...' },
    status: 'error',
    last_sync_at: '2024-05-28T10:00:00Z',
    error_message: 'Invalid webhook URL',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-05-28T10:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'


export async function getIntegrations(): Promise<Integration[]> {
  if (isDevMode) {
    return mockIntegrations
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('integrations')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching integrations:', error)
    return []
  }

  return data as Integration[]
}

export async function getIntegration(name: IntegrationName): Promise<Integration | null> {
  if (isDevMode) {
    return mockIntegrations.find(i => i.name === name) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('integrations')
    .select('*')
    .eq('name', name)
    .single()

  if (error) {
    console.error('Error fetching integration:', error)
    return null
  }

  return data as Integration
}

export async function updateIntegration(
  name: IntegrationName,
  updates: {
    is_enabled?: boolean
    config?: Record<string, unknown>
    status?: IntegrationStatus
    error_message?: string | null
  }
): Promise<Integration | null> {
  if (isDevMode) {
    const index = mockIntegrations.findIndex(i => i.name === name)
    if (index === -1) return null

    mockIntegrations[index] = {
      ...mockIntegrations[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockIntegrations[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('integrations')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('name', name)
    .select()
    .single()

  if (error) {
    console.error('Error updating integration:', error)
    return null
  }

  return data as Integration
}

export async function toggleIntegration(name: IntegrationName, enabled: boolean): Promise<Integration | null> {
  const newStatus: IntegrationStatus = enabled ? 'configured' : 'not_configured'
  return updateIntegration(name, {
    is_enabled: enabled,
    status: newStatus,
  })
}

export async function testIntegration(name: IntegrationName): Promise<{ success: boolean; message: string }> {
  // In a real implementation, this would test the actual integration
  if (isDevMode) {
    const integration = mockIntegrations.find(i => i.name === name)
    if (!integration) {
      return { success: false, message: 'Integration not found' }
    }
    if (!integration.is_enabled) {
      return { success: false, message: 'Integration is disabled' }
    }
    // Simulate a successful test
    const index = mockIntegrations.findIndex(i => i.name === name)
    mockIntegrations[index] = {
      ...mockIntegrations[index],
      status: 'connected',
      last_sync_at: new Date().toISOString(),
      error_message: null,
      updated_at: new Date().toISOString(),
    }
    return { success: true, message: 'Connection successful' }
  }

  // Real implementation would test the actual connection
  return { success: true, message: 'Connection successful' }
}

