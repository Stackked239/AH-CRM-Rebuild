import { createClient } from '@/lib/supabase/server'
import type {
  TrackerDoor,
  TrackerShutter,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  TreatmentTier,
  ShutterStyle,
} from '@/types/database'
import { getProject } from './projects'
import {
  getBidSheetWindows,
  getBidSheetDoors,
  getBidSheetShutters,
} from './bid-sheets'

// Extended TrackerWindow type that includes all site/sash related fields we need
// Using TrackerSite structure for window tracking as it covers site work
export interface TrackerWindow {
  id: string
  project_id: string
  bid_sheet_window_id: string | null
  row_number: number
  description: string | null
  type: string | null
  floor: string | null
  elevation: string | null
  window_number: string | null
  room: string | null
  treatment: TreatmentTier | null
  // Status columns for tracking progress
  removed: boolean
  at_shop: boolean
  restored: boolean
  glazed: boolean
  installed: boolean
  // Progress tracking
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// Mock data for development
const mockTrackerWindows: TrackerWindow[] = []
const mockTrackerDoors: TrackerDoor[] = []
const mockTrackerShutters: TrackerShutter[] = []

// ============================================
// WINDOW TRACKER
// ============================================

export async function getTrackerWindows(projectId: string): Promise<TrackerWindow[]> {
  if (isDevMode) {
    return mockTrackerWindows
      .filter(w => w.project_id === projectId)
      .sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_windows')
    .select('*')
    .eq('project_id', projectId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching tracker windows:', error)
    return []
  }

  return data as TrackerWindow[]
}

export async function updateTrackerWindow(
  id: string,
  updates: Partial<TrackerWindow>
): Promise<TrackerWindow | null> {
  // Calculate percentage complete based on status checkboxes
  if (
    'removed' in updates ||
    'at_shop' in updates ||
    'restored' in updates ||
    'glazed' in updates ||
    'installed' in updates
  ) {
    const statuses = ['removed', 'at_shop', 'restored', 'glazed', 'installed'] as const
    const completedCount = statuses.filter(s => updates[s] === true).length
    updates.pct_complete = Math.round((completedCount / statuses.length) * 100)
  }

  if (isDevMode) {
    const index = mockTrackerWindows.findIndex(w => w.id === id)
    if (index === -1) return null
    mockTrackerWindows[index] = {
      ...mockTrackerWindows[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockTrackerWindows[index]
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_windows')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating tracker window:', error)
    return null
  }

  return data as TrackerWindow
}

// ============================================
// DOOR TRACKER
// ============================================

export async function getTrackerDoors(projectId: string): Promise<TrackerDoor[]> {
  if (isDevMode) {
    return mockTrackerDoors
      .filter(d => d.project_id === projectId)
      .sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_doors')
    .select('*')
    .eq('project_id', projectId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching tracker doors:', error)
    return []
  }

  return data as TrackerDoor[]
}

export async function updateTrackerDoor(
  id: string,
  updates: Partial<TrackerDoor>
): Promise<TrackerDoor | null> {
  // Calculate percentage complete based on status checkboxes
  const doorStatuses = [
    'jamb_done', 'scraped', 'repair', 'sand', 'prime',
    'paint_1', 'paint_2', 'hardware_done', 'slab_in',
    'ws_done', 'trim_done', 'installed'
  ] as const

  if (doorStatuses.some(s => s in updates)) {
    const completedCount = doorStatuses.filter(s => updates[s] === true).length
    updates.pct_complete = Math.round((completedCount / doorStatuses.length) * 100)
  }

  if (isDevMode) {
    const index = mockTrackerDoors.findIndex(d => d.id === id)
    if (index === -1) return null
    mockTrackerDoors[index] = {
      ...mockTrackerDoors[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockTrackerDoors[index]
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_doors')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating tracker door:', error)
    return null
  }

  return data as TrackerDoor
}

// ============================================
// SHUTTER TRACKER
// ============================================

export async function getTrackerShutters(projectId: string): Promise<TrackerShutter[]> {
  if (isDevMode) {
    return mockTrackerShutters
      .filter(s => s.project_id === projectId)
      .sort((a, b) => a.row_number - b.row_number)
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_shutters')
    .select('*')
    .eq('project_id', projectId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching tracker shutters:', error)
    return []
  }

  return data as TrackerShutter[]
}

export async function updateTrackerShutter(
  id: string,
  updates: Partial<TrackerShutter>
): Promise<TrackerShutter | null> {
  // Calculate percentage complete based on status checkboxes
  const shutterStatuses = [
    'mill', 'route', 'assemble', 'sand',
    'prime_done', 'paint_done', 'install_done'
  ] as const

  if (shutterStatuses.some(s => s in updates)) {
    const completedCount = shutterStatuses.filter(s => updates[s] === true).length
    updates.pct_complete = Math.round((completedCount / shutterStatuses.length) * 100)
  }

  if (isDevMode) {
    const index = mockTrackerShutters.findIndex(s => s.id === id)
    if (index === -1) return null
    mockTrackerShutters[index] = {
      ...mockTrackerShutters[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockTrackerShutters[index]
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tracker_shutters')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating tracker shutter:', error)
    return null
  }

  return data as TrackerShutter
}

// ============================================
// INITIALIZE TRACKERS FROM BID SHEET
// ============================================

export async function initializeTrackersFromBidSheet(
  projectId: string,
  bidSheetId: string
): Promise<{ windows: number; doors: number; shutters: number }> {
  const result = { windows: 0, doors: 0, shutters: 0 }

  // Fetch bid sheet line items
  const [bidWindows, bidDoors, bidShutters] = await Promise.all([
    getBidSheetWindows(bidSheetId),
    getBidSheetDoors(bidSheetId),
    getBidSheetShutters(bidSheetId),
  ])

  if (isDevMode) {
    // Create tracker windows from bid sheet windows
    for (const bw of bidWindows) {
      const trackerWindow: TrackerWindow = {
        id: crypto.randomUUID(),
        project_id: projectId,
        bid_sheet_window_id: bw.id,
        row_number: bw.row_number,
        description: bw.description,
        type: bw.type,
        floor: bw.floor,
        elevation: bw.elevation,
        window_number: bw.window_number,
        room: bw.room,
        treatment: bw.treatment,
        removed: false,
        at_shop: false,
        restored: false,
        glazed: false,
        installed: false,
        pct_complete: 0,
        value: bw.calc_total || 0,
        value_completed: 0,
        notes: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockTrackerWindows.push(trackerWindow)
      result.windows++
    }

    // Create tracker doors from bid sheet doors
    for (const bd of bidDoors) {
      const trackerDoor: TrackerDoor = {
        id: crypto.randomUUID(),
        project_id: projectId,
        bid_sheet_door_id: bd.id,
        row_number: bd.row_number,
        description: bd.description,
        weatherstrip: bd.weatherstrip,
        glass: bd.final_glass,
        treatment: bd.treatment,
        jamb_done: false,
        scraped: false,
        repair: false,
        sand: false,
        prime: false,
        paint_1: false,
        paint_2: false,
        hardware_done: false,
        slab_in: false,
        ws_done: false,
        trim_done: false,
        installed: false,
        build_jamb: false,
        build_slab: false,
        total_hrs_est: 0,
        carp_hrs_est: 0,
        team_hrs_est: 0,
        trim_hrs: 0,
        install_hrs: 0,
        ws_hrs: 0,
        mobilize_hrs: 0,
        progress_hrs: 0,
        pct_complete: 0,
        value: bd.calc_total || 0,
        value_completed: 0,
        notes: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockTrackerDoors.push(trackerDoor)
      result.doors++
    }

    // Create tracker shutters from bid sheet shutters
    for (const bs of bidShutters) {
      const trackerShutter: TrackerShutter = {
        id: crypto.randomUUID(),
        project_id: projectId,
        bid_sheet_shutter_id: bs.id,
        row_number: bs.row_number,
        window_reference: bs.description,
        description: bs.description,
        style: bs.style,
        num_shutters: bs.num_shutters,
        num_panels: bs.num_panels_per_shutter,
        curved: bs.curved,
        primed: bs.primed,
        painted: bs.painted,
        install: bs.install,
        floor: bs.floor,
        mill: false,
        route: false,
        assemble: false,
        sand: false,
        prime_done: false,
        paint_done: false,
        install_done: false,
        total_hrs_est: 0,
        carp_hrs_est: 0,
        team_hrs_est: 0,
        install_hrs_est: 0,
        mobilize_hrs: 0,
        progress_hrs: 0,
        pct_complete: 0,
        value: bs.calc_total || 0,
        value_completed: 0,
        notes: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockTrackerShutters.push(trackerShutter)
      result.shutters++
    }

    return result
  }

  const supabase = await createClient()

  // Insert tracker windows
  if (bidWindows.length > 0) {
    const windowRows = bidWindows.map(bw => ({
      project_id: projectId,
      bid_sheet_window_id: bw.id,
      row_number: bw.row_number,
      description: bw.description,
      type: bw.type,
      floor: bw.floor,
      elevation: bw.elevation,
      window_number: bw.window_number,
      room: bw.room,
      treatment: bw.treatment,
      removed: false,
      at_shop: false,
      restored: false,
      glazed: false,
      installed: false,
      pct_complete: 0,
      value: bw.calc_total || 0,
      value_completed: 0,
    }))

    const { data: insertedWindows, error: windowError } = await supabase
      .from('tracker_windows')
      .insert(windowRows)
      .select()

    if (windowError) {
      console.error('Error creating tracker windows:', windowError)
    } else {
      result.windows = insertedWindows?.length || 0
    }
  }

  // Insert tracker doors
  if (bidDoors.length > 0) {
    const doorRows = bidDoors.map(bd => ({
      project_id: projectId,
      bid_sheet_door_id: bd.id,
      row_number: bd.row_number,
      description: bd.description,
      weatherstrip: bd.weatherstrip,
      glass: bd.final_glass,
      treatment: bd.treatment,
      value: bd.calc_total || 0,
    }))

    const { data: insertedDoors, error: doorError } = await supabase
      .from('tracker_doors')
      .insert(doorRows)
      .select()

    if (doorError) {
      console.error('Error creating tracker doors:', doorError)
    } else {
      result.doors = insertedDoors?.length || 0
    }
  }

  // Insert tracker shutters
  if (bidShutters.length > 0) {
    const shutterRows = bidShutters.map(bs => ({
      project_id: projectId,
      bid_sheet_shutter_id: bs.id,
      row_number: bs.row_number,
      window_reference: bs.description,
      description: bs.description,
      style: bs.style,
      num_shutters: bs.num_shutters,
      num_panels: bs.num_panels_per_shutter,
      curved: bs.curved,
      primed: bs.primed,
      painted: bs.painted,
      install: bs.install,
      floor: bs.floor,
      value: bs.calc_total || 0,
    }))

    const { data: insertedShutters, error: shutterError } = await supabase
      .from('tracker_shutters')
      .insert(shutterRows)
      .select()

    if (shutterError) {
      console.error('Error creating tracker shutters:', shutterError)
    } else {
      result.shutters = insertedShutters?.length || 0
    }
  }

  return result
}

// ============================================
// TRACKER SUMMARY / PROGRESS
// ============================================

export interface TrackerSummary {
  windows: {
    total: number
    removed: number
    atShop: number
    restored: number
    glazed: number
    installed: number
    pctComplete: number
  }
  doors: {
    total: number
    installed: number
    pctComplete: number
  }
  shutters: {
    total: number
    installed: number
    pctComplete: number
  }
}

export async function getTrackerSummary(projectId: string): Promise<TrackerSummary> {
  const [windows, doors, shutters] = await Promise.all([
    getTrackerWindows(projectId),
    getTrackerDoors(projectId),
    getTrackerShutters(projectId),
  ])

  const windowSummary = {
    total: windows.length,
    removed: windows.filter(w => w.removed).length,
    atShop: windows.filter(w => w.at_shop).length,
    restored: windows.filter(w => w.restored).length,
    glazed: windows.filter(w => w.glazed).length,
    installed: windows.filter(w => w.installed).length,
    pctComplete: windows.length > 0
      ? Math.round(windows.reduce((sum, w) => sum + w.pct_complete, 0) / windows.length)
      : 0,
  }

  const doorSummary = {
    total: doors.length,
    installed: doors.filter(d => d.installed).length,
    pctComplete: doors.length > 0
      ? Math.round(doors.reduce((sum, d) => sum + d.pct_complete, 0) / doors.length)
      : 0,
  }

  const shutterSummary = {
    total: shutters.length,
    installed: shutters.filter(s => s.install_done).length,
    pctComplete: shutters.length > 0
      ? Math.round(shutters.reduce((sum, s) => sum + s.pct_complete, 0) / shutters.length)
      : 0,
  }

  return {
    windows: windowSummary,
    doors: doorSummary,
    shutters: shutterSummary,
  }
}
