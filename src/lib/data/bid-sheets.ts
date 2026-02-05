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
  BidSheetStatus,
} from '@/types/database'

// Default financial rates (matching database defaults)
export const DEFAULT_FINANCIALS: Omit<BidSheetFinancials, 'id' | 'bid_sheet_id' | 'created_at' | 'updated_at'> = {
  // General
  overhead_markup: 1.30,
  hourly_rate: 38.00,
  mobilization_pct: 0.08,
  admin_pct: 0.08,
  gross_margin: 0.60,

  // Wood Site/Jamb rates
  heritage_hrs_per_lf: 0.540,
  prestige_hrs_per_lf: 0.500,
  standard_hrs_per_lf: 0.430,
  standard_hrs_per_ui: 0.083,
  sundries_hrs_per_jamb: 1.500,
  weatherstrip_mat_per_lf: 2.00,
  weatherstrip_lf_per_hr: 18.00,
  jamb_liner_hrs: 3.00,
  materials_per_jamb: 20.00,
  trim_hrs_per_lf_restore: 0.180,
  trim_hrs_per_lf_install: 0.200,
  install_hrs_per_jamb: 2.00,
  remove_hrs_per_jamb: 1.50,
  build_hrs_per_jamb: 4.00,

  // Sash rates
  heritage_hrs_per_ui_plus: 0.070,
  admin_hrs_per_sash: 0.20,
  thick_sash_addtl_hrs: 0.25,
  build_finish_hrs_per_sash: 3.00,
  build_hrs_per_jamb_sash: 2.00,
  materials_per_sash: 25.00,
  build_hrs_per_lite: 0.750,
  finish_hrs_per_jamb_sash: 2.00,
  basic_hrs_per_lite: 0.250,
  standard_hrs_per_lite: 0.300,
  accoya_bf_sash_divisor: 1.461,
  accoya_bf_per_lite: 0.50,

  // Screen & Storm rates
  storm_build_hrs: 1.50,
  storm_finish_hrs: 4.00,
  storm_bf_accoya: 0.40,
  storm_materials_per_piece: 20.00,
  storm_install_hrs: 0.50,
  screen_build_hrs: 1.00,
  screen_finish_hrs: 4.00,
  screen_bf_accoya: 0.24,
  screen_materials_per_piece: 15.00,
  screen_install_hrs: 0.50,
  screen_door_abcg_build_hrs: 3.00,
  screen_door_defh_build_hrs: 4.00,
  screen_door_abcg_finish_hrs: 5.00,
  screen_door_defh_finish_hrs: 6.00,
  screen_door_bf_accoya: 0.50,

  // Austin Care+
  care_plus_per_sf: 0.025,
  care_plus_mats: 3.00,
  care_plus_markup: 0.840,

  // Door rates
  heritage_slab_hrs_per_sf: 1.20,
  heritage_jamb_hrs_per_lf: 0.320,
  heritage_hrs_per_lite_door: 1.00,
  heritage_hrs_per_panel: 1.20,
  standard_slab_hrs_per_sf: 0.50,
  standard_jamb_hrs_per_lf: 0.200,
  standard_hrs_per_lite_door: 0.50,
  standard_hrs_per_panel: 0.60,
  materials_per_door: 100.00,
  door_slab_build_hrs: 8.00,
  door_jamb_build_hrs: 3.00,
  door_jamb_build_finish_hrs: 2.00,
  door_slab_build_finish_hrs: 4.00,
  door_build_hrs_per_panel: 2.00,
  door_build_hrs_per_lite: 1.00,
  door_lite_panel_build_finish_hrs: 0.600,
  door_jamb_remove_hrs: 2.00,
  door_jamb_install_hrs: 5.00,

  // Steel rates
  steel_frame_hrs_per_lf: 0.750,
  steel_sundries_per_sash: 0.50,
  steel_shop_hrs_per_sash_lite: 1.250,
  steel_hrs_sash_remove_install: 2.00,
  steel_blasting_per_lite: 25.00,
  steel_site_hrs_per_sf: 1.50,
  steel_materials_per_lite: 12.00,
  steel_materials_per_frame_lf: 2.50,

  // Shutter rates
  louvered_build_hrs_per_sf: 0.40,
  board_batten_build_hrs_per_sf: 0.20,
  raised_panel_build_hrs_per_sf: 0.35,
  shaker_build_hrs_per_sf: 0.25,
  prime_hrs_per_shutter: 1.00,
  paint_hrs_per_shutter: 2.00,
  install_hrs_per_shutter: 1.50,
  build_hrs_per_panel_shutter: 0.50,
  materials_per_shutter: 20.00,
}

// Mock data for development mode
const mockBidSheets: BidSheet[] = []
const mockFinancials: BidSheetFinancials[] = []
const mockWindows: BidSheetWindow[] = []
const mockDoors: BidSheetDoor[] = []
const mockShutters: BidSheetShutter[] = []
const mockMiscItems: BidSheetMiscItem[] = []
const mockSalesSummary: BidSheetSalesSummary[] = []
const mockTravel: BidSheetTravel[] = []

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// ============================================
// BID SHEET CRUD
// ============================================

export async function getBidSheets(): Promise<BidSheet[]> {
  if (isDevMode) {
    return mockBidSheets
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheets')
    .select('*, opportunity:opportunities(id, name, amount, opportunity_type)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching bid sheets:', error)
    return []
  }

  return data as BidSheet[]
}

export async function getBidSheet(id: string): Promise<BidSheet | null> {
  if (isDevMode) {
    return mockBidSheets.find(b => b.id === id) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheets')
    .select('*, opportunity:opportunities(id, name, amount, opportunity_type, street, city_town, state, zip_code)')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching bid sheet:', error)
    return null
  }

  return data as BidSheet
}

export async function getBidSheetByOpportunity(opportunityId: string): Promise<BidSheet | null> {
  if (isDevMode) {
    return mockBidSheets.find(b => b.opportunity_id === opportunityId) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheets')
    .select('*')
    .eq('opportunity_id', opportunityId)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    console.error('Error fetching bid sheet by opportunity:', error)
    return null
  }

  return data as BidSheet | null
}

export async function getBidSheetByToken(token: string): Promise<BidSheet | null> {
  if (isDevMode) {
    return mockBidSheets.find(b => b.public_token === token) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheets')
    .select('*, opportunity:opportunities(id, name, street, city_town, state, zip_code)')
    .eq('public_token', token)
    .single()

  if (error) {
    console.error('Error fetching bid sheet by token:', error)
    return null
  }

  return data as BidSheet
}

export async function createBidSheet(opportunityId: string): Promise<BidSheet | null> {
  const newBidSheet: Partial<BidSheet> = {
    opportunity_id: opportunityId,
    version: '1.0',
    status: 'draft',
    public_token: crypto.randomUUID(),
  }

  if (isDevMode) {
    const bidSheet: BidSheet = {
      ...newBidSheet,
      id: crypto.randomUUID(),
      public_url: null,
      approved_at: null,
      approved_by_name: null,
      change_request_notes: null,
      created_by: '00000000-0000-0000-0000-000000000002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as BidSheet
    mockBidSheets.push(bidSheet)

    // Create default financials
    const financials: BidSheetFinancials = {
      id: crypto.randomUUID(),
      bid_sheet_id: bidSheet.id,
      ...DEFAULT_FINANCIALS,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockFinancials.push(financials)

    // Create default sales summary
    const salesSummary: BidSheetSalesSummary = {
      id: crypto.randomUUID(),
      bid_sheet_id: bidSheet.id,
      prestige_totals: {},
      heritage_totals: {},
      standard_totals: {},
      steel_totals: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockSalesSummary.push(salesSummary)

    // Create default travel
    const travel: BidSheetTravel = {
      id: crypto.randomUUID(),
      bid_sheet_id: bidSheet.id,
      craftsmen: 0,
      cells: 0,
      working_site_days: 0,
      trips: 0,
      days_away: 0,
      remove_restore_hrs: 0,
      install_hrs: 0,
      misc_rr_hrs: 0,
      misc_install_hrs: 0,
      is_overnight: false,
      is_commuter: false,
      is_commercial_project: false,
      is_overtime: false,
      origin_location: null,
      destination_address: null,
      travel_labor: 0,
      per_diem_rate: 59.00,
      per_diem_total: 0,
      lodging: 0,
      mileage_rate: 1.00,
      total_mileage: 0,
      travel_total: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockTravel.push(travel)

    return bidSheet
  }

  const supabase = await createClient()

  // Create bid sheet
  const { data: bidSheet, error: bidSheetError } = await supabase
    .from('bid_sheets')
    .insert(newBidSheet)
    .select()
    .single()

  if (bidSheetError) {
    console.error('Error creating bid sheet:', bidSheetError)
    return null
  }

  // Create financials with defaults
  const { error: financialsError } = await supabase
    .from('bid_sheet_financials')
    .insert({
      bid_sheet_id: bidSheet.id,
      ...DEFAULT_FINANCIALS,
    })

  if (financialsError) {
    console.error('Error creating financials:', financialsError)
  }

  // Create empty sales summary
  const { error: summaryError } = await supabase
    .from('bid_sheet_sales_summary')
    .insert({
      bid_sheet_id: bidSheet.id,
    })

  if (summaryError) {
    console.error('Error creating sales summary:', summaryError)
  }

  // Create empty travel
  const { error: travelError } = await supabase
    .from('bid_sheet_travel')
    .insert({
      bid_sheet_id: bidSheet.id,
    })

  if (travelError) {
    console.error('Error creating travel:', travelError)
  }

  return bidSheet as BidSheet
}

export async function updateBidSheet(id: string, updates: Partial<BidSheet>): Promise<BidSheet | null> {
  if (isDevMode) {
    const index = mockBidSheets.findIndex(b => b.id === id)
    if (index === -1) return null
    mockBidSheets[index] = { ...mockBidSheets[index], ...updates, updated_at: new Date().toISOString() }
    return mockBidSheets[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheets')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating bid sheet:', error)
    return null
  }

  return data as BidSheet
}

export async function updateBidSheetStatus(id: string, status: BidSheetStatus, notes?: string): Promise<BidSheet | null> {
  const updates: Partial<BidSheet> = { status }

  if (status === 'approved') {
    updates.approved_at = new Date().toISOString()
  }

  if (status === 'changes_requested' && notes) {
    updates.change_request_notes = notes
  }

  return updateBidSheet(id, updates)
}

export async function deleteBidSheet(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockBidSheets.findIndex(b => b.id === id)
    if (index === -1) return false
    mockBidSheets.splice(index, 1)
    // Also remove related records
    const finIndex = mockFinancials.findIndex(f => f.bid_sheet_id === id)
    if (finIndex !== -1) mockFinancials.splice(finIndex, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheets')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting bid sheet:', error)
    return false
  }

  return true
}

// ============================================
// FINANCIALS
// ============================================

export async function getBidSheetFinancials(bidSheetId: string): Promise<BidSheetFinancials | null> {
  if (isDevMode) {
    return mockFinancials.find(f => f.bid_sheet_id === bidSheetId) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_financials')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .single()

  if (error) {
    console.error('Error fetching financials:', error)
    return null
  }

  return data as BidSheetFinancials
}

export async function updateBidSheetFinancials(
  bidSheetId: string,
  updates: Partial<BidSheetFinancials>
): Promise<BidSheetFinancials | null> {
  if (isDevMode) {
    const index = mockFinancials.findIndex(f => f.bid_sheet_id === bidSheetId)
    if (index === -1) return null
    mockFinancials[index] = { ...mockFinancials[index], ...updates, updated_at: new Date().toISOString() }
    return mockFinancials[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_financials')
    .update(updates)
    .eq('bid_sheet_id', bidSheetId)
    .select()
    .single()

  if (error) {
    console.error('Error updating financials:', error)
    return null
  }

  return data as BidSheetFinancials
}

// ============================================
// WINDOW LINE ITEMS
// ============================================

export async function getBidSheetWindows(bidSheetId: string): Promise<BidSheetWindow[]> {
  if (isDevMode) {
    return mockWindows.filter(w => w.bid_sheet_id === bidSheetId).sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_windows')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching windows:', error)
    return []
  }

  return data as BidSheetWindow[]
}

export async function createBidSheetWindow(
  bidSheetId: string,
  windowData: Partial<BidSheetWindow>
): Promise<BidSheetWindow | null> {
  // Get next row number
  const existingWindows = await getBidSheetWindows(bidSheetId)
  const maxRowNumber = existingWindows.reduce((max, w) => Math.max(max, w.row_number), 0)
  const rowNumber = windowData.row_number ?? maxRowNumber + 1

  const newWindow: Partial<BidSheetWindow> = {
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    count: 1,
    curved: false,
    remove_jamb: false,
    install_jamb: false,
    sill_replace: false,
    sub_sill_replace: false,
    weatherstrip: false,
    austin_care_plus: false,
    screen_install: false,
    hardware_cost: 0,
    ...windowData,
  }

  if (isDevMode) {
    const window: BidSheetWindow = {
      ...newWindow,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as BidSheetWindow
    mockWindows.push(window)
    return window
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_windows')
    .insert(newWindow)
    .select()
    .single()

  if (error) {
    console.error('Error creating window:', error)
    return null
  }

  return data as BidSheetWindow
}

export async function updateBidSheetWindow(
  id: string,
  updates: Partial<BidSheetWindow>
): Promise<BidSheetWindow | null> {
  if (isDevMode) {
    const index = mockWindows.findIndex(w => w.id === id)
    if (index === -1) return null
    mockWindows[index] = { ...mockWindows[index], ...updates, updated_at: new Date().toISOString() }
    return mockWindows[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_windows')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating window:', error)
    return null
  }

  return data as BidSheetWindow
}

export async function deleteBidSheetWindow(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockWindows.findIndex(w => w.id === id)
    if (index === -1) return false
    mockWindows.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheet_windows')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting window:', error)
    return false
  }

  return true
}

// ============================================
// DOOR LINE ITEMS
// ============================================

export async function getBidSheetDoors(bidSheetId: string): Promise<BidSheetDoor[]> {
  if (isDevMode) {
    return mockDoors.filter(d => d.bid_sheet_id === bidSheetId).sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_doors')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching doors:', error)
    return []
  }

  return data as BidSheetDoor[]
}

export async function createBidSheetDoor(
  bidSheetId: string,
  doorData: Partial<BidSheetDoor>
): Promise<BidSheetDoor | null> {
  const existingDoors = await getBidSheetDoors(bidSheetId)
  const maxRowNumber = existingDoors.reduce((max, d) => Math.max(max, d.row_number), 0)
  const rowNumber = doorData.row_number ?? maxRowNumber + 1

  const newDoor: Partial<BidSheetDoor> = {
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    count: 1,
    curved: false,
    num_lites: 0,
    num_panels: 0,
    remove_jamb: false,
    install_jamb: false,
    weatherstrip: false,
    hardware_cost: 0,
    ...doorData,
  }

  if (isDevMode) {
    const door: BidSheetDoor = {
      ...newDoor,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as BidSheetDoor
    mockDoors.push(door)
    return door
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_doors')
    .insert(newDoor)
    .select()
    .single()

  if (error) {
    console.error('Error creating door:', error)
    return null
  }

  return data as BidSheetDoor
}

export async function updateBidSheetDoor(
  id: string,
  updates: Partial<BidSheetDoor>
): Promise<BidSheetDoor | null> {
  if (isDevMode) {
    const index = mockDoors.findIndex(d => d.id === id)
    if (index === -1) return null
    mockDoors[index] = { ...mockDoors[index], ...updates, updated_at: new Date().toISOString() }
    return mockDoors[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_doors')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating door:', error)
    return null
  }

  return data as BidSheetDoor
}

export async function deleteBidSheetDoor(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockDoors.findIndex(d => d.id === id)
    if (index === -1) return false
    mockDoors.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheet_doors')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting door:', error)
    return false
  }

  return true
}

// ============================================
// SHUTTER LINE ITEMS
// ============================================

export async function getBidSheetShutters(bidSheetId: string): Promise<BidSheetShutter[]> {
  if (isDevMode) {
    return mockShutters.filter(s => s.bid_sheet_id === bidSheetId).sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_shutters')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching shutters:', error)
    return []
  }

  return data as BidSheetShutter[]
}

export async function createBidSheetShutter(
  bidSheetId: string,
  shutterData: Partial<BidSheetShutter>
): Promise<BidSheetShutter | null> {
  const existingShutters = await getBidSheetShutters(bidSheetId)
  const maxRowNumber = existingShutters.reduce((max, s) => Math.max(max, s.row_number), 0)
  const rowNumber = shutterData.row_number ?? maxRowNumber + 1

  const newShutter: Partial<BidSheetShutter> = {
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    num_shutters: 1,
    num_panels_per_shutter: 1,
    curved: false,
    primed: false,
    painted: false,
    install: false,
    hardware_cost: 0,
    ...shutterData,
  }

  if (isDevMode) {
    const shutter: BidSheetShutter = {
      ...newShutter,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as BidSheetShutter
    mockShutters.push(shutter)
    return shutter
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_shutters')
    .insert(newShutter)
    .select()
    .single()

  if (error) {
    console.error('Error creating shutter:', error)
    return null
  }

  return data as BidSheetShutter
}

export async function updateBidSheetShutter(
  id: string,
  updates: Partial<BidSheetShutter>
): Promise<BidSheetShutter | null> {
  if (isDevMode) {
    const index = mockShutters.findIndex(s => s.id === id)
    if (index === -1) return null
    mockShutters[index] = { ...mockShutters[index], ...updates, updated_at: new Date().toISOString() }
    return mockShutters[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_shutters')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating shutter:', error)
    return null
  }

  return data as BidSheetShutter
}

export async function deleteBidSheetShutter(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockShutters.findIndex(s => s.id === id)
    if (index === -1) return false
    mockShutters.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheet_shutters')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting shutter:', error)
    return false
  }

  return true
}

// ============================================
// MISC LINE ITEMS
// ============================================

export async function getBidSheetMiscItems(bidSheetId: string): Promise<BidSheetMiscItem[]> {
  if (isDevMode) {
    return mockMiscItems.filter(m => m.bid_sheet_id === bidSheetId).sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_misc_items')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching misc items:', error)
    return []
  }

  return data as BidSheetMiscItem[]
}

export async function createBidSheetMiscItem(
  bidSheetId: string,
  itemData: Partial<BidSheetMiscItem>
): Promise<BidSheetMiscItem | null> {
  const existingItems = await getBidSheetMiscItems(bidSheetId)
  const maxRowNumber = existingItems.reduce((max, i) => Math.max(max, i.row_number), 0)
  const rowNumber = itemData.row_number ?? maxRowNumber + 1

  const newItem: Partial<BidSheetMiscItem> = {
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    pct_done: 0,
    labor_hrs: 0,
    carpentry_hrs: 0,
    material_cost_per_item: 0,
    is_bond: false,
    is_contingency: false,
    contingency_pct: 0.06,
    is_coa: false,
    is_permit: false,
    is_engineering: false,
    is_custom_knife: false,
    is_templating: false,
    ...itemData,
  }

  if (isDevMode) {
    const item: BidSheetMiscItem = {
      ...newItem,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as BidSheetMiscItem
    mockMiscItems.push(item)
    return item
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_misc_items')
    .insert(newItem)
    .select()
    .single()

  if (error) {
    console.error('Error creating misc item:', error)
    return null
  }

  return data as BidSheetMiscItem
}

export async function updateBidSheetMiscItem(
  id: string,
  updates: Partial<BidSheetMiscItem>
): Promise<BidSheetMiscItem | null> {
  if (isDevMode) {
    const index = mockMiscItems.findIndex(m => m.id === id)
    if (index === -1) return null
    mockMiscItems[index] = { ...mockMiscItems[index], ...updates, updated_at: new Date().toISOString() }
    return mockMiscItems[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_misc_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating misc item:', error)
    return null
  }

  return data as BidSheetMiscItem
}

export async function deleteBidSheetMiscItem(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockMiscItems.findIndex(m => m.id === id)
    if (index === -1) return false
    mockMiscItems.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheet_misc_items')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting misc item:', error)
    return false
  }

  return true
}

// ============================================
// SALES SUMMARY
// ============================================

export async function getBidSheetSalesSummary(bidSheetId: string): Promise<BidSheetSalesSummary | null> {
  if (isDevMode) {
    return mockSalesSummary.find(s => s.bid_sheet_id === bidSheetId) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_sales_summary')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .single()

  if (error) {
    console.error('Error fetching sales summary:', error)
    return null
  }

  return data as BidSheetSalesSummary
}

export async function updateBidSheetSalesSummary(
  bidSheetId: string,
  updates: Partial<BidSheetSalesSummary>
): Promise<BidSheetSalesSummary | null> {
  if (isDevMode) {
    const index = mockSalesSummary.findIndex(s => s.bid_sheet_id === bidSheetId)
    if (index === -1) return null
    mockSalesSummary[index] = { ...mockSalesSummary[index], ...updates, updated_at: new Date().toISOString() }
    return mockSalesSummary[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_sales_summary')
    .update(updates)
    .eq('bid_sheet_id', bidSheetId)
    .select()
    .single()

  if (error) {
    console.error('Error updating sales summary:', error)
    return null
  }

  return data as BidSheetSalesSummary
}

// ============================================
// TRAVEL
// ============================================

export async function getBidSheetTravel(bidSheetId: string): Promise<BidSheetTravel | null> {
  if (isDevMode) {
    return mockTravel.find(t => t.bid_sheet_id === bidSheetId) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_travel')
    .select('*')
    .eq('bid_sheet_id', bidSheetId)
    .single()

  if (error) {
    console.error('Error fetching travel:', error)
    return null
  }

  return data as BidSheetTravel
}

export async function updateBidSheetTravel(
  bidSheetId: string,
  updates: Partial<BidSheetTravel>
): Promise<BidSheetTravel | null> {
  if (isDevMode) {
    const index = mockTravel.findIndex(t => t.bid_sheet_id === bidSheetId)
    if (index === -1) return null
    mockTravel[index] = { ...mockTravel[index], ...updates, updated_at: new Date().toISOString() }
    return mockTravel[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_travel')
    .update(updates)
    .eq('bid_sheet_id', bidSheetId)
    .select()
    .single()

  if (error) {
    console.error('Error updating travel:', error)
    return null
  }

  return data as BidSheetTravel
}

// ============================================
// GET FULL BID SHEET DATA
// ============================================

export interface FullBidSheetData {
  bidSheet: BidSheet
  financials: BidSheetFinancials | null
  windows: BidSheetWindow[]
  doors: BidSheetDoor[]
  shutters: BidSheetShutter[]
  miscItems: BidSheetMiscItem[]
  salesSummary: BidSheetSalesSummary | null
  travel: BidSheetTravel | null
}

export async function getFullBidSheetData(bidSheetId: string): Promise<FullBidSheetData | null> {
  const bidSheet = await getBidSheet(bidSheetId)
  if (!bidSheet) return null

  const [financials, windows, doors, shutters, miscItems, salesSummary, travel] = await Promise.all([
    getBidSheetFinancials(bidSheetId),
    getBidSheetWindows(bidSheetId),
    getBidSheetDoors(bidSheetId),
    getBidSheetShutters(bidSheetId),
    getBidSheetMiscItems(bidSheetId),
    getBidSheetSalesSummary(bidSheetId),
    getBidSheetTravel(bidSheetId),
  ])

  return {
    bidSheet,
    financials,
    windows,
    doors,
    shutters,
    miscItems,
    salesSummary,
    travel,
  }
}
