'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type {
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  BidSheetMiscItem,
  BidSheetTravel,
  BidSheetFinancials,
  BidSheetStatus,
} from '@/types/database'
import { type FullBidSheetData } from '@/lib/data/bid-sheets'

// Check if we're in dev mode (mock data)
const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// Response types for consistent error handling
export type ActionResponse<T = void> = {
  success: true
  data: T
} | {
  success: false
  error: string
}

// ============================================
// WINDOWS
// ============================================

export async function saveBidSheetWindows(
  bidSheetId: string,
  windows: BidSheetWindow[]
): Promise<ActionResponse<BidSheetWindow[]>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: windows }
  }

  try {
    const supabase = await createClient()

    // Get existing windows for this bid sheet
    const { data: existingWindows, error: fetchError } = await supabase
      .from('bid_sheet_windows')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)

    if (fetchError) {
      console.error('Error fetching existing windows:', fetchError)
      return { success: false, error: 'Failed to fetch existing windows' }
    }

    const existingIds = new Set(existingWindows?.map(w => w.id) || [])
    const incomingIds = new Set(windows.map(w => w.id))

    // Find windows to delete (exist in DB but not in incoming)
    const idsToDelete = Array.from(existingIds).filter(id => !incomingIds.has(id))

    // Find windows to insert (new ones without existing DB id) vs update
    const windowsToInsert: Partial<BidSheetWindow>[] = []
    const windowsToUpdate: BidSheetWindow[] = []

    for (const window of windows) {
      if (existingIds.has(window.id)) {
        windowsToUpdate.push(window)
      } else {
        // Strip id for insert, let DB generate it
        const { id, created_at, updated_at, ...insertData } = window
        windowsToInsert.push({
          ...insertData,
          bid_sheet_id: bidSheetId,
        })
      }
    }

    // Delete removed windows
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('bid_sheet_windows')
        .delete()
        .in('id', idsToDelete)

      if (deleteError) {
        console.error('Error deleting windows:', deleteError)
        return { success: false, error: 'Failed to delete removed windows' }
      }
    }

    // Insert new windows
    let insertedWindows: BidSheetWindow[] = []
    if (windowsToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_windows')
        .insert(windowsToInsert)
        .select()

      if (insertError) {
        console.error('Error inserting windows:', insertError)
        return { success: false, error: 'Failed to insert new windows' }
      }
      insertedWindows = inserted as BidSheetWindow[]
    }

    // Update existing windows
    const updatedWindows: BidSheetWindow[] = []
    for (const window of windowsToUpdate) {
      const { created_at, ...updateData } = window
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_windows')
        .update(updateData)
        .eq('id', window.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating window:', updateError)
        return { success: false, error: `Failed to update window ${window.id}` }
      }
      updatedWindows.push(updated as BidSheetWindow)
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)

    return {
      success: true,
      data: [...insertedWindows, ...updatedWindows].sort((a, b) => a.row_number - b.row_number),
    }
  } catch (error) {
    console.error('Unexpected error saving windows:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// DOORS
// ============================================

export async function saveBidSheetDoors(
  bidSheetId: string,
  doors: BidSheetDoor[]
): Promise<ActionResponse<BidSheetDoor[]>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: doors }
  }

  try {
    const supabase = await createClient()

    // Get existing doors for this bid sheet
    const { data: existingDoors, error: fetchError } = await supabase
      .from('bid_sheet_doors')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)

    if (fetchError) {
      console.error('Error fetching existing doors:', fetchError)
      return { success: false, error: 'Failed to fetch existing doors' }
    }

    const existingIds = new Set(existingDoors?.map(d => d.id) || [])
    const incomingIds = new Set(doors.map(d => d.id))

    // Find doors to delete
    const idsToDelete = Array.from(existingIds).filter(id => !incomingIds.has(id))

    // Find doors to insert vs update
    const doorsToInsert: Partial<BidSheetDoor>[] = []
    const doorsToUpdate: BidSheetDoor[] = []

    for (const door of doors) {
      if (existingIds.has(door.id)) {
        doorsToUpdate.push(door)
      } else {
        const { id, created_at, updated_at, ...insertData } = door
        doorsToInsert.push({
          ...insertData,
          bid_sheet_id: bidSheetId,
        })
      }
    }

    // Delete removed doors
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('bid_sheet_doors')
        .delete()
        .in('id', idsToDelete)

      if (deleteError) {
        console.error('Error deleting doors:', deleteError)
        return { success: false, error: 'Failed to delete removed doors' }
      }
    }

    // Insert new doors
    let insertedDoors: BidSheetDoor[] = []
    if (doorsToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_doors')
        .insert(doorsToInsert)
        .select()

      if (insertError) {
        console.error('Error inserting doors:', insertError)
        return { success: false, error: 'Failed to insert new doors' }
      }
      insertedDoors = inserted as BidSheetDoor[]
    }

    // Update existing doors
    const updatedDoors: BidSheetDoor[] = []
    for (const door of doorsToUpdate) {
      const { created_at, ...updateData } = door
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_doors')
        .update(updateData)
        .eq('id', door.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating door:', updateError)
        return { success: false, error: `Failed to update door ${door.id}` }
      }
      updatedDoors.push(updated as BidSheetDoor)
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)

    return {
      success: true,
      data: [...insertedDoors, ...updatedDoors].sort((a, b) => a.row_number - b.row_number),
    }
  } catch (error) {
    console.error('Unexpected error saving doors:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// SHUTTERS
// ============================================

export async function saveBidSheetShutters(
  bidSheetId: string,
  shutters: BidSheetShutter[]
): Promise<ActionResponse<BidSheetShutter[]>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: shutters }
  }

  try {
    const supabase = await createClient()

    // Get existing shutters for this bid sheet
    const { data: existingShutters, error: fetchError } = await supabase
      .from('bid_sheet_shutters')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)

    if (fetchError) {
      console.error('Error fetching existing shutters:', fetchError)
      return { success: false, error: 'Failed to fetch existing shutters' }
    }

    const existingIds = new Set(existingShutters?.map(s => s.id) || [])
    const incomingIds = new Set(shutters.map(s => s.id))

    // Find shutters to delete
    const idsToDelete = Array.from(existingIds).filter(id => !incomingIds.has(id))

    // Find shutters to insert vs update
    const shuttersToInsert: Partial<BidSheetShutter>[] = []
    const shuttersToUpdate: BidSheetShutter[] = []

    for (const shutter of shutters) {
      if (existingIds.has(shutter.id)) {
        shuttersToUpdate.push(shutter)
      } else {
        const { id, created_at, updated_at, ...insertData } = shutter
        shuttersToInsert.push({
          ...insertData,
          bid_sheet_id: bidSheetId,
        })
      }
    }

    // Delete removed shutters
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('bid_sheet_shutters')
        .delete()
        .in('id', idsToDelete)

      if (deleteError) {
        console.error('Error deleting shutters:', deleteError)
        return { success: false, error: 'Failed to delete removed shutters' }
      }
    }

    // Insert new shutters
    let insertedShutters: BidSheetShutter[] = []
    if (shuttersToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_shutters')
        .insert(shuttersToInsert)
        .select()

      if (insertError) {
        console.error('Error inserting shutters:', insertError)
        return { success: false, error: 'Failed to insert new shutters' }
      }
      insertedShutters = inserted as BidSheetShutter[]
    }

    // Update existing shutters
    const updatedShutters: BidSheetShutter[] = []
    for (const shutter of shuttersToUpdate) {
      const { created_at, ...updateData } = shutter
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_shutters')
        .update(updateData)
        .eq('id', shutter.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating shutter:', updateError)
        return { success: false, error: `Failed to update shutter ${shutter.id}` }
      }
      updatedShutters.push(updated as BidSheetShutter)
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)

    return {
      success: true,
      data: [...insertedShutters, ...updatedShutters].sort((a, b) => a.row_number - b.row_number),
    }
  } catch (error) {
    console.error('Unexpected error saving shutters:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// MISC ITEMS
// ============================================

export async function saveBidSheetMiscItems(
  bidSheetId: string,
  items: BidSheetMiscItem[]
): Promise<ActionResponse<BidSheetMiscItem[]>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: items }
  }

  try {
    const supabase = await createClient()

    // Get existing items for this bid sheet
    const { data: existingItems, error: fetchError } = await supabase
      .from('bid_sheet_misc_items')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)

    if (fetchError) {
      console.error('Error fetching existing misc items:', fetchError)
      return { success: false, error: 'Failed to fetch existing misc items' }
    }

    const existingIds = new Set(existingItems?.map(i => i.id) || [])
    const incomingIds = new Set(items.map(i => i.id))

    // Find items to delete
    const idsToDelete = Array.from(existingIds).filter(id => !incomingIds.has(id))

    // Find items to insert vs update
    const itemsToInsert: Partial<BidSheetMiscItem>[] = []
    const itemsToUpdate: BidSheetMiscItem[] = []

    for (const item of items) {
      if (existingIds.has(item.id)) {
        itemsToUpdate.push(item)
      } else {
        const { id, created_at, updated_at, ...insertData } = item
        itemsToInsert.push({
          ...insertData,
          bid_sheet_id: bidSheetId,
        })
      }
    }

    // Delete removed items
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('bid_sheet_misc_items')
        .delete()
        .in('id', idsToDelete)

      if (deleteError) {
        console.error('Error deleting misc items:', deleteError)
        return { success: false, error: 'Failed to delete removed misc items' }
      }
    }

    // Insert new items
    let insertedItems: BidSheetMiscItem[] = []
    if (itemsToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_misc_items')
        .insert(itemsToInsert)
        .select()

      if (insertError) {
        console.error('Error inserting misc items:', insertError)
        return { success: false, error: 'Failed to insert new misc items' }
      }
      insertedItems = inserted as BidSheetMiscItem[]
    }

    // Update existing items
    const updatedItems: BidSheetMiscItem[] = []
    for (const item of itemsToUpdate) {
      const { created_at, ...updateData } = item
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_misc_items')
        .update(updateData)
        .eq('id', item.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating misc item:', updateError)
        return { success: false, error: `Failed to update misc item ${item.id}` }
      }
      updatedItems.push(updated as BidSheetMiscItem)
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)

    return {
      success: true,
      data: [...insertedItems, ...updatedItems].sort((a, b) => a.row_number - b.row_number),
    }
  } catch (error) {
    console.error('Unexpected error saving misc items:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// TRAVEL
// ============================================

export async function saveBidSheetTravel(
  bidSheetId: string,
  travel: BidSheetTravel
): Promise<ActionResponse<BidSheetTravel>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: travel }
  }

  try {
    const supabase = await createClient()

    // Check if travel record exists
    const { data: existing, error: fetchError } = await supabase
      .from('bid_sheet_travel')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching existing travel:', fetchError)
      return { success: false, error: 'Failed to fetch existing travel' }
    }

    const { id, created_at, updated_at, ...travelData } = travel

    if (existing) {
      // Update existing travel record
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_travel')
        .update(travelData)
        .eq('bid_sheet_id', bidSheetId)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating travel:', updateError)
        return { success: false, error: 'Failed to update travel' }
      }

      revalidatePath(`/bid-sheets/${bidSheetId}`)
      return { success: true, data: updated as BidSheetTravel }
    } else {
      // Insert new travel record
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_travel')
        .insert({ ...travelData, bid_sheet_id: bidSheetId })
        .select()
        .single()

      if (insertError) {
        console.error('Error inserting travel:', insertError)
        return { success: false, error: 'Failed to insert travel' }
      }

      revalidatePath(`/bid-sheets/${bidSheetId}`)
      return { success: true, data: inserted as BidSheetTravel }
    }
  } catch (error) {
    console.error('Unexpected error saving travel:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// FINANCIALS
// ============================================

export async function saveBidSheetFinancials(
  bidSheetId: string,
  financials: BidSheetFinancials
): Promise<ActionResponse<BidSheetFinancials>> {
  // In dev mode, just return success - UI state is already updated
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    return { success: true, data: financials }
  }

  try {
    const supabase = await createClient()

    // Check if financials record exists
    const { data: existing, error: fetchError } = await supabase
      .from('bid_sheet_financials')
      .select('id')
      .eq('bid_sheet_id', bidSheetId)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching existing financials:', fetchError)
      return { success: false, error: 'Failed to fetch existing financials' }
    }

    const { id, created_at, updated_at, ...financialsData } = financials

    if (existing) {
      // Update existing financials record
      const { data: updated, error: updateError } = await supabase
        .from('bid_sheet_financials')
        .update(financialsData)
        .eq('bid_sheet_id', bidSheetId)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating financials:', updateError)
        return { success: false, error: 'Failed to update financials' }
      }

      revalidatePath(`/bid-sheets/${bidSheetId}`)
      return { success: true, data: updated as BidSheetFinancials }
    } else {
      // Insert new financials record
      const { data: inserted, error: insertError } = await supabase
        .from('bid_sheet_financials')
        .insert({ ...financialsData, bid_sheet_id: bidSheetId })
        .select()
        .single()

      if (insertError) {
        console.error('Error inserting financials:', insertError)
        return { success: false, error: 'Failed to insert financials' }
      }

      revalidatePath(`/bid-sheets/${bidSheetId}`)
      return { success: true, data: inserted as BidSheetFinancials }
    }
  } catch (error) {
    console.error('Unexpected error saving financials:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// STATUS UPDATE
// ============================================

export async function updateBidSheetStatus(
  bidSheetId: string,
  status: BidSheetStatus,
  notes?: string
): Promise<ActionResponse<{ status: BidSheetStatus }>> {
  // In dev mode, just return success
  if (isDevMode) {
    revalidatePath(`/bid-sheets/${bidSheetId}`)
    revalidatePath('/bid-sheets')
    return { success: true, data: { status } }
  }

  try {
    const supabase = await createClient()

    const updates: Record<string, unknown> = { status }

    if (status === 'approved') {
      updates.approved_at = new Date().toISOString()
    }

    if (status === 'changes_requested' && notes) {
      updates.change_request_notes = notes
    }

    const { error } = await supabase
      .from('bid_sheets')
      .update(updates)
      .eq('id', bidSheetId)

    if (error) {
      console.error('Error updating bid sheet status:', error)
      return { success: false, error: 'Failed to update bid sheet status' }
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)
    revalidatePath('/bid-sheets')

    return { success: true, data: { status } }
  } catch (error) {
    console.error('Unexpected error updating status:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// ============================================
// COMPLETE SAVE (ALL AT ONCE)
// ============================================

export async function saveBidSheetComplete(
  bidSheetId: string,
  data: {
    windows: BidSheetWindow[]
    doors: BidSheetDoor[]
    shutters: BidSheetShutter[]
    miscItems: BidSheetMiscItem[]
    travel: BidSheetTravel | null
    financials: BidSheetFinancials
  }
): Promise<ActionResponse<{ saved: boolean }>> {
  try {
    // Save all data in parallel where possible
    const results = await Promise.all([
      saveBidSheetWindows(bidSheetId, data.windows),
      saveBidSheetDoors(bidSheetId, data.doors),
      saveBidSheetShutters(bidSheetId, data.shutters),
      saveBidSheetMiscItems(bidSheetId, data.miscItems),
      data.travel ? saveBidSheetTravel(bidSheetId, data.travel) : Promise.resolve({ success: true, data: null } as const),
      saveBidSheetFinancials(bidSheetId, data.financials),
    ])

    // Check for any failures
    const failures = results.filter(r => !r.success)
    if (failures.length > 0) {
      const errors = failures.map(f => 'error' in f ? f.error : 'Unknown error').join('; ')
      return { success: false, error: `Some saves failed: ${errors}` }
    }

    // Update the bid sheet's updated_at timestamp (skip in dev mode)
    if (!isDevMode) {
      const supabase = await createClient()
      await supabase
        .from('bid_sheets')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', bidSheetId)
    }

    revalidatePath(`/bid-sheets/${bidSheetId}`)
    revalidatePath('/bid-sheets')

    return { success: true, data: { saved: true } }
  } catch (error) {
    console.error('Unexpected error saving complete bid sheet:', error)
    return { success: false, error: 'An unexpected error occurred while saving' }
  }
}
