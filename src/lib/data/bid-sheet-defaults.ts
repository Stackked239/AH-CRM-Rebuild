import type {
  BidSheet,
  BidSheetFinancials,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  BidSheetMiscItem,
  BidSheetSalesSummary,
  BidSheetTravel,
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

// Full bid sheet data interface (can be used in both client and server code)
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
