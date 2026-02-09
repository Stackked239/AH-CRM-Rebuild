'use server'

import { revalidatePath } from 'next/cache'
import {
  updatePipelineStage,
  reorderPipelineStages as reorderPipelineStagesData,
  createLeadSource,
  updateLeadSource,
  deleteLeadSource as deleteLeadSourceData,
  updateActivityType,
} from '@/lib/data/system-settings'
import type { PipelineStage, LeadSource, ActivityTypeConfig } from '@/lib/data/system-settings'

// Pipeline Stages Actions
export async function updatePipelineStageAction(
  id: string,
  updates: Partial<Pick<PipelineStage, 'display_order' | 'color' | 'probability' | 'is_active'>>
): Promise<PipelineStage | null> {
  const stage = await updatePipelineStage(id, updates)
  if (stage) {
    revalidatePath('/settings/system')
  }
  return stage
}

export async function reorderPipelineStagesAction(stageIds: string[]): Promise<boolean> {
  const success = await reorderPipelineStagesData(stageIds)
  if (success) {
    revalidatePath('/settings/system')
  }
  return success
}

// Lead Sources Actions
export async function createLeadSourceAction(name: string): Promise<LeadSource | null> {
  const source = await createLeadSource(name)
  if (source) {
    revalidatePath('/settings/system')
  }
  return source
}

export async function updateLeadSourceAction(
  id: string,
  updates: Partial<Pick<LeadSource, 'name' | 'is_active' | 'display_order'>>
): Promise<LeadSource | null> {
  const source = await updateLeadSource(id, updates)
  if (source) {
    revalidatePath('/settings/system')
  }
  return source
}

export async function deleteLeadSourceAction(id: string): Promise<boolean> {
  const success = await deleteLeadSourceData(id)
  if (success) {
    revalidatePath('/settings/system')
  }
  return success
}

// Activity Types Actions
export async function updateActivityTypeAction(
  id: string,
  updates: Partial<Pick<ActivityTypeConfig, 'label' | 'icon' | 'is_meaningful' | 'is_active'>>
): Promise<ActivityTypeConfig | null> {
  const type = await updateActivityType(id, updates)
  if (type) {
    revalidatePath('/settings/system')
  }
  return type
}
