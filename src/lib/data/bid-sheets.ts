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
import { DEFAULT_FINANCIALS, type FullBidSheetData } from './bid-sheet-defaults'

// Re-export for convenience
export { DEFAULT_FINANCIALS, type FullBidSheetData }

// Use globalThis to persist mock data across hot reloads in dev mode
declare global {
  // eslint-disable-next-line no-var
  var __mockBidSheets: BidSheet[] | undefined
  // eslint-disable-next-line no-var
  var __mockFinancials: BidSheetFinancials[] | undefined
  // eslint-disable-next-line no-var
  var __mockWindows: BidSheetWindow[] | undefined
  // eslint-disable-next-line no-var
  var __mockDoors: BidSheetDoor[] | undefined
  // eslint-disable-next-line no-var
  var __mockShutters: BidSheetShutter[] | undefined
  // eslint-disable-next-line no-var
  var __mockMiscItems: BidSheetMiscItem[] | undefined
  // eslint-disable-next-line no-var
  var __mockSalesSummary: BidSheetSalesSummary[] | undefined
  // eslint-disable-next-line no-var
  var __mockTravel: BidSheetTravel[] | undefined
}

// Initial mock data
const initialMockBidSheets: BidSheet[] = [
  {
    id: 'bs000001-0000-0000-0000-000000000001',
    opportunity_id: 'o0000001-0000-0000-0000-000000000001',
    version: '1.0',
    status: 'draft',
    public_token: 'tok-johnson-001',
    public_url: null,
    approved_at: null,
    approved_by_name: null,
    change_request_notes: null,
    created_by: '00000000-0000-0000-0000-000000000002',
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-20T14:30:00Z',
  },
]

const initialMockFinancials: BidSheetFinancials[] = [
  {
    id: 'fin00001-0000-0000-0000-000000000001',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    ...DEFAULT_FINANCIALS,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
]

const initialMockWindows: BidSheetWindow[] = [
  {
    id: 'win00001-0000-0000-0000-000000000001',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    row_number: 1,
    description: 'Living Room - Double Hung',
    count: 4,
    style: 'double_hung',
    type: null,
    balances: null,
    treatment: 'Prestige',
    room: 'Living Room',
    floor: '1',
    window_number: 'W1',
    elevation: null,
    width: 36,
    length: 60,
    top_lites: 3,
    left_lites: null,
    bot_lites: 3,
    right_lites: null,
    total_lites: 6,
    sash_thickness: null,
    jamb_type: null,
    sash_type: null,
    curved: false,
    wood_type: null,
    remove_jamb: false,
    install_jamb: false,
    trim: null,
    existing_glass: null,
    final_glass: null,
    varnish_sash: null,
    varnish_jamb: null,
    hardware_details: null,
    hardware_link: null,
    hardware_cost: 150,
    sill_replace: true,
    sub_sill_replace: false,
    weatherstrip: true,
    austin_care_plus: false,
    austin_shield_storm: null,
    storm_glass: null,
    screen: null,
    screen_door: null,
    screen_install: true,
    screening_type: null,
    storm_screen_thickness: null,
    price_prestige: null,
    price_heritage: null,
    price_standard: null,
    price_steel: null,
    calc_mobilization_admin: null,
    calc_ws: null,
    calc_install: null,
    calc_trim: null,
    calc_sill: null,
    calc_hardware: null,
    calc_storm: null,
    calc_screen: null,
    calc_care_plus: null,
    calc_total: null,
    calc_lf: null,
    calc_sf: null,
    calc_ui_plus: null,
    calc_glass_sf: null,
    calc_storm_glass: null,
    calc_sash_bf: null,
    calc_jamb_bf: null,
    calc_screen_bf: null,
    calc_int_trim_lf: null,
    calc_ext_trim_lf: null,
    calc_austin_care: null,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
  {
    id: 'win00002-0000-0000-0000-000000000002',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    row_number: 2,
    description: 'Dining Room - Double Hung',
    count: 3,
    style: 'double_hung',
    type: null,
    balances: null,
    treatment: 'Heritage',
    room: 'Dining Room',
    floor: '1',
    window_number: 'W2',
    elevation: null,
    width: 32,
    length: 54,
    top_lites: 2,
    left_lites: null,
    bot_lites: 2,
    right_lites: null,
    total_lites: 4,
    sash_thickness: null,
    jamb_type: null,
    sash_type: null,
    curved: false,
    wood_type: null,
    remove_jamb: true,
    install_jamb: true,
    trim: null,
    existing_glass: null,
    final_glass: null,
    varnish_sash: null,
    varnish_jamb: null,
    hardware_details: null,
    hardware_link: null,
    hardware_cost: 120,
    sill_replace: false,
    sub_sill_replace: false,
    weatherstrip: true,
    austin_care_plus: true,
    austin_shield_storm: null,
    storm_glass: null,
    screen: null,
    screen_door: null,
    screen_install: true,
    screening_type: null,
    storm_screen_thickness: null,
    price_prestige: null,
    price_heritage: null,
    price_standard: null,
    price_steel: null,
    calc_mobilization_admin: null,
    calc_ws: null,
    calc_install: null,
    calc_trim: null,
    calc_sill: null,
    calc_hardware: null,
    calc_storm: null,
    calc_screen: null,
    calc_care_plus: null,
    calc_total: null,
    calc_lf: null,
    calc_sf: null,
    calc_ui_plus: null,
    calc_glass_sf: null,
    calc_storm_glass: null,
    calc_sash_bf: null,
    calc_jamb_bf: null,
    calc_screen_bf: null,
    calc_int_trim_lf: null,
    calc_ext_trim_lf: null,
    calc_austin_care: null,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
]

const initialMockDoors: BidSheetDoor[] = []
const initialMockShutters: BidSheetShutter[] = []
const initialMockMiscItems: BidSheetMiscItem[] = []

const initialMockSalesSummary: BidSheetSalesSummary[] = [
  {
    id: 'sum00001-0000-0000-0000-000000000001',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    prestige_totals: {},
    heritage_totals: {},
    standard_totals: {},
    steel_totals: {},
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
]

const initialMockTravel: BidSheetTravel[] = [
  {
    id: 'trv00001-0000-0000-0000-000000000001',
    bid_sheet_id: 'bs000001-0000-0000-0000-000000000001',
    craftsmen: 2,
    cells: 0,
    working_site_days: 5,
    trips: 1,
    days_away: 5,
    remove_restore_hrs: 8,
    install_hrs: 16,
    misc_rr_hrs: 0,
    misc_install_hrs: 0,
    is_overnight: false,
    is_commuter: true,
    is_commercial_project: false,
    is_overtime: false,
    origin_location: 'Orlando',
    destination_address: '123 Historic Ave, Orlando, FL 32801',
    travel_labor: 500,
    per_diem_rate: 59.00,
    per_diem_total: 590,
    lodging: 0,
    mileage_rate: 1.00,
    total_mileage: 120,
    travel_total: 1210,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// Initialize globalThis mock data (persists across hot reloads)
if (!globalThis.__mockBidSheets) globalThis.__mockBidSheets = [...initialMockBidSheets]
if (!globalThis.__mockFinancials) globalThis.__mockFinancials = [...initialMockFinancials]
if (!globalThis.__mockWindows) globalThis.__mockWindows = [...initialMockWindows]
if (!globalThis.__mockDoors) globalThis.__mockDoors = [...initialMockDoors]
if (!globalThis.__mockShutters) globalThis.__mockShutters = [...initialMockShutters]
if (!globalThis.__mockMiscItems) globalThis.__mockMiscItems = [...initialMockMiscItems]
if (!globalThis.__mockSalesSummary) globalThis.__mockSalesSummary = [...initialMockSalesSummary]
if (!globalThis.__mockTravel) globalThis.__mockTravel = [...initialMockTravel]

// Use globalThis for persistence
const mockBidSheets = globalThis.__mockBidSheets
const mockFinancials = globalThis.__mockFinancials
const mockWindows = globalThis.__mockWindows
const mockDoors = globalThis.__mockDoors
const mockShutters = globalThis.__mockShutters
const mockMiscItems = globalThis.__mockMiscItems
const mockSalesSummary = globalThis.__mockSalesSummary
const mockTravel = globalThis.__mockTravel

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
