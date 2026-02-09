'use server'

import { revalidatePath } from 'next/cache'
import {
  updateIntegration,
  toggleIntegration as toggleIntegrationData,
  testIntegration as testIntegrationData,
} from '@/lib/data/integrations'
import type { IntegrationName, IntegrationStatus } from '@/types/database'

export async function updateIntegrationAction(
  name: IntegrationName,
  updates: {
    is_enabled?: boolean
    config?: Record<string, unknown>
    status?: IntegrationStatus
    error_message?: string | null
  }
) {
  const integration = await updateIntegration(name, updates)
  if (integration) {
    revalidatePath('/settings/integrations')
  }
  return integration
}

export async function toggleIntegrationAction(name: IntegrationName, enabled: boolean) {
  const integration = await toggleIntegrationData(name, enabled)
  if (integration) {
    revalidatePath('/settings/integrations')
  }
  return integration
}

export async function testIntegrationAction(name: IntegrationName) {
  const result = await testIntegrationData(name)
  revalidatePath('/settings/integrations')
  return result
}
