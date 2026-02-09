'use server'

import { approveProposal, requestChanges } from '@/lib/data/proposals'
import type { TreatmentTier } from '@/types/database'
import { revalidatePath } from 'next/cache'

export interface ActionResult {
  success: boolean
  error?: string
}

export async function approveProposalAction(
  token: string,
  tier: TreatmentTier,
  approverName: string
): Promise<ActionResult> {
  if (!approverName.trim()) {
    return { success: false, error: 'Please enter your name' }
  }

  if (!tier) {
    return { success: false, error: 'Please select a tier' }
  }

  const result = await approveProposal(token, approverName.trim(), tier)

  if (result.success) {
    revalidatePath(`/proposal/${token}`)
  }

  return result
}

export async function requestChangesAction(
  token: string,
  notes: string
): Promise<ActionResult> {
  if (!notes.trim()) {
    return { success: false, error: 'Please provide details about the changes you need' }
  }

  const result = await requestChanges(token, notes.trim())

  if (result.success) {
    revalidatePath(`/proposal/${token}`)
  }

  return result
}
