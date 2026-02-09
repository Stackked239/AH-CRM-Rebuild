import { createClient } from '@/lib/supabase/server'
import type { BidSheetFinancials } from '@/types/database'

// Default financial values - these serve as both mock data and initial defaults
export const DEFAULT_FINANCIALS: Omit<BidSheetFinancials, 'id' | 'bid_sheet_id' | 'created_at' | 'updated_at'> = {
  // General
  overhead_markup: 1.15,
  hourly_rate: 85,
  mobilization_pct: 0.08,
  admin_pct: 0.05,
  gross_margin: 0.35,

  // Windows - Treatment Hours per Linear Foot
  heritage_hrs_per_lf: 2.5,
  prestige_hrs_per_lf: 3.5,
  standard_hrs_per_lf: 1.5,
  standard_hrs_per_ui: 0.5,

  // Sundries
  sundries_hrs_per_jamb: 1.0,

  // Weatherstrip
  weatherstrip_mat_per_lf: 2.50,
  weatherstrip_lf_per_hr: 10,

  // Jamb
  jamb_liner_hrs: 0.5,
  materials_per_jamb: 25,

  // Trim
  trim_hrs_per_lf_restore: 0.25,
  trim_hrs_per_lf_install: 0.15,

  // Install/Remove
  install_hrs_per_jamb: 1.5,
  remove_hrs_per_jamb: 1.0,
  build_hrs_per_jamb: 4.0,

  // Sash
  heritage_hrs_per_ui_plus: 2.0,
  admin_hrs_per_sash: 0.25,
  thick_sash_addtl_hrs: 0.5,
  build_finish_hrs_per_sash: 3.0,
  build_hrs_per_jamb_sash: 2.0,
  materials_per_sash: 35,
  build_hrs_per_lite: 0.75,
  finish_hrs_per_jamb_sash: 1.0,
  basic_hrs_per_lite: 0.5,
  standard_hrs_per_lite: 0.65,

  // Accoya
  accoya_bf_sash_divisor: 8,
  accoya_bf_per_lite: 2,

  // Storm Windows
  storm_build_hrs: 2.5,
  storm_finish_hrs: 1.5,
  storm_bf_accoya: 8,
  storm_materials_per_piece: 45,
  storm_install_hrs: 0.75,

  // Screens
  screen_build_hrs: 2.0,
  screen_finish_hrs: 1.0,
  screen_bf_accoya: 6,
  screen_materials_per_piece: 35,
  screen_install_hrs: 0.5,

  // Screen Doors
  screen_door_abcg_build_hrs: 4.0,
  screen_door_defh_build_hrs: 6.0,
  screen_door_abcg_finish_hrs: 2.0,
  screen_door_defh_finish_hrs: 3.0,
  screen_door_bf_accoya: 20,

  // Care Plus
  care_plus_per_sf: 5.0,
  care_plus_mats: 2.50,
  care_plus_markup: 1.25,

  // Doors - Heritage
  heritage_slab_hrs_per_sf: 1.5,
  heritage_jamb_hrs_per_lf: 0.75,
  heritage_hrs_per_lite_door: 1.0,
  heritage_hrs_per_panel: 0.5,

  // Doors - Standard
  standard_slab_hrs_per_sf: 1.0,
  standard_jamb_hrs_per_lf: 0.5,
  standard_hrs_per_lite_door: 0.65,
  standard_hrs_per_panel: 0.35,
  materials_per_door: 75,

  // Door Build
  door_slab_build_hrs: 8.0,
  door_jamb_build_hrs: 6.0,
  door_jamb_build_finish_hrs: 2.0,
  door_slab_build_finish_hrs: 3.0,
  door_build_hrs_per_panel: 1.5,
  door_build_hrs_per_lite: 2.0,
  door_lite_panel_build_finish_hrs: 0.75,
  door_jamb_remove_hrs: 2.0,
  door_jamb_install_hrs: 4.0,

  // Steel
  steel_frame_hrs_per_lf: 0.5,
  steel_sundries_per_sash: 15,
  steel_shop_hrs_per_sash_lite: 0.5,
  steel_hrs_sash_remove_install: 1.5,
  steel_blasting_per_lite: 25,
  steel_site_hrs_per_sf: 0.25,
  steel_materials_per_lite: 20,
  steel_materials_per_frame_lf: 10,

  // Shutters
  louvered_build_hrs_per_sf: 2.0,
  board_batten_build_hrs_per_sf: 1.5,
  raised_panel_build_hrs_per_sf: 2.5,
  shaker_build_hrs_per_sf: 1.75,
  prime_hrs_per_shutter: 0.5,
  paint_hrs_per_shutter: 1.0,
  install_hrs_per_shutter: 0.75,
  build_hrs_per_panel_shutter: 1.5,
  materials_per_shutter: 50,
}

// Categories for organizing financial fields in the UI
export const FINANCIAL_CATEGORIES = {
  general: {
    label: 'General',
    fields: ['overhead_markup', 'hourly_rate', 'mobilization_pct', 'admin_pct', 'gross_margin'],
  },
  windows_treatment: {
    label: 'Windows - Treatment',
    fields: ['heritage_hrs_per_lf', 'prestige_hrs_per_lf', 'standard_hrs_per_lf', 'standard_hrs_per_ui'],
  },
  sundries: {
    label: 'Sundries',
    fields: ['sundries_hrs_per_jamb'],
  },
  weatherstrip: {
    label: 'Weatherstrip',
    fields: ['weatherstrip_mat_per_lf', 'weatherstrip_lf_per_hr'],
  },
  jamb: {
    label: 'Jamb',
    fields: ['jamb_liner_hrs', 'materials_per_jamb'],
  },
  trim: {
    label: 'Trim',
    fields: ['trim_hrs_per_lf_restore', 'trim_hrs_per_lf_install'],
  },
  install_remove: {
    label: 'Install/Remove',
    fields: ['install_hrs_per_jamb', 'remove_hrs_per_jamb', 'build_hrs_per_jamb'],
  },
  sash: {
    label: 'Sash',
    fields: [
      'heritage_hrs_per_ui_plus', 'admin_hrs_per_sash', 'thick_sash_addtl_hrs',
      'build_finish_hrs_per_sash', 'build_hrs_per_jamb_sash', 'materials_per_sash',
      'build_hrs_per_lite', 'finish_hrs_per_jamb_sash', 'basic_hrs_per_lite', 'standard_hrs_per_lite',
    ],
  },
  accoya: {
    label: 'Accoya',
    fields: ['accoya_bf_sash_divisor', 'accoya_bf_per_lite'],
  },
  storms: {
    label: 'Storm Windows',
    fields: ['storm_build_hrs', 'storm_finish_hrs', 'storm_bf_accoya', 'storm_materials_per_piece', 'storm_install_hrs'],
  },
  screens: {
    label: 'Screens',
    fields: ['screen_build_hrs', 'screen_finish_hrs', 'screen_bf_accoya', 'screen_materials_per_piece', 'screen_install_hrs'],
  },
  screen_doors: {
    label: 'Screen Doors',
    fields: [
      'screen_door_abcg_build_hrs', 'screen_door_defh_build_hrs',
      'screen_door_abcg_finish_hrs', 'screen_door_defh_finish_hrs', 'screen_door_bf_accoya',
    ],
  },
  care_plus: {
    label: 'Care Plus',
    fields: ['care_plus_per_sf', 'care_plus_mats', 'care_plus_markup'],
  },
  doors_heritage: {
    label: 'Doors - Heritage',
    fields: ['heritage_slab_hrs_per_sf', 'heritage_jamb_hrs_per_lf', 'heritage_hrs_per_lite_door', 'heritage_hrs_per_panel'],
  },
  doors_standard: {
    label: 'Doors - Standard',
    fields: ['standard_slab_hrs_per_sf', 'standard_jamb_hrs_per_lf', 'standard_hrs_per_lite_door', 'standard_hrs_per_panel', 'materials_per_door'],
  },
  doors_build: {
    label: 'Doors - Build',
    fields: [
      'door_slab_build_hrs', 'door_jamb_build_hrs', 'door_jamb_build_finish_hrs',
      'door_slab_build_finish_hrs', 'door_build_hrs_per_panel', 'door_build_hrs_per_lite',
      'door_lite_panel_build_finish_hrs', 'door_jamb_remove_hrs', 'door_jamb_install_hrs',
    ],
  },
  steel: {
    label: 'Steel',
    fields: [
      'steel_frame_hrs_per_lf', 'steel_sundries_per_sash', 'steel_shop_hrs_per_sash_lite',
      'steel_hrs_sash_remove_install', 'steel_blasting_per_lite', 'steel_site_hrs_per_sf',
      'steel_materials_per_lite', 'steel_materials_per_frame_lf',
    ],
  },
  shutters: {
    label: 'Shutters',
    fields: [
      'louvered_build_hrs_per_sf', 'board_batten_build_hrs_per_sf', 'raised_panel_build_hrs_per_sf',
      'shaker_build_hrs_per_sf', 'prime_hrs_per_shutter', 'paint_hrs_per_shutter',
      'install_hrs_per_shutter', 'build_hrs_per_panel_shutter', 'materials_per_shutter',
    ],
  },
}

// Human-readable labels for each field
export const FINANCIAL_FIELD_LABELS: Record<string, { label: string; unit: string }> = {
  overhead_markup: { label: 'Overhead Markup', unit: 'multiplier' },
  hourly_rate: { label: 'Hourly Rate', unit: '$/hr' },
  mobilization_pct: { label: 'Mobilization Rate', unit: '(e.g. 0.08 = 8%)' },
  admin_pct: { label: 'Admin Rate', unit: '(e.g. 0.05 = 5%)' },
  gross_margin: { label: 'Gross Margin', unit: '(e.g. 0.35 = 35%)' },
  heritage_hrs_per_lf: { label: 'Heritage Hours per LF', unit: 'hrs/lf' },
  prestige_hrs_per_lf: { label: 'Prestige Hours per LF', unit: 'hrs/lf' },
  standard_hrs_per_lf: { label: 'Standard Hours per LF', unit: 'hrs/lf' },
  standard_hrs_per_ui: { label: 'Standard Hours per UI', unit: 'hrs/ui' },
  sundries_hrs_per_jamb: { label: 'Sundries Hours per Jamb', unit: 'hrs/jamb' },
  weatherstrip_mat_per_lf: { label: 'Weatherstrip Material per LF', unit: '$/lf' },
  weatherstrip_lf_per_hr: { label: 'Weatherstrip LF per Hour', unit: 'lf/hr' },
  jamb_liner_hrs: { label: 'Jamb Liner Hours', unit: 'hrs' },
  materials_per_jamb: { label: 'Materials per Jamb', unit: '$' },
  trim_hrs_per_lf_restore: { label: 'Trim Hours per LF (Restore)', unit: 'hrs/lf' },
  trim_hrs_per_lf_install: { label: 'Trim Hours per LF (Install)', unit: 'hrs/lf' },
  install_hrs_per_jamb: { label: 'Install Hours per Jamb', unit: 'hrs/jamb' },
  remove_hrs_per_jamb: { label: 'Remove Hours per Jamb', unit: 'hrs/jamb' },
  build_hrs_per_jamb: { label: 'Build Hours per Jamb', unit: 'hrs/jamb' },
  heritage_hrs_per_ui_plus: { label: 'Heritage Hours per UI+', unit: 'hrs/ui' },
  admin_hrs_per_sash: { label: 'Admin Hours per Sash', unit: 'hrs/sash' },
  thick_sash_addtl_hrs: { label: 'Thick Sash Additional Hours', unit: 'hrs' },
  build_finish_hrs_per_sash: { label: 'Build/Finish Hours per Sash', unit: 'hrs/sash' },
  build_hrs_per_jamb_sash: { label: 'Build Hours per Jamb Sash', unit: 'hrs' },
  materials_per_sash: { label: 'Materials per Sash', unit: '$' },
  build_hrs_per_lite: { label: 'Build Hours per Lite', unit: 'hrs/lite' },
  finish_hrs_per_jamb_sash: { label: 'Finish Hours per Jamb Sash', unit: 'hrs' },
  basic_hrs_per_lite: { label: 'Basic Hours per Lite', unit: 'hrs/lite' },
  standard_hrs_per_lite: { label: 'Standard Hours per Lite', unit: 'hrs/lite' },
  accoya_bf_sash_divisor: { label: 'Accoya BF Sash Divisor', unit: 'divisor' },
  accoya_bf_per_lite: { label: 'Accoya BF per Lite', unit: 'bf/lite' },
  storm_build_hrs: { label: 'Storm Build Hours', unit: 'hrs' },
  storm_finish_hrs: { label: 'Storm Finish Hours', unit: 'hrs' },
  storm_bf_accoya: { label: 'Storm BF Accoya', unit: 'bf' },
  storm_materials_per_piece: { label: 'Storm Materials per Piece', unit: '$' },
  storm_install_hrs: { label: 'Storm Install Hours', unit: 'hrs' },
  screen_build_hrs: { label: 'Screen Build Hours', unit: 'hrs' },
  screen_finish_hrs: { label: 'Screen Finish Hours', unit: 'hrs' },
  screen_bf_accoya: { label: 'Screen BF Accoya', unit: 'bf' },
  screen_materials_per_piece: { label: 'Screen Materials per Piece', unit: '$' },
  screen_install_hrs: { label: 'Screen Install Hours', unit: 'hrs' },
  screen_door_abcg_build_hrs: { label: 'Screen Door ABCG Build Hours', unit: 'hrs' },
  screen_door_defh_build_hrs: { label: 'Screen Door DEFH Build Hours', unit: 'hrs' },
  screen_door_abcg_finish_hrs: { label: 'Screen Door ABCG Finish Hours', unit: 'hrs' },
  screen_door_defh_finish_hrs: { label: 'Screen Door DEFH Finish Hours', unit: 'hrs' },
  screen_door_bf_accoya: { label: 'Screen Door BF Accoya', unit: 'bf' },
  care_plus_per_sf: { label: 'Care Plus per SF', unit: '$/sf' },
  care_plus_mats: { label: 'Care Plus Materials', unit: '$' },
  care_plus_markup: { label: 'Care Plus Markup', unit: 'multiplier' },
  heritage_slab_hrs_per_sf: { label: 'Heritage Slab Hours per SF', unit: 'hrs/sf' },
  heritage_jamb_hrs_per_lf: { label: 'Heritage Jamb Hours per LF', unit: 'hrs/lf' },
  heritage_hrs_per_lite_door: { label: 'Heritage Hours per Lite (Door)', unit: 'hrs/lite' },
  heritage_hrs_per_panel: { label: 'Heritage Hours per Panel', unit: 'hrs/panel' },
  standard_slab_hrs_per_sf: { label: 'Standard Slab Hours per SF', unit: 'hrs/sf' },
  standard_jamb_hrs_per_lf: { label: 'Standard Jamb Hours per LF', unit: 'hrs/lf' },
  standard_hrs_per_lite_door: { label: 'Standard Hours per Lite (Door)', unit: 'hrs/lite' },
  standard_hrs_per_panel: { label: 'Standard Hours per Panel', unit: 'hrs/panel' },
  materials_per_door: { label: 'Materials per Door', unit: '$' },
  door_slab_build_hrs: { label: 'Door Slab Build Hours', unit: 'hrs' },
  door_jamb_build_hrs: { label: 'Door Jamb Build Hours', unit: 'hrs' },
  door_jamb_build_finish_hrs: { label: 'Door Jamb Build/Finish Hours', unit: 'hrs' },
  door_slab_build_finish_hrs: { label: 'Door Slab Build/Finish Hours', unit: 'hrs' },
  door_build_hrs_per_panel: { label: 'Door Build Hours per Panel', unit: 'hrs/panel' },
  door_build_hrs_per_lite: { label: 'Door Build Hours per Lite', unit: 'hrs/lite' },
  door_lite_panel_build_finish_hrs: { label: 'Door Lite/Panel Build/Finish Hours', unit: 'hrs' },
  door_jamb_remove_hrs: { label: 'Door Jamb Remove Hours', unit: 'hrs' },
  door_jamb_install_hrs: { label: 'Door Jamb Install Hours', unit: 'hrs' },
  steel_frame_hrs_per_lf: { label: 'Steel Frame Hours per LF', unit: 'hrs/lf' },
  steel_sundries_per_sash: { label: 'Steel Sundries per Sash', unit: '$' },
  steel_shop_hrs_per_sash_lite: { label: 'Steel Shop Hours per Sash Lite', unit: 'hrs' },
  steel_hrs_sash_remove_install: { label: 'Steel Hours Sash Remove/Install', unit: 'hrs' },
  steel_blasting_per_lite: { label: 'Steel Blasting per Lite', unit: '$' },
  steel_site_hrs_per_sf: { label: 'Steel Site Hours per SF', unit: 'hrs/sf' },
  steel_materials_per_lite: { label: 'Steel Materials per Lite', unit: '$' },
  steel_materials_per_frame_lf: { label: 'Steel Materials per Frame LF', unit: '$/lf' },
  louvered_build_hrs_per_sf: { label: 'Louvered Build Hours per SF', unit: 'hrs/sf' },
  board_batten_build_hrs_per_sf: { label: 'Board & Batten Build Hours per SF', unit: 'hrs/sf' },
  raised_panel_build_hrs_per_sf: { label: 'Raised Panel Build Hours per SF', unit: 'hrs/sf' },
  shaker_build_hrs_per_sf: { label: 'Shaker Build Hours per SF', unit: 'hrs/sf' },
  prime_hrs_per_shutter: { label: 'Prime Hours per Shutter', unit: 'hrs/shutter' },
  paint_hrs_per_shutter: { label: 'Paint Hours per Shutter', unit: 'hrs/shutter' },
  install_hrs_per_shutter: { label: 'Install Hours per Shutter', unit: 'hrs/shutter' },
  build_hrs_per_panel_shutter: { label: 'Build Hours per Panel (Shutter)', unit: 'hrs/panel' },
  materials_per_shutter: { label: 'Materials per Shutter', unit: '$' },
}

// Mock storage for financial defaults in dev mode
let mockFinancialDefaults = { ...DEFAULT_FINANCIALS }

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

export async function getFinancialDefaults(): Promise<typeof DEFAULT_FINANCIALS> {
  if (isDevMode) {
    return mockFinancialDefaults
  }

  const supabase = await createClient()

  // Get from system_settings table or a dedicated financial_defaults table
  const { data, error } = await supabase
    .from('system_settings')
    .select('value')
    .eq('key', 'financial_defaults')
    .single()

  if (error || !data) {
    console.error('Error fetching financial defaults:', error)
    return DEFAULT_FINANCIALS
  }

  return { ...DEFAULT_FINANCIALS, ...data.value }
}

export async function updateFinancialDefaults(
  updates: Partial<typeof DEFAULT_FINANCIALS>
): Promise<typeof DEFAULT_FINANCIALS> {
  if (isDevMode) {
    mockFinancialDefaults = { ...mockFinancialDefaults, ...updates }
    return mockFinancialDefaults
  }

  const supabase = await createClient()

  // First get current values
  const current = await getFinancialDefaults()
  const updated = { ...current, ...updates }

  const { error } = await supabase
    .from('system_settings')
    .upsert({
      key: 'financial_defaults',
      value: updated,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    console.error('Error updating financial defaults:', error)
    throw new Error('Failed to update financial defaults')
  }

  return updated
}

export async function resetFinancialDefaults(): Promise<typeof DEFAULT_FINANCIALS> {
  if (isDevMode) {
    mockFinancialDefaults = { ...DEFAULT_FINANCIALS }
    return mockFinancialDefaults
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('system_settings')
    .upsert({
      key: 'financial_defaults',
      value: DEFAULT_FINANCIALS,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    console.error('Error resetting financial defaults:', error)
    throw new Error('Failed to reset financial defaults')
  }

  return DEFAULT_FINANCIALS
}
