import { createClient } from '@/lib/supabase/server'
import type {
  BidSheet,
  BidSheetFinancials,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  BidSheetMiscItem,
  BidSheetSalesSummary,
  BidSheetTravel,
  TreatmentTier,
} from '@/types/database'
import {
  getBidSheetByToken,
  getBidSheetFinancials,
  getBidSheetWindows,
  getBidSheetDoors,
  getBidSheetShutters,
  getBidSheetMiscItems,
  getBidSheetSalesSummary,
  getBidSheetTravel,
} from './bid-sheets'
import { generateSalesSummary, type SalesSummaryTotals } from '@/lib/calculations/sales-summary'
import { DEFAULT_FINANCIALS } from './bid-sheets'

export interface ProposalData {
  bidSheet: BidSheet
  financials: BidSheetFinancials
  windows: BidSheetWindow[]
  doors: BidSheetDoor[]
  shutters: BidSheetShutter[]
  miscItems: BidSheetMiscItem[]
  salesSummary: BidSheetSalesSummary | null
  travel: BidSheetTravel | null
  calculatedSummary: SalesSummaryTotals
  opportunityName: string
  opportunityAddress: string
}

/**
 * Get proposal data by public token for the customer-facing view
 */
export async function getProposalByToken(token: string): Promise<ProposalData | null> {
  const bidSheet = await getBidSheetByToken(token)
  if (!bidSheet) return null

  const [financials, windows, doors, shutters, miscItems, salesSummary, travel] = await Promise.all([
    getBidSheetFinancials(bidSheet.id),
    getBidSheetWindows(bidSheet.id),
    getBidSheetDoors(bidSheet.id),
    getBidSheetShutters(bidSheet.id),
    getBidSheetMiscItems(bidSheet.id),
    getBidSheetSalesSummary(bidSheet.id),
    getBidSheetTravel(bidSheet.id),
  ])

  // Use default financials if none exist
  const effectiveFinancials: BidSheetFinancials = financials || {
    id: '',
    bid_sheet_id: bidSheet.id,
    ...DEFAULT_FINANCIALS,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  // Calculate the sales summary
  const calculatedSummary = generateSalesSummary(
    windows,
    doors,
    shutters,
    miscItems,
    travel,
    effectiveFinancials
  )

  // Build opportunity address from the opportunity relation
  const opportunity = bidSheet.opportunity as {
    id: string
    name: string
    street?: string | null
    city_town?: string | null
    state?: string | null
    zip_code?: string | null
  } | undefined

  const addressParts = [
    opportunity?.street,
    opportunity?.city_town,
    opportunity?.state,
    opportunity?.zip_code,
  ].filter(Boolean)

  return {
    bidSheet,
    financials: effectiveFinancials,
    windows,
    doors,
    shutters,
    miscItems,
    salesSummary,
    travel,
    calculatedSummary,
    opportunityName: opportunity?.name || 'Untitled Project',
    opportunityAddress: addressParts.join(', ') || 'Address not specified',
  }
}

/**
 * Approve a proposal with the selected tier
 */
export async function approveProposal(
  token: string,
  approverName: string,
  selectedTier: TreatmentTier
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  // Find the bid sheet by token
  const { data: bidSheet, error: fetchError } = await supabase
    .from('bid_sheets')
    .select('id, status')
    .eq('public_token', token)
    .single()

  if (fetchError || !bidSheet) {
    return { success: false, error: 'Proposal not found' }
  }

  if (bidSheet.status === 'approved') {
    return { success: false, error: 'This proposal has already been approved' }
  }

  // Update the bid sheet status to approved
  const { error: updateError } = await supabase
    .from('bid_sheets')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by_name: approverName,
      // Store the selected tier in a JSON field or separate column if available
      // For now, we'll append it to change_request_notes as metadata
      change_request_notes: JSON.stringify({ selected_tier: selectedTier }),
    })
    .eq('id', bidSheet.id)

  if (updateError) {
    console.error('Error approving proposal:', updateError)
    return { success: false, error: 'Failed to approve proposal' }
  }

  // Update the related opportunity stage to "Closed Won"
  const { data: fullBidSheet } = await supabase
    .from('bid_sheets')
    .select('opportunity_id')
    .eq('id', bidSheet.id)
    .single()

  if (fullBidSheet?.opportunity_id) {
    await supabase
      .from('opportunities')
      .update({ stage_name: 'Closed Won' })
      .eq('id', fullBidSheet.opportunity_id)
  }

  return { success: true }
}

/**
 * Submit a change request for a proposal
 */
export async function requestChanges(
  token: string,
  notes: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  // Find the bid sheet by token
  const { data: bidSheet, error: fetchError } = await supabase
    .from('bid_sheets')
    .select('id, status')
    .eq('public_token', token)
    .single()

  if (fetchError || !bidSheet) {
    return { success: false, error: 'Proposal not found' }
  }

  if (bidSheet.status === 'approved') {
    return { success: false, error: 'Cannot request changes on an approved proposal' }
  }

  // Update the bid sheet status to changes_requested
  const { error: updateError } = await supabase
    .from('bid_sheets')
    .update({
      status: 'changes_requested',
      change_request_notes: notes,
    })
    .eq('id', bidSheet.id)

  if (updateError) {
    console.error('Error requesting changes:', updateError)
    return { success: false, error: 'Failed to submit change request' }
  }

  return { success: true }
}

/**
 * Get the selected tier from an approved proposal
 */
export function getSelectedTierFromNotes(notes: string | null): TreatmentTier | null {
  if (!notes) return null
  try {
    const parsed = JSON.parse(notes)
    return parsed.selected_tier || null
  } catch {
    return null
  }
}
