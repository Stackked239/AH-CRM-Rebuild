// Database types matching the Supabase schema

export type UserRole = 'sales_rep' | 'sales_manager' | 'admin' | 'finance' | 'owner_executive' | 'field_crew'

export type OpportunityType = 'Residential' | 'Commercial'

export type OpportunityStage =
  | 'Lead - Cold'
  | 'Qualified Prospect'
  | 'ROM'
  | 'Proposal Sent'
  | 'Closed Won'
  | 'Closed Lost'

export type CommercialMilestone =
  | 'Target project identified'
  | 'Architect / consultant engaged'
  | 'Spec influence established'
  | 'Included in drawings / bid set'
  | 'GC engagement / bid invitation'
  | 'Bid submitted'
  | 'Clarifications / VE underway'
  | 'Award pending (external approval)'
  | 'Contract executed'

export type ConfidenceTier = 'Tier 1' | 'Tier 2' | 'Tier 3'

export type ExternalDependency =
  | 'None'
  | 'Grant funding'
  | 'Board approval'
  | 'Public bid calendar'
  | 'GC award pending'
  | 'Other'

export type LeadTemperature = 'Hot' | 'Warm' | 'Cold'

export type PreferredContactMethod = 'Phone' | 'Email' | 'Text' | 'Other'

export type ActivityType = 'call' | 'email' | 'meeting' | 'site_visit' | 'note' | 'task' | 'sms'

export type TaskStatus = 'Open' | 'In Progress' | 'Completed' | 'Deferred'

export type TaskPriority = 'High' | 'Medium' | 'Low'

export type BidSheetStatus = 'draft' | 'review' | 'sent' | 'approved' | 'changes_requested'

export type ProjectStatus = 'Not Started' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled'

export type CalendarEventType = 'site_visit' | 'installation' | 'meeting' | 'follow_up' | 'crew_schedule' | 'other'

export type TimeEntryCategory =
  | 'Admin'
  | 'Mobilization & Travel'
  | 'Site'
  | 'Sash'
  | 'Sundries'
  | 'Storms & Screens'
  | 'Doors'
  | 'Carpentry'
  | 'Shutters'
  | 'Misc'

export type NotificationType =
  | 'proposal_followup_sla'
  | 'stalled_deal_warning'
  | 'pipeline_coverage_risk'
  | 'task_overdue'
  | 'bid_approved'
  | 'bid_changes_requested'
  | 'general'

export type NotificationSeverity = 'info' | 'warning' | 'critical'

export type ShutterStyle = 'Louvered' | 'Board & Batten' | 'Raised Panel' | 'Shaker'

export type TreatmentTier = 'Prestige' | 'Heritage' | 'Standard' | 'Steel'

export type OriginLocation = 'Orlando' | 'Tampa' | 'Savannah' | 'Birmingham'

export type IntegrationName = 'gmail' | 'ringcentral' | 'google_forms' | 'typeform' | 'slack'

export type IntegrationStatus = 'not_configured' | 'configured' | 'connected' | 'error'

export type MaterialCategory =
  | 'LUMBER'
  | 'MILLWORK'
  | 'SIDING'
  | 'WEATHERSTRIPPING'
  | 'SHEET GOODS'
  | 'SCREENING'
  | 'GLASS'

export type MaterialUnit = 'BF' | 'LF' | 'SF' | 'EACH' | 'BUNDLE' | 'SHEET'

// Database table types
export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url: string | null
  phone: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Contact {
  id: string
  account_id: string | null
  salutation: string | null
  first_name: string
  last_name: string
  full_name: string
  phone: string | null
  mobile_phone: string | null
  home_phone: string | null
  other_phone: string | null
  email: string | null
  title: string | null
  position_title: string | null
  department: string | null
  preferred_contact_method: PreferredContactMethod | null
  has_opted_out_of_email: boolean
  birthdate: string | null
  description: string | null
  lead_source: string | null
  first_call_datetime: string | null
  first_email_datetime: string | null
  last_activity_date: string | null
  owner_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  last_viewed_at: string | null
  // Relations
  account?: Account
  owner?: User
}

export interface Account {
  id: string
  name: string
  type: string | null
  shipping_street: string | null
  shipping_city: string | null
  shipping_state: string | null
  shipping_postal_code: string | null
  shipping_country: string | null
  phone: string | null
  website: string | null
  industry: string | null
  number_of_employees: number | null
  description: string | null
  last_activity_date: string | null
  owner_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  last_viewed_at: string | null
  // Relations
  owner?: User
  contacts?: Contact[]
  opportunities?: Opportunity[]
}

export interface Opportunity {
  id: string
  name: string
  account_id: string | null
  primary_contact_id: string | null
  contact_email: string | null
  description: string | null
  stage_name: OpportunityStage
  amount: number | null
  probability: number
  close_date: string | null
  type: string | null
  next_step: string | null
  lead_source: string | null
  opportunity_type: OpportunityType
  street: string | null
  city_town: string | null
  state: string | null
  zip_code: string | null
  lead_temperature: LeadTemperature | null
  lead_in_budget_range: boolean | null
  lead_in_services: string | null
  lead_in_lead_source: string | null
  internal_referral: string | null
  referred_by: string | null
  amount_weighted: number | null
  commercial_milestone: CommercialMilestone | null
  confidence_tier: ConfidenceTier | null
  external_dependency: ExternalDependency | null
  tier_weight: number
  tier_weighted_value: number
  knowify_job_id: string | null
  preferred_contact_method_from_contact: string | null
  last_stage_change_date: string | null
  qualified_prospect_timestamp: string | null
  rom_timestamp: string | null
  proposal_sent_timestamp: string | null
  lead_cold_timestamp: string | null
  rom_day_counter: number | null
  next_activity_date: string | null
  last_activity_date: string | null
  last_meaningful_activity: string | null
  has_open_activity: boolean
  has_overdue_task: boolean
  days_since_milestone_change: number | null
  owner_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  last_viewed_at: string | null
  // Relations
  account?: Account
  primary_contact?: Contact
  owner?: User
  bid_sheet?: BidSheet
}

export interface Activity {
  id: string
  related_to_type: 'contact' | 'account' | 'opportunity' | 'project'
  related_to_id: string
  activity_type: ActivityType
  subject: string | null
  description: string | null
  call_duration_seconds: number | null
  call_direction: 'inbound' | 'outbound' | null
  call_disposition: string | null
  due_date: string | null
  priority: TaskPriority | null
  status: TaskStatus
  is_meaningful: boolean
  assigned_to: string | null
  created_by: string | null
  created_at: string
  completed_at: string | null
  // Relations
  assigned_user?: User
  created_user?: User
}

export interface Attachment {
  id: string
  related_to_type: 'contact' | 'account' | 'opportunity' | 'project' | 'bid_sheet'
  related_to_id: string
  file_name: string
  file_size: number | null
  mime_type: string | null
  storage_path: string
  description: string | null
  uploaded_by: string | null
  created_at: string
  // Relations
  uploader?: User
}

export interface CalendarEvent {
  id: string
  title: string
  description: string | null
  start_time: string
  end_time: string
  all_day: boolean
  event_type: CalendarEventType | null
  location: string | null
  opportunity_id: string | null
  project_id: string | null
  attendees: string[]
  recurrence_rule: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  // Relations
  opportunity?: Opportunity
  project?: Project
}

export interface BidSheet {
  id: string
  opportunity_id: string
  version: string
  status: BidSheetStatus
  public_token: string
  public_url: string | null
  approved_at: string | null
  approved_by_name: string | null
  change_request_notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  // Relations
  opportunity?: Opportunity
  financials?: BidSheetFinancials
  windows?: BidSheetWindow[]
  doors?: BidSheetDoor[]
  shutters?: BidSheetShutter[]
  misc_items?: BidSheetMiscItem[]
  sales_summary?: BidSheetSalesSummary
  travel?: BidSheetTravel
}

export interface BidSheetFinancials {
  id: string
  bid_sheet_id: string
  overhead_markup: number
  hourly_rate: number
  mobilization_pct: number
  admin_pct: number
  gross_margin: number
  heritage_hrs_per_lf: number
  prestige_hrs_per_lf: number
  standard_hrs_per_lf: number
  standard_hrs_per_ui: number
  sundries_hrs_per_jamb: number
  weatherstrip_mat_per_lf: number
  weatherstrip_lf_per_hr: number
  jamb_liner_hrs: number
  materials_per_jamb: number
  trim_hrs_per_lf_restore: number
  trim_hrs_per_lf_install: number
  install_hrs_per_jamb: number
  remove_hrs_per_jamb: number
  build_hrs_per_jamb: number
  heritage_hrs_per_ui_plus: number
  admin_hrs_per_sash: number
  thick_sash_addtl_hrs: number
  build_finish_hrs_per_sash: number
  build_hrs_per_jamb_sash: number
  materials_per_sash: number
  build_hrs_per_lite: number
  finish_hrs_per_jamb_sash: number
  basic_hrs_per_lite: number
  standard_hrs_per_lite: number
  accoya_bf_sash_divisor: number
  accoya_bf_per_lite: number
  storm_build_hrs: number
  storm_finish_hrs: number
  storm_bf_accoya: number
  storm_materials_per_piece: number
  storm_install_hrs: number
  screen_build_hrs: number
  screen_finish_hrs: number
  screen_bf_accoya: number
  screen_materials_per_piece: number
  screen_install_hrs: number
  screen_door_abcg_build_hrs: number
  screen_door_defh_build_hrs: number
  screen_door_abcg_finish_hrs: number
  screen_door_defh_finish_hrs: number
  screen_door_bf_accoya: number
  care_plus_per_sf: number
  care_plus_mats: number
  care_plus_markup: number
  heritage_slab_hrs_per_sf: number
  heritage_jamb_hrs_per_lf: number
  heritage_hrs_per_lite_door: number
  heritage_hrs_per_panel: number
  standard_slab_hrs_per_sf: number
  standard_jamb_hrs_per_lf: number
  standard_hrs_per_lite_door: number
  standard_hrs_per_panel: number
  materials_per_door: number
  door_slab_build_hrs: number
  door_jamb_build_hrs: number
  door_jamb_build_finish_hrs: number
  door_slab_build_finish_hrs: number
  door_build_hrs_per_panel: number
  door_build_hrs_per_lite: number
  door_lite_panel_build_finish_hrs: number
  door_jamb_remove_hrs: number
  door_jamb_install_hrs: number
  steel_frame_hrs_per_lf: number
  steel_sundries_per_sash: number
  steel_shop_hrs_per_sash_lite: number
  steel_hrs_sash_remove_install: number
  steel_blasting_per_lite: number
  steel_site_hrs_per_sf: number
  steel_materials_per_lite: number
  steel_materials_per_frame_lf: number
  louvered_build_hrs_per_sf: number
  board_batten_build_hrs_per_sf: number
  raised_panel_build_hrs_per_sf: number
  shaker_build_hrs_per_sf: number
  prime_hrs_per_shutter: number
  paint_hrs_per_shutter: number
  install_hrs_per_shutter: number
  build_hrs_per_panel_shutter: number
  materials_per_shutter: number
  created_at: string
  updated_at: string
}

export interface BidSheetWindow {
  id: string
  bid_sheet_id: string
  row_number: number
  count: number
  description: string | null
  style: string | null
  type: string | null
  balances: string | null
  treatment: TreatmentTier | null
  room: string | null
  floor: string | null
  window_number: string | null
  elevation: string | null
  width: number | null
  length: number | null
  top_lites: number | null
  left_lites: number | null
  bot_lites: number | null
  right_lites: number | null
  total_lites: number | null
  sash_thickness: number | null
  jamb_type: string | null
  sash_type: string | null
  curved: boolean
  wood_type: string | null
  remove_jamb: boolean
  install_jamb: boolean
  trim: string | null
  existing_glass: string | null
  final_glass: string | null
  varnish_sash: string | null
  varnish_jamb: string | null
  hardware_details: string | null
  hardware_link: string | null
  hardware_cost: number
  sill_replace: boolean
  sub_sill_replace: boolean
  weatherstrip: boolean
  austin_care_plus: boolean
  austin_shield_storm: string | null
  storm_glass: string | null
  screen: string | null
  screen_door: string | null
  screen_install: boolean
  screening_type: string | null
  storm_screen_thickness: number | null
  price_prestige: number | null
  price_heritage: number | null
  price_standard: number | null
  price_steel: number | null
  calc_mobilization_admin: number | null
  calc_ws: number | null
  calc_install: number | null
  calc_trim: number | null
  calc_sill: number | null
  calc_hardware: number | null
  calc_storm: number | null
  calc_screen: number | null
  calc_care_plus: number | null
  calc_total: number | null
  calc_lf: number | null
  calc_sf: number | null
  calc_ui_plus: number | null
  calc_glass_sf: number | null
  calc_storm_glass: number | null
  calc_sash_bf: number | null
  calc_jamb_bf: number | null
  calc_screen_bf: number | null
  calc_int_trim_lf: number | null
  calc_ext_trim_lf: number | null
  calc_austin_care: number | null
  created_at: string
  updated_at: string
}

export interface BidSheetDoor {
  id: string
  bid_sheet_id: string
  row_number: number
  count: number
  description: string | null
  treatment: TreatmentTier | null
  jamb_type: string | null
  slab_type: string | null
  wood_type: string | null
  curved: boolean
  width: number | null
  length: number | null
  thickness: number | null
  num_lites: number
  num_panels: number
  existing_glass: string | null
  final_glass: string | null
  glass_sf: number | null
  varnish_interior: string | null
  varnish_exterior: string | null
  remove_jamb: boolean
  install_jamb: boolean
  trim: string | null
  hardware_details: string | null
  hardware_link: string | null
  hardware_cost: number
  weatherstrip: boolean
  calc_jamb: number | null
  calc_slab: number | null
  calc_glass: number | null
  calc_install: number | null
  calc_trim: number | null
  calc_hardware: number | null
  calc_ws: number | null
  calc_mobil_admin: number | null
  calc_total: number | null
  calc_jamb_bf: number | null
  calc_slab_bf: number | null
  calc_lf: number | null
  calc_sf: number | null
  calc_int_trim_lf: number | null
  calc_ext_trim_lf: number | null
  created_at: string
  updated_at: string
}

export interface BidSheetShutter {
  id: string
  bid_sheet_id: string
  row_number: number
  description: string | null
  room: string | null
  style: ShutterStyle | null
  floor: string | null
  install: boolean
  width: number | null
  length: number | null
  thickness: number | null
  wood_type: string | null
  num_shutters: number
  num_panels_per_shutter: number
  curved: boolean
  primed: boolean
  painted: boolean
  hardware_details: string | null
  hardware_link: string | null
  hardware_cost: number
  calc_shutters: number | null
  calc_installation: number | null
  calc_hardware: number | null
  calc_mobil_admin: number | null
  calc_total: number | null
  calc_bf: number | null
  calc_sf: number | null
  calc_materials: number | null
  created_at: string
  updated_at: string
}

export interface BidSheetMiscItem {
  id: string
  bid_sheet_id: string
  row_number: number
  pct_done: number
  qty: number | null
  item: string | null
  vendor: string | null
  labor_hrs: number
  carpentry_hrs: number
  material_cost_per_item: number
  materials_cost: number | null
  price: number | null
  calc_mobil_admin: number | null
  calc_total: number | null
  mblz_hrs: number | null
  est_hrs_complete: number | null
  value_complete: number | null
  is_bond: boolean
  is_contingency: boolean
  contingency_pct: number
  is_coa: boolean
  is_permit: boolean
  is_engineering: boolean
  is_custom_knife: boolean
  is_templating: boolean
  created_at: string
  updated_at: string
}

export interface BidSheetSalesSummary {
  id: string
  bid_sheet_id: string
  prestige_totals: Record<string, number>
  heritage_totals: Record<string, number>
  standard_totals: Record<string, number>
  steel_totals: Record<string, number>
  created_at: string
  updated_at: string
}

export interface BidSheetTravel {
  id: string
  bid_sheet_id: string
  craftsmen: number
  cells: number
  working_site_days: number
  trips: number
  days_away: number
  remove_restore_hrs: number
  install_hrs: number
  misc_rr_hrs: number
  misc_install_hrs: number
  is_overnight: boolean
  is_commuter: boolean
  is_commercial_project: boolean
  is_overtime: boolean
  origin_location: OriginLocation | null
  destination_address: string | null
  travel_labor: number
  per_diem_rate: number
  per_diem_total: number
  lodging: number
  mileage_rate: number
  total_mileage: number
  travel_total: number
  created_at: string
  updated_at: string
}

export interface JobMaterial {
  id: string
  category: MaterialCategory
  subcategory: string | null
  item_name: string
  unit: MaterialUnit
  unit_cost: number
  vendor: string | null
  notes: string | null
  min_quantity: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BidSheetMaterial {
  id: string
  bid_sheet_id: string
  job_material_id: string
  quantity: number
  unit_cost_override: number | null
  notes: string | null
  row_number: number
  created_at: string
  updated_at: string
  // Relations
  job_material?: JobMaterial
}

export interface Project {
  id: string
  opportunity_id: string | null
  bid_sheet_id: string | null
  name: string
  status: ProjectStatus
  proposal_price: number | null
  materials_budget: number | null
  labor_budget: number | null
  target_margin: number
  start_date: string | null
  target_end_date: string | null
  actual_end_date: string | null
  total_budgeted_hrs: number | null
  total_actual_hrs: number | null
  total_carpentry_hrs: number | null
  total_work_completed: number | null
  gross_margin: number | null
  project_manager_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  // Relations
  opportunity?: Opportunity
  bid_sheet?: BidSheet
  project_manager?: User
}

export interface TrackerSite {
  id: string
  project_id: string
  bid_sheet_window_id: string | null
  row_number: number
  description: string | null
  type: string | null
  floor: string | null
  elevation: string | null
  window_number: string | null
  varnish: string | null
  weatherstrip: boolean
  trim: string | null
  treatment: TreatmentTier | null
  pulled: boolean
  scraped: boolean
  repair: boolean
  sand: boolean
  prime: boolean
  paint_1: boolean
  paint_2: boolean
  mechanics: boolean
  sash_in: boolean
  ws_done: boolean
  trim_done: boolean
  installed: boolean
  pb_type: string | null
  build: boolean
  jamb_hrs_est: number
  carp_hrs_est: number
  team_hrs_est: number
  ws_hrs: number
  trim_sill_hrs: number
  install_hrs: number
  mobilize_hrs: number
  progress_hrs: number
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TrackerSash {
  id: string
  project_id: string
  bid_sheet_window_id: string | null
  row_number: number
  description: string | null
  type: string | null
  floor: string | null
  elevation: string | null
  window_number: string | null
  num_sash: number | null
  top_lites: number | null
  bot_lites: number | null
  treatment: TreatmentTier | null
  deglaze: boolean
  stripped: boolean
  repaired: boolean
  primed: boolean
  glass: boolean
  glazed: boolean
  int_paint: boolean
  ext_paint: boolean
  top_done: boolean
  bot_done: boolean
  total_hrs_est: number
  carp_hrs_est: number
  team_hrs_est: number
  admin_hrs: number
  progress_hrs: number
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TrackerSundries {
  id: string
  project_id: string
  bid_sheet_window_id: string | null
  row_number: number
  description: string | null
  type: string | null
  floor: string | null
  elevation: string | null
  window_number: string | null
  pb_type: string | null
  pb_width: number | null
  pb_length: number | null
  treatment: TreatmentTier | null
  pb_ready: boolean
  stops_ready: boolean
  hardware_ready: boolean
  hrs_est: number
  hrs: number
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TrackerDoor {
  id: string
  project_id: string
  bid_sheet_door_id: string | null
  row_number: number
  description: string | null
  weatherstrip: boolean
  glass: string | null
  treatment: TreatmentTier | null
  jamb_done: boolean
  scraped: boolean
  repair: boolean
  sand: boolean
  prime: boolean
  paint_1: boolean
  paint_2: boolean
  hardware_done: boolean
  slab_in: boolean
  ws_done: boolean
  trim_done: boolean
  installed: boolean
  build_jamb: boolean
  build_slab: boolean
  total_hrs_est: number
  carp_hrs_est: number
  team_hrs_est: number
  trim_hrs: number
  install_hrs: number
  ws_hrs: number
  mobilize_hrs: number
  progress_hrs: number
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TrackerScreenStorm {
  id: string
  project_id: string
  bid_sheet_window_id: string | null
  row_number: number
  description: string | null
  floor: string | null
  elevation: string | null
  window_number: string | null
  screen_door: string | null
  screening: string | null
  glazing: string | null
  width: number | null
  length: number | null
  built: boolean
  painted: boolean
  screened_glazed: boolean
  ready_to_ship: boolean
  total_hrs_est: number
  carp_hrs_est: number
  general_hrs_est: number
  install_hrs: number
  mobilize_hrs: number
  progress_hrs: number
  pct_complete: number
  value: number
  value_completed: number
  materials: number
  created_at: string
  updated_at: string
}

export interface TrackerShutter {
  id: string
  project_id: string
  bid_sheet_shutter_id: string | null
  row_number: number
  window_reference: string | null // renamed from "window" (reserved keyword)
  description: string | null
  style: ShutterStyle | null
  num_shutters: number | null
  num_panels: number | null
  curved: boolean
  primed: boolean
  painted: boolean
  install: boolean
  floor: string | null
  mill: boolean
  route: boolean
  assemble: boolean
  sand: boolean
  prime_done: boolean
  paint_done: boolean
  install_done: boolean
  total_hrs_est: number
  carp_hrs_est: number
  team_hrs_est: number
  install_hrs_est: number
  mobilize_hrs: number
  progress_hrs: number
  pct_complete: number
  value: number
  value_completed: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ProjectDashboard {
  id: string
  project_id: string
  site_jamb_progress: Record<string, number>
  sash_progress: Record<string, number>
  sundries_progress: Record<string, number>
  doors_progress: Record<string, number>
  shutters_progress: Record<string, number>
  misc_progress: Record<string, number>
  screen_storm_progress: Record<string, number>
  scheduling: Record<string, unknown>
  total_budgeted_hrs: number
  budgeted_team_hrs: number
  actual_team_hrs: number
  actual_carpentry_hrs: number
  total_actual_hrs: number
  materials_budget: number
  labor_budget: number
  diem_hotel_sales: number
  proposal_price: number
  gross_margin: number
  target_margin: number
  total_work_completed: number
  sales_commission: number
  adjustment_to_meet_margin: number
  created_at: string
  updated_at: string
}

export interface TimeEntry {
  id: string
  project_id: string
  user_id: string | null
  category: TimeEntryCategory
  hours: number
  date: string
  notes: string | null
  created_at: string
  // Relations
  user?: User
  project?: Project
}

export interface Notification {
  id: string
  user_id: string | null
  type: NotificationType
  title: string
  message: string | null
  severity: NotificationSeverity
  related_to_type: string | null
  related_to_id: string | null
  is_read: boolean
  read_at: string | null
  created_at: string
  // Relations
  user?: User
}

export interface Integration {
  id: string
  name: IntegrationName
  is_enabled: boolean
  config: Record<string, unknown>
  status: IntegrationStatus
  last_sync_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

// Helper type for related records
export type RelatedToType = 'contact' | 'account' | 'opportunity' | 'project' | 'bid_sheet'
