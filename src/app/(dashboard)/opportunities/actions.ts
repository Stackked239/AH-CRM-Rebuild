'use server'

import { revalidatePath } from 'next/cache'
import { createOpportunity, updateOpportunity, deleteOpportunity as deleteOpportunityData } from '@/lib/data/opportunities'
import { Opportunity } from '@/types/database'

export async function createOpportunityAction(data: Partial<Opportunity>): Promise<Opportunity | null> {
  const opportunity = await createOpportunity(data)
  if (opportunity) {
    revalidatePath('/opportunities')
    revalidatePath('/dashboard')
  }
  return opportunity
}

export async function updateOpportunityAction(id: string, data: Partial<Opportunity>): Promise<Opportunity | null> {
  const opportunity = await updateOpportunity(id, data)
  if (opportunity) {
    revalidatePath('/opportunities')
    revalidatePath(`/opportunities/${id}`)
    revalidatePath('/dashboard')
  }
  return opportunity
}

export async function deleteOpportunityAction(id: string): Promise<boolean> {
  const success = await deleteOpportunityData(id)
  if (success) {
    revalidatePath('/opportunities')
    revalidatePath('/dashboard')
  }
  return success
}

export async function updateOpportunityStageAction(id: string, stageName: string): Promise<Opportunity | null> {
  return updateOpportunityAction(id, {
    stage_name: stageName as Opportunity['stage_name'],
    last_stage_change_date: new Date().toISOString(),
  })
}
