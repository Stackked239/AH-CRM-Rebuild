-- ============================================
-- Austin Historical CRM - Complete Database Schema
-- ============================================

-- ============================================
-- 1. CORE TABLES
-- ============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('sales_rep', 'sales_manager', 'admin', 'finance', 'owner_executive', 'field_crew')),
  avatar_url TEXT,
  phone TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT,

  -- Address
  shipping_street TEXT,
  shipping_city TEXT,
  shipping_state TEXT,
  shipping_postal_code TEXT,
  shipping_country TEXT,

  -- Details
  phone TEXT,
  website TEXT,
  industry TEXT,
  number_of_employees INTEGER,
  description TEXT,

  -- Activity
  last_activity_date DATE,

  -- Metadata
  owner_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,

  -- Name
  salutation TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  full_name TEXT GENERATED ALWAYS AS (
    COALESCE(salutation || ' ', '') || first_name || ' ' || last_name
  ) STORED,

  -- Phone
  phone TEXT,
  mobile_phone TEXT,
  home_phone TEXT,
  other_phone TEXT,

  -- Contact Info
  email TEXT,
  title TEXT,
  position_title TEXT,
  department TEXT,
  preferred_contact_method TEXT CHECK (preferred_contact_method IN ('Phone', 'Email', 'Text', 'Other')),

  -- Preferences
  has_opted_out_of_email BOOLEAN DEFAULT false,
  birthdate DATE,
  description TEXT,

  -- Lead Source
  lead_source TEXT,

  -- Activity Tracking
  first_call_datetime TIMESTAMPTZ,
  first_email_datetime TIMESTAMPTZ,
  last_activity_date DATE,

  -- Metadata
  owner_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- Opportunities table
CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  primary_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  contact_email TEXT,
  description TEXT,

  -- Pipeline
  stage_name TEXT NOT NULL DEFAULT 'Lead - Cold' CHECK (stage_name IN (
    'Lead - Cold',
    'Qualified Prospect',
    'ROM',
    'Proposal Sent',
    'Closed Won',
    'Closed Lost'
  )),
  amount DECIMAL(12,2),
  probability INTEGER DEFAULT 0,
  close_date DATE,
  type TEXT,
  next_step TEXT,
  lead_source TEXT,

  -- Opportunity Classification
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('Residential', 'Commercial')),

  -- Property Address
  street TEXT,
  city_town TEXT,
  state TEXT,
  zip_code TEXT,

  -- Lead Qualification
  lead_temperature TEXT CHECK (lead_temperature IN ('Hot', 'Warm', 'Cold')),
  lead_in_budget_range BOOLEAN,
  lead_in_services TEXT,
  lead_in_lead_source TEXT,

  -- Referral
  internal_referral TEXT,
  referred_by TEXT,

  -- Weighted Value (Residential)
  amount_weighted DECIMAL(12,2),

  -- Commercial-Specific Fields
  commercial_milestone TEXT CHECK (commercial_milestone IN (
    'Target project identified',
    'Architect / consultant engaged',
    'Spec influence established',
    'Included in drawings / bid set',
    'GC engagement / bid invitation',
    'Bid submitted',
    'Clarifications / VE underway',
    'Award pending (external approval)',
    'Contract executed'
  )),
  confidence_tier TEXT CHECK (confidence_tier IN ('Tier 1', 'Tier 2', 'Tier 3')),
  external_dependency TEXT CHECK (external_dependency IN (
    'None', 'Grant funding', 'Board approval',
    'Public bid calendar', 'GC award pending', 'Other'
  )),

  -- Computed Fields (stored for query performance)
  tier_weight DECIMAL(4,2) GENERATED ALWAYS AS (
    CASE confidence_tier
      WHEN 'Tier 1' THEN 0.75
      WHEN 'Tier 2' THEN 0.50
      WHEN 'Tier 3' THEN 0.20
      ELSE 0
    END
  ) STORED,
  tier_weighted_value DECIMAL(12,2) GENERATED ALWAYS AS (
    COALESCE(amount, 0) * CASE confidence_tier
      WHEN 'Tier 1' THEN 0.75
      WHEN 'Tier 2' THEN 0.50
      WHEN 'Tier 3' THEN 0.20
      ELSE 0
    END
  ) STORED,

  -- External IDs
  knowify_job_id TEXT,

  -- Preferred Contact Method (from contact)
  preferred_contact_method_from_contact TEXT,

  -- Timestamps for Stage Tracking
  last_stage_change_date TIMESTAMPTZ,
  qualified_prospect_timestamp TIMESTAMPTZ,
  rom_timestamp TIMESTAMPTZ,
  proposal_sent_timestamp TIMESTAMPTZ,
  lead_cold_timestamp TIMESTAMPTZ,
  rom_day_counter INTEGER, -- days since ROM stage

  -- Activity
  next_activity_date DATE,
  last_activity_date DATE,
  last_meaningful_activity TIMESTAMPTZ,
  has_open_activity BOOLEAN DEFAULT false,
  has_overdue_task BOOLEAN DEFAULT false,
  days_since_milestone_change INTEGER,

  -- Metadata
  owner_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- ============================================
-- 2. ACTIVITIES & TASKS
-- ============================================

CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Polymorphic association
  related_to_type TEXT NOT NULL CHECK (related_to_type IN ('contact', 'account', 'opportunity', 'project')),
  related_to_id UUID NOT NULL,

  activity_type TEXT NOT NULL CHECK (activity_type IN (
    'call', 'email', 'meeting', 'site_visit', 'note', 'task', 'sms'
  )),
  subject TEXT,
  description TEXT,

  -- For calls
  call_duration_seconds INTEGER,
  call_direction TEXT CHECK (call_direction IN ('inbound', 'outbound')),
  call_disposition TEXT,

  -- For tasks
  due_date DATE,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')),
  status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Completed', 'Deferred')),
  is_meaningful BOOLEAN DEFAULT true, -- for "last meaningful activity" calculation

  -- Metadata
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_activities_related ON activities(related_to_type, related_to_id);
CREATE INDEX IF NOT EXISTS idx_activities_due ON activities(due_date) WHERE status != 'Completed';

-- ============================================
-- 3. FILE ATTACHMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  related_to_type TEXT NOT NULL CHECK (related_to_type IN (
    'contact', 'account', 'opportunity', 'project', 'bid_sheet'
  )),
  related_to_id UUID NOT NULL,

  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  storage_path TEXT NOT NULL, -- Supabase Storage path
  description TEXT,

  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attachments_related ON attachments(related_to_type, related_to_id);

-- ============================================
-- 4. CALENDAR EVENTS
-- ============================================

-- Projects table (needed for FK, will be fully defined later)
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID UNIQUE REFERENCES opportunities(id),

  name TEXT NOT NULL,
  status TEXT DEFAULT 'Not Started' CHECK (status IN (
    'Not Started', 'In Progress', 'On Hold', 'Completed', 'Cancelled'
  )),

  -- From bid sheet
  proposal_price DECIMAL(12,2),
  materials_budget DECIMAL(12,2),
  labor_budget DECIMAL(12,2),
  target_margin DECIMAL(4,2) DEFAULT 0.60,

  -- Scheduling
  start_date DATE,
  target_end_date DATE,
  actual_end_date DATE,

  -- Totals (computed from trackers)
  total_budgeted_hrs DECIMAL(10,2),
  total_actual_hrs DECIMAL(10,2),
  total_carpentry_hrs DECIMAL(10,2),
  total_work_completed DECIMAL(12,2),
  gross_margin DECIMAL(4,2),

  -- PM fields
  project_manager_id UUID REFERENCES users(id),

  -- Metadata
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,

  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  all_day BOOLEAN DEFAULT false,

  event_type TEXT CHECK (event_type IN (
    'site_visit', 'installation', 'meeting', 'follow_up', 'crew_schedule', 'other'
  )),
  location TEXT,

  -- Associations
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,

  -- Attendees stored as JSONB array of user IDs
  attendees JSONB DEFAULT '[]',

  -- Recurrence
  recurrence_rule TEXT, -- iCal RRULE format

  -- Metadata
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_calendar_time ON calendar_events(start_time, end_time);

-- ============================================
-- 5. BID SHEET TABLES
-- ============================================

-- Master bid sheet record
CREATE TABLE IF NOT EXISTS bid_sheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID UNIQUE REFERENCES opportunities(id) ON DELETE CASCADE,
  version TEXT DEFAULT '1.0',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'sent', 'approved', 'changes_requested')),

  -- Public sharing
  public_token UUID DEFAULT gen_random_uuid(), -- for customer-facing URL
  public_url TEXT, -- generated URL
  approved_at TIMESTAMPTZ,
  approved_by_name TEXT,
  change_request_notes TEXT,

  -- Metadata
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add bid_sheet_id to projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS bid_sheet_id UUID REFERENCES bid_sheets(id);

-- Bid sheet financials (rates & constants)
CREATE TABLE IF NOT EXISTS bid_sheet_financials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID UNIQUE REFERENCES bid_sheets(id) ON DELETE CASCADE,

  -- General
  overhead_markup DECIMAL(4,2) DEFAULT 1.30,
  hourly_rate DECIMAL(8,2) DEFAULT 38.00,
  mobilization_pct DECIMAL(4,2) DEFAULT 0.08,
  admin_pct DECIMAL(4,2) DEFAULT 0.08,
  gross_margin DECIMAL(4,2) DEFAULT 0.60,

  -- Wood Site/Jamb rates
  heritage_hrs_per_lf DECIMAL(6,3) DEFAULT 0.540,
  prestige_hrs_per_lf DECIMAL(6,3) DEFAULT 0.500,
  standard_hrs_per_lf DECIMAL(6,3) DEFAULT 0.430,
  standard_hrs_per_ui DECIMAL(6,3) DEFAULT 0.083,
  sundries_hrs_per_jamb DECIMAL(6,3) DEFAULT 1.500,
  weatherstrip_mat_per_lf DECIMAL(8,2) DEFAULT 2.00,
  weatherstrip_lf_per_hr DECIMAL(6,2) DEFAULT 18.00,
  jamb_liner_hrs DECIMAL(6,2) DEFAULT 3.00,
  materials_per_jamb DECIMAL(8,2) DEFAULT 20.00,
  trim_hrs_per_lf_restore DECIMAL(6,3) DEFAULT 0.180,
  trim_hrs_per_lf_install DECIMAL(6,3) DEFAULT 0.200,
  install_hrs_per_jamb DECIMAL(6,2) DEFAULT 2.00,
  remove_hrs_per_jamb DECIMAL(6,2) DEFAULT 1.50,
  build_hrs_per_jamb DECIMAL(6,2) DEFAULT 4.00,

  -- Sash rates
  heritage_hrs_per_ui_plus DECIMAL(6,3) DEFAULT 0.070,
  admin_hrs_per_sash DECIMAL(6,2) DEFAULT 0.20,
  thick_sash_addtl_hrs DECIMAL(6,2) DEFAULT 0.25, -- 1 3/4" sash
  build_finish_hrs_per_sash DECIMAL(6,2) DEFAULT 3.00,
  build_hrs_per_jamb_sash DECIMAL(6,2) DEFAULT 2.00,
  materials_per_sash DECIMAL(8,2) DEFAULT 25.00,
  build_hrs_per_lite DECIMAL(6,3) DEFAULT 0.750,
  finish_hrs_per_jamb_sash DECIMAL(6,2) DEFAULT 2.00,
  basic_hrs_per_lite DECIMAL(6,3) DEFAULT 0.250,
  standard_hrs_per_lite DECIMAL(6,3) DEFAULT 0.300,
  accoya_bf_sash_divisor DECIMAL(6,3) DEFAULT 1.461,
  accoya_bf_per_lite DECIMAL(6,2) DEFAULT 0.50,

  -- Screen & Storm rates
  storm_build_hrs DECIMAL(6,2) DEFAULT 1.50,
  storm_finish_hrs DECIMAL(6,2) DEFAULT 4.00,
  storm_bf_accoya DECIMAL(6,2) DEFAULT 0.40,
  storm_materials_per_piece DECIMAL(8,2) DEFAULT 20.00,
  storm_install_hrs DECIMAL(6,2) DEFAULT 0.50,
  screen_build_hrs DECIMAL(6,2) DEFAULT 1.00,
  screen_finish_hrs DECIMAL(6,2) DEFAULT 4.00,
  screen_bf_accoya DECIMAL(6,2) DEFAULT 0.24,
  screen_materials_per_piece DECIMAL(8,2) DEFAULT 15.00,
  screen_install_hrs DECIMAL(6,2) DEFAULT 0.50,
  screen_door_abcg_build_hrs DECIMAL(6,2) DEFAULT 3.00,
  screen_door_defh_build_hrs DECIMAL(6,2) DEFAULT 4.00,
  screen_door_abcg_finish_hrs DECIMAL(6,2) DEFAULT 5.00,
  screen_door_defh_finish_hrs DECIMAL(6,2) DEFAULT 6.00,
  screen_door_bf_accoya DECIMAL(6,2) DEFAULT 0.50,

  -- Austin Care+
  care_plus_per_sf DECIMAL(6,4) DEFAULT 0.025,
  care_plus_mats DECIMAL(8,2) DEFAULT 3.00,
  care_plus_markup DECIMAL(6,3) DEFAULT 0.840,

  -- Door rates
  heritage_slab_hrs_per_sf DECIMAL(6,2) DEFAULT 1.20,
  heritage_jamb_hrs_per_lf DECIMAL(6,3) DEFAULT 0.320,
  heritage_hrs_per_lite_door DECIMAL(6,2) DEFAULT 1.00,
  heritage_hrs_per_panel DECIMAL(6,2) DEFAULT 1.20,
  standard_slab_hrs_per_sf DECIMAL(6,2) DEFAULT 0.50,
  standard_jamb_hrs_per_lf DECIMAL(6,3) DEFAULT 0.200,
  standard_hrs_per_lite_door DECIMAL(6,2) DEFAULT 0.50,
  standard_hrs_per_panel DECIMAL(6,2) DEFAULT 0.60,
  materials_per_door DECIMAL(8,2) DEFAULT 100.00,
  door_slab_build_hrs DECIMAL(6,2) DEFAULT 8.00,
  door_jamb_build_hrs DECIMAL(6,2) DEFAULT 3.00,
  door_jamb_build_finish_hrs DECIMAL(6,2) DEFAULT 2.00,
  door_slab_build_finish_hrs DECIMAL(6,2) DEFAULT 4.00,
  door_build_hrs_per_panel DECIMAL(6,2) DEFAULT 2.00,
  door_build_hrs_per_lite DECIMAL(6,2) DEFAULT 1.00,
  door_lite_panel_build_finish_hrs DECIMAL(6,3) DEFAULT 0.600,
  door_jamb_remove_hrs DECIMAL(6,2) DEFAULT 2.00,
  door_jamb_install_hrs DECIMAL(6,2) DEFAULT 5.00,

  -- Steel rates
  steel_frame_hrs_per_lf DECIMAL(6,3) DEFAULT 0.750,
  steel_sundries_per_sash DECIMAL(6,2) DEFAULT 0.50,
  steel_shop_hrs_per_sash_lite DECIMAL(6,3) DEFAULT 1.250,
  steel_hrs_sash_remove_install DECIMAL(6,2) DEFAULT 2.00,
  steel_blasting_per_lite DECIMAL(8,2) DEFAULT 25.00,
  steel_site_hrs_per_sf DECIMAL(6,2) DEFAULT 1.50,
  steel_materials_per_lite DECIMAL(8,2) DEFAULT 12.00,
  steel_materials_per_frame_lf DECIMAL(8,2) DEFAULT 2.50,

  -- Shutter rates
  louvered_build_hrs_per_sf DECIMAL(6,2) DEFAULT 0.40,
  board_batten_build_hrs_per_sf DECIMAL(6,2) DEFAULT 0.20,
  raised_panel_build_hrs_per_sf DECIMAL(6,2) DEFAULT 0.35,
  shaker_build_hrs_per_sf DECIMAL(6,2) DEFAULT 0.25,
  prime_hrs_per_shutter DECIMAL(6,2) DEFAULT 1.00,
  paint_hrs_per_shutter DECIMAL(6,2) DEFAULT 2.00,
  install_hrs_per_shutter DECIMAL(6,2) DEFAULT 1.50,
  build_hrs_per_panel_shutter DECIMAL(6,2) DEFAULT 0.50,
  materials_per_shutter DECIMAL(8,2) DEFAULT 20.00,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bid sheet windows (up to 500 rows)
CREATE TABLE IF NOT EXISTS bid_sheet_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID REFERENCES bid_sheets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,

  -- Identification
  count INTEGER DEFAULT 1,
  description TEXT,
  style TEXT,
  type TEXT,
  balances TEXT,
  treatment TEXT, -- Prestige, Heritage, Standard, Steel

  -- Location
  room TEXT,
  floor TEXT,
  window_number TEXT,
  elevation TEXT,

  -- Size
  width DECIMAL(8,3),
  length DECIMAL(8,3),

  -- Sash Details
  top_lites INTEGER,
  left_lites INTEGER,
  bot_lites INTEGER,
  right_lites INTEGER,
  total_lites INTEGER,
  sash_thickness DECIMAL(6,3),

  -- Build
  jamb_type TEXT,
  sash_type TEXT,
  curved BOOLEAN DEFAULT false,
  wood_type TEXT,

  -- Jamb Installation
  remove_jamb BOOLEAN DEFAULT false,
  install_jamb BOOLEAN DEFAULT false,
  trim TEXT,

  -- Glass
  existing_glass TEXT,
  final_glass TEXT,

  -- Varnish
  varnish_sash TEXT,
  varnish_jamb TEXT,

  -- Hardware
  hardware_details TEXT,
  hardware_link TEXT,
  hardware_cost DECIMAL(8,2) DEFAULT 0,

  -- Misc
  sill_replace BOOLEAN DEFAULT false,
  sub_sill_replace BOOLEAN DEFAULT false,
  weatherstrip BOOLEAN DEFAULT false,
  austin_care_plus BOOLEAN DEFAULT false,

  -- Storm & Screen
  austin_shield_storm TEXT,
  storm_glass TEXT,
  screen TEXT,
  screen_door TEXT,
  screen_install BOOLEAN DEFAULT false,
  screening_type TEXT,
  storm_screen_thickness DECIMAL(6,3),

  -- Calculated Pricing (per tier - stored after calculation)
  price_prestige DECIMAL(10,2),
  price_heritage DECIMAL(10,2),
  price_standard DECIMAL(10,2),
  price_steel DECIMAL(10,2),

  -- Calculation Breakdowns (JSON for flexibility)
  calc_mobilization_admin DECIMAL(10,2),
  calc_ws DECIMAL(10,2),
  calc_install DECIMAL(10,2),
  calc_trim DECIMAL(10,2),
  calc_sill DECIMAL(10,2),
  calc_hardware DECIMAL(10,2),
  calc_storm DECIMAL(10,2),
  calc_screen DECIMAL(10,2),
  calc_care_plus DECIMAL(10,2),
  calc_total DECIMAL(10,2),

  -- Metrics (computed)
  calc_lf DECIMAL(8,2),
  calc_sf DECIMAL(8,2),
  calc_ui_plus DECIMAL(8,2),
  calc_glass_sf DECIMAL(8,2),
  calc_storm_glass DECIMAL(8,2),
  calc_sash_bf DECIMAL(8,2),
  calc_jamb_bf DECIMAL(8,2),
  calc_screen_bf DECIMAL(8,2),
  calc_int_trim_lf DECIMAL(8,2),
  calc_ext_trim_lf DECIMAL(8,2),
  calc_austin_care DECIMAL(8,2),

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(bid_sheet_id, row_number)
);

CREATE INDEX IF NOT EXISTS idx_bid_windows ON bid_sheet_windows(bid_sheet_id);

-- Bid sheet doors
CREATE TABLE IF NOT EXISTS bid_sheet_doors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID REFERENCES bid_sheets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,

  count INTEGER DEFAULT 1,
  description TEXT,
  treatment TEXT,

  -- Build
  jamb_type TEXT,
  slab_type TEXT,
  wood_type TEXT,
  curved BOOLEAN DEFAULT false,

  -- Size
  width DECIMAL(8,3),
  length DECIMAL(8,3),
  thickness DECIMAL(6,3),

  -- Glass & Panels
  num_lites INTEGER DEFAULT 0,
  num_panels INTEGER DEFAULT 0,
  existing_glass TEXT,
  final_glass TEXT,
  glass_sf DECIMAL(8,2),

  -- Varnish
  varnish_interior TEXT,
  varnish_exterior TEXT,

  -- Jamb & Trim
  remove_jamb BOOLEAN DEFAULT false,
  install_jamb BOOLEAN DEFAULT false,
  trim TEXT,

  -- Hardware
  hardware_details TEXT,
  hardware_link TEXT,
  hardware_cost DECIMAL(8,2) DEFAULT 0,

  -- Misc
  weatherstrip BOOLEAN DEFAULT false,

  -- Pricing
  calc_jamb DECIMAL(10,2),
  calc_slab DECIMAL(10,2),
  calc_glass DECIMAL(10,2),
  calc_install DECIMAL(10,2),
  calc_trim DECIMAL(10,2),
  calc_hardware DECIMAL(10,2),
  calc_ws DECIMAL(10,2),
  calc_mobil_admin DECIMAL(10,2),
  calc_total DECIMAL(10,2),

  -- Metrics
  calc_jamb_bf DECIMAL(8,2),
  calc_slab_bf DECIMAL(8,2),
  calc_lf DECIMAL(8,2),
  calc_sf DECIMAL(8,2),
  calc_int_trim_lf DECIMAL(8,2),
  calc_ext_trim_lf DECIMAL(8,2),

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(bid_sheet_id, row_number)
);

-- Bid sheet shutters
CREATE TABLE IF NOT EXISTS bid_sheet_shutters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID REFERENCES bid_sheets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,

  description TEXT,
  room TEXT,
  style TEXT CHECK (style IN ('Louvered', 'Board & Batten', 'Raised Panel', 'Shaker')),
  floor TEXT,
  install BOOLEAN DEFAULT false,

  -- Window Opening
  width DECIMAL(8,3),
  length DECIMAL(8,3),
  thickness DECIMAL(6,3),
  wood_type TEXT,

  -- Design
  num_shutters INTEGER DEFAULT 1,
  num_panels_per_shutter INTEGER DEFAULT 1,
  curved BOOLEAN DEFAULT false,

  -- Finishes
  primed BOOLEAN DEFAULT false,
  painted BOOLEAN DEFAULT false,

  -- Hardware
  hardware_details TEXT,
  hardware_link TEXT,
  hardware_cost DECIMAL(8,2) DEFAULT 0,

  -- Pricing
  calc_shutters DECIMAL(10,2),
  calc_installation DECIMAL(10,2),
  calc_hardware DECIMAL(10,2),
  calc_mobil_admin DECIMAL(10,2),
  calc_total DECIMAL(10,2),

  -- Metrics
  calc_bf DECIMAL(8,2),
  calc_sf DECIMAL(8,2),
  calc_materials DECIMAL(10,2),

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(bid_sheet_id, row_number)
);

-- Bid sheet misc items
CREATE TABLE IF NOT EXISTS bid_sheet_misc_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID REFERENCES bid_sheets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,

  -- Item
  pct_done DECIMAL(5,2) DEFAULT 0,
  qty DECIMAL(8,2),
  item TEXT,
  vendor TEXT,

  -- Labor
  labor_hrs DECIMAL(8,2) DEFAULT 0,
  carpentry_hrs DECIMAL(8,2) DEFAULT 0,

  -- Pricing
  material_cost_per_item DECIMAL(10,2) DEFAULT 0,
  materials_cost DECIMAL(10,2),
  price DECIMAL(10,2),
  calc_mobil_admin DECIMAL(10,2),
  calc_total DECIMAL(10,2),

  -- Tracking
  mblz_hrs DECIMAL(8,2),
  est_hrs_complete DECIMAL(8,2),
  value_complete DECIMAL(10,2),

  -- Special flags
  is_bond BOOLEAN DEFAULT false,
  is_contingency BOOLEAN DEFAULT false,
  contingency_pct DECIMAL(5,2) DEFAULT 0.06,
  is_coa BOOLEAN DEFAULT false,
  is_permit BOOLEAN DEFAULT false,
  is_engineering BOOLEAN DEFAULT false,
  is_custom_knife BOOLEAN DEFAULT false,
  is_templating BOOLEAN DEFAULT false,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(bid_sheet_id, row_number)
);

-- Bid sheet sales summary
CREATE TABLE IF NOT EXISTS bid_sheet_sales_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID UNIQUE REFERENCES bid_sheets(id) ON DELETE CASCADE,

  -- Per-tier totals (JSON objects with line items)
  prestige_totals JSONB DEFAULT '{}',
  heritage_totals JSONB DEFAULT '{}',
  standard_totals JSONB DEFAULT '{}',
  steel_totals JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bid sheet travel
CREATE TABLE IF NOT EXISTS bid_sheet_travel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID UNIQUE REFERENCES bid_sheets(id) ON DELETE CASCADE,

  -- Inputs
  craftsmen INTEGER DEFAULT 0,
  cells INTEGER DEFAULT 0,
  working_site_days INTEGER DEFAULT 0,
  trips INTEGER DEFAULT 0,
  days_away INTEGER DEFAULT 0,

  -- Categories
  remove_restore_hrs DECIMAL(8,2) DEFAULT 0,
  install_hrs DECIMAL(8,2) DEFAULT 0,
  misc_rr_hrs DECIMAL(8,2) DEFAULT 0,
  misc_install_hrs DECIMAL(8,2) DEFAULT 0,

  -- Project Type flags
  is_overnight BOOLEAN DEFAULT false,
  is_commuter BOOLEAN DEFAULT false,
  is_commercial_project BOOLEAN DEFAULT false,
  is_overtime BOOLEAN DEFAULT false,

  -- Location
  origin_location TEXT CHECK (origin_location IN (
    'Orlando', 'Tampa', 'Savannah', 'Birmingham'
  )),
  destination_address TEXT,

  -- Costs
  travel_labor DECIMAL(10,2) DEFAULT 0,
  per_diem_rate DECIMAL(8,2) DEFAULT 59.00,
  per_diem_total DECIMAL(10,2) DEFAULT 0,
  lodging DECIMAL(10,2) DEFAULT 0,
  mileage_rate DECIMAL(6,2) DEFAULT 1.00,
  total_mileage DECIMAL(10,2) DEFAULT 0,
  travel_total DECIMAL(10,2) DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Job materials lookup table
CREATE TABLE IF NOT EXISTS job_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL, -- LUMBER, MILLWORK, SIDING, WEATHERSTRIPPING, SHEET GOODS, SCREENING, GLASS
  subcategory TEXT,
  item_name TEXT NOT NULL,
  unit TEXT NOT NULL, -- BF, LF, SF, EACH, BUNDLE, SHEET
  unit_cost DECIMAL(10,2) NOT NULL,
  vendor TEXT,
  notes TEXT,
  min_quantity DECIMAL(8,2),
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 6. PROJECT TRACKER TABLES
-- ============================================

-- Site tracker (window jamb/site work)
CREATE TABLE IF NOT EXISTS tracker_site (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_window_id UUID REFERENCES bid_sheet_windows(id),
  row_number INTEGER NOT NULL,

  description TEXT,
  type TEXT,
  floor TEXT,
  elevation TEXT,
  window_number TEXT,
  varnish TEXT,
  weatherstrip BOOLEAN DEFAULT false,
  trim TEXT,
  treatment TEXT,

  -- Build stages (boolean checkboxes)
  pulled BOOLEAN DEFAULT false,
  scraped BOOLEAN DEFAULT false,
  repair BOOLEAN DEFAULT false,
  sand BOOLEAN DEFAULT false,
  prime BOOLEAN DEFAULT false,
  paint_1 BOOLEAN DEFAULT false,
  paint_2 BOOLEAN DEFAULT false,
  mechanics BOOLEAN DEFAULT false,
  sash_in BOOLEAN DEFAULT false,
  ws_done BOOLEAN DEFAULT false,
  trim_done BOOLEAN DEFAULT false,
  installed BOOLEAN DEFAULT false,

  pb_type TEXT,
  build BOOLEAN DEFAULT false,

  -- Estimates
  jamb_hrs_est DECIMAL(8,2) DEFAULT 0,
  carp_hrs_est DECIMAL(8,2) DEFAULT 0,
  team_hrs_est DECIMAL(8,2) DEFAULT 0,
  ws_hrs DECIMAL(8,2) DEFAULT 0,
  trim_sill_hrs DECIMAL(8,2) DEFAULT 0,
  install_hrs DECIMAL(8,2) DEFAULT 0,
  mobilize_hrs DECIMAL(8,2) DEFAULT 0,

  -- Progress
  progress_hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Sash tracker
CREATE TABLE IF NOT EXISTS tracker_sash (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_window_id UUID REFERENCES bid_sheet_windows(id),
  row_number INTEGER NOT NULL,

  description TEXT,
  type TEXT,
  floor TEXT,
  elevation TEXT,
  window_number TEXT,
  num_sash INTEGER,
  top_lites INTEGER,
  bot_lites INTEGER,
  treatment TEXT,

  -- Build stages
  deglaze BOOLEAN DEFAULT false,
  stripped BOOLEAN DEFAULT false,
  repaired BOOLEAN DEFAULT false,
  primed BOOLEAN DEFAULT false,
  glass BOOLEAN DEFAULT false,
  glazed BOOLEAN DEFAULT false,
  int_paint BOOLEAN DEFAULT false,
  ext_paint BOOLEAN DEFAULT false,
  top_done BOOLEAN DEFAULT false,
  bot_done BOOLEAN DEFAULT false,

  -- Estimates
  total_hrs_est DECIMAL(8,2) DEFAULT 0,
  carp_hrs_est DECIMAL(8,2) DEFAULT 0,
  team_hrs_est DECIMAL(8,2) DEFAULT 0,
  admin_hrs DECIMAL(8,2) DEFAULT 0,

  -- Progress
  progress_hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Sundries tracker
CREATE TABLE IF NOT EXISTS tracker_sundries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_window_id UUID REFERENCES bid_sheet_windows(id),
  row_number INTEGER NOT NULL,

  description TEXT,
  type TEXT,
  floor TEXT,
  elevation TEXT,
  window_number TEXT,
  pb_type TEXT,
  pb_width DECIMAL(8,3),
  pb_length DECIMAL(8,3),
  treatment TEXT,

  -- Readiness
  pb_ready BOOLEAN DEFAULT false,
  stops_ready BOOLEAN DEFAULT false,
  hardware_ready BOOLEAN DEFAULT false,

  -- Estimates & Progress
  hrs_est DECIMAL(8,2) DEFAULT 0,
  hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Door tracker
CREATE TABLE IF NOT EXISTS tracker_doors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_door_id UUID REFERENCES bid_sheet_doors(id),
  row_number INTEGER NOT NULL,

  description TEXT,
  weatherstrip BOOLEAN DEFAULT false,
  glass TEXT,
  treatment TEXT,

  -- Build stages
  jamb_done BOOLEAN DEFAULT false,
  scraped BOOLEAN DEFAULT false,
  repair BOOLEAN DEFAULT false,
  sand BOOLEAN DEFAULT false,
  prime BOOLEAN DEFAULT false,
  paint_1 BOOLEAN DEFAULT false,
  paint_2 BOOLEAN DEFAULT false,
  hardware_done BOOLEAN DEFAULT false,
  slab_in BOOLEAN DEFAULT false,
  ws_done BOOLEAN DEFAULT false,
  trim_done BOOLEAN DEFAULT false,
  installed BOOLEAN DEFAULT false,

  -- Build checkboxes
  build_jamb BOOLEAN DEFAULT false,
  build_slab BOOLEAN DEFAULT false,

  -- Estimates
  total_hrs_est DECIMAL(8,2) DEFAULT 0,
  carp_hrs_est DECIMAL(8,2) DEFAULT 0,
  team_hrs_est DECIMAL(8,2) DEFAULT 0,
  trim_hrs DECIMAL(8,2) DEFAULT 0,
  install_hrs DECIMAL(8,2) DEFAULT 0,
  ws_hrs DECIMAL(8,2) DEFAULT 0,
  mobilize_hrs DECIMAL(8,2) DEFAULT 0,

  -- Progress
  progress_hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Screen & storm tracker
CREATE TABLE IF NOT EXISTS tracker_screen_storm (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_window_id UUID REFERENCES bid_sheet_windows(id),
  row_number INTEGER NOT NULL,

  description TEXT,
  floor TEXT,
  elevation TEXT,
  window_number TEXT,
  screen_door TEXT,
  screening TEXT,
  glazing TEXT,
  width DECIMAL(8,3),
  length DECIMAL(8,3),

  -- Build stages
  built BOOLEAN DEFAULT false,
  painted BOOLEAN DEFAULT false,
  screened_glazed BOOLEAN DEFAULT false,
  ready_to_ship BOOLEAN DEFAULT false,

  -- Estimates
  total_hrs_est DECIMAL(8,2) DEFAULT 0,
  carp_hrs_est DECIMAL(8,2) DEFAULT 0,
  general_hrs_est DECIMAL(8,2) DEFAULT 0,
  install_hrs DECIMAL(8,2) DEFAULT 0,
  mobilize_hrs DECIMAL(8,2) DEFAULT 0,

  -- Progress
  progress_hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  materials DECIMAL(10,2) DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Shutter tracker
CREATE TABLE IF NOT EXISTS tracker_shutters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_shutter_id UUID REFERENCES bid_sheet_shutters(id),
  row_number INTEGER NOT NULL,

  window TEXT,
  description TEXT,
  style TEXT,
  num_shutters INTEGER,
  num_panels INTEGER,
  curved BOOLEAN DEFAULT false,
  primed BOOLEAN DEFAULT false,
  painted BOOLEAN DEFAULT false,
  install BOOLEAN DEFAULT false,
  floor TEXT,

  -- Build stages
  mill BOOLEAN DEFAULT false,
  route BOOLEAN DEFAULT false,
  assemble BOOLEAN DEFAULT false,
  sand BOOLEAN DEFAULT false,
  prime_done BOOLEAN DEFAULT false,
  paint_done BOOLEAN DEFAULT false,
  install_done BOOLEAN DEFAULT false,

  -- Estimates
  total_hrs_est DECIMAL(8,2) DEFAULT 0,
  carp_hrs_est DECIMAL(8,2) DEFAULT 0,
  team_hrs_est DECIMAL(8,2) DEFAULT 0,
  install_hrs_est DECIMAL(8,2) DEFAULT 0,
  mobilize_hrs DECIMAL(8,2) DEFAULT 0,

  -- Progress
  progress_hrs DECIMAL(8,2) DEFAULT 0,
  pct_complete DECIMAL(5,2) DEFAULT 0,
  value DECIMAL(10,2) DEFAULT 0,
  value_completed DECIMAL(10,2) DEFAULT 0,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, row_number)
);

-- Project dashboard (computed from trackers)
CREATE TABLE IF NOT EXISTS project_dashboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE REFERENCES projects(id) ON DELETE CASCADE,

  -- Progress per category (JSON with pct_complete, budgeted_hrs, estimated_progress, hrs_remaining, actual_hrs, labor_efficiency)
  site_jamb_progress JSONB DEFAULT '{}',
  sash_progress JSONB DEFAULT '{}',
  sundries_progress JSONB DEFAULT '{}',
  doors_progress JSONB DEFAULT '{}',
  shutters_progress JSONB DEFAULT '{}',
  misc_progress JSONB DEFAULT '{}',
  screen_storm_progress JSONB DEFAULT '{}',

  -- Scheduling breakdown
  scheduling JSONB DEFAULT '{}',

  -- Totals
  total_budgeted_hrs DECIMAL(10,2) DEFAULT 0,
  budgeted_team_hrs DECIMAL(10,2) DEFAULT 0,
  actual_team_hrs DECIMAL(10,2) DEFAULT 0,
  actual_carpentry_hrs DECIMAL(10,2) DEFAULT 0,
  total_actual_hrs DECIMAL(10,2) DEFAULT 0,

  -- Financials
  materials_budget DECIMAL(12,2) DEFAULT 0,
  labor_budget DECIMAL(12,2) DEFAULT 0,
  diem_hotel_sales DECIMAL(12,2) DEFAULT 0,
  proposal_price DECIMAL(12,2) DEFAULT 0,
  gross_margin DECIMAL(5,2) DEFAULT 0,
  target_margin DECIMAL(5,2) DEFAULT 0.60,
  total_work_completed DECIMAL(12,2) DEFAULT 0,
  sales_commission DECIMAL(10,2) DEFAULT 0,
  adjustment_to_meet_margin DECIMAL(10,2) DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Time entries (Knowify categories)
CREATE TABLE IF NOT EXISTS time_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),

  category TEXT NOT NULL CHECK (category IN (
    'Admin', 'Mobilization & Travel', 'Site', 'Sash',
    'Sundries', 'Storms & Screens', 'Doors', 'Carpentry',
    'Shutters', 'Misc'
  )),

  hours DECIMAL(6,2) NOT NULL,
  date DATE NOT NULL,
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_time_entries_project ON time_entries(project_id, date);

-- ============================================
-- 7. NOTIFICATIONS & AUTOMATION
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),

  type TEXT NOT NULL CHECK (type IN (
    'proposal_followup_sla',
    'stalled_deal_warning',
    'pipeline_coverage_risk',
    'task_overdue',
    'bid_approved',
    'bid_changes_requested',
    'general'
  )),

  title TEXT NOT NULL,
  message TEXT,
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),

  related_to_type TEXT,
  related_to_id UUID,

  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- ============================================
-- 8. INTEGRATIONS CONFIGURATION
-- ============================================

CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (name IN (
    'gmail', 'ringcentral', 'google_forms', 'typeform', 'slack'
  )),
  is_enabled BOOLEAN DEFAULT false,
  config JSONB DEFAULT '{}', -- API keys, tokens, settings
  status TEXT DEFAULT 'not_configured' CHECK (status IN (
    'not_configured', 'configured', 'connected', 'error'
  )),
  last_sync_at TIMESTAMPTZ,
  error_message TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Office locations
CREATE TABLE IF NOT EXISTS office_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 9. TRIGGERS & FUNCTIONS
-- ============================================

-- Trigger to auto-update stage timestamps
CREATE OR REPLACE FUNCTION update_opportunity_stage_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stage_name IS DISTINCT FROM OLD.stage_name THEN
    NEW.last_stage_change_date = now();
    CASE NEW.stage_name
      WHEN 'Lead - Cold' THEN NEW.lead_cold_timestamp = now();
      WHEN 'Qualified Prospect' THEN NEW.qualified_prospect_timestamp = now();
      WHEN 'ROM' THEN NEW.rom_timestamp = now();
      WHEN 'Proposal Sent' THEN NEW.proposal_sent_timestamp = now();
      ELSE NULL;
    END CASE;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_opportunity_stage ON opportunities;
CREATE TRIGGER trg_opportunity_stage
BEFORE UPDATE ON opportunities
FOR EACH ROW EXECUTE FUNCTION update_opportunity_stage_timestamps();

-- Trigger to compute days_since_milestone_change
CREATE OR REPLACE FUNCTION update_days_since_milestone()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.last_stage_change_date IS NOT NULL THEN
    NEW.days_since_milestone_change = EXTRACT(DAY FROM now() - NEW.last_stage_change_date)::INTEGER;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_opportunity_days ON opportunities;
CREATE TRIGGER trg_opportunity_days
BEFORE INSERT OR UPDATE ON opportunities
FOR EACH ROW EXECUTE FUNCTION update_days_since_milestone();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all tables with updated_at column
DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_accounts_updated ON accounts;
CREATE TRIGGER trg_accounts_updated BEFORE UPDATE ON accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_contacts_updated ON contacts;
CREATE TRIGGER trg_contacts_updated BEFORE UPDATE ON contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_projects_updated ON projects;
CREATE TRIGGER trg_projects_updated BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_calendar_events_updated ON calendar_events;
CREATE TRIGGER trg_calendar_events_updated BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheets_updated ON bid_sheets;
CREATE TRIGGER trg_bid_sheets_updated BEFORE UPDATE ON bid_sheets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_financials_updated ON bid_sheet_financials;
CREATE TRIGGER trg_bid_sheet_financials_updated BEFORE UPDATE ON bid_sheet_financials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_windows_updated ON bid_sheet_windows;
CREATE TRIGGER trg_bid_sheet_windows_updated BEFORE UPDATE ON bid_sheet_windows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_doors_updated ON bid_sheet_doors;
CREATE TRIGGER trg_bid_sheet_doors_updated BEFORE UPDATE ON bid_sheet_doors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_shutters_updated ON bid_sheet_shutters;
CREATE TRIGGER trg_bid_sheet_shutters_updated BEFORE UPDATE ON bid_sheet_shutters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_misc_items_updated ON bid_sheet_misc_items;
CREATE TRIGGER trg_bid_sheet_misc_items_updated BEFORE UPDATE ON bid_sheet_misc_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_sales_summary_updated ON bid_sheet_sales_summary;
CREATE TRIGGER trg_bid_sheet_sales_summary_updated BEFORE UPDATE ON bid_sheet_sales_summary FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bid_sheet_travel_updated ON bid_sheet_travel;
CREATE TRIGGER trg_bid_sheet_travel_updated BEFORE UPDATE ON bid_sheet_travel FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_job_materials_updated ON job_materials;
CREATE TRIGGER trg_job_materials_updated BEFORE UPDATE ON job_materials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_site_updated ON tracker_site;
CREATE TRIGGER trg_tracker_site_updated BEFORE UPDATE ON tracker_site FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_sash_updated ON tracker_sash;
CREATE TRIGGER trg_tracker_sash_updated BEFORE UPDATE ON tracker_sash FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_sundries_updated ON tracker_sundries;
CREATE TRIGGER trg_tracker_sundries_updated BEFORE UPDATE ON tracker_sundries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_doors_updated ON tracker_doors;
CREATE TRIGGER trg_tracker_doors_updated BEFORE UPDATE ON tracker_doors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_screen_storm_updated ON tracker_screen_storm;
CREATE TRIGGER trg_tracker_screen_storm_updated BEFORE UPDATE ON tracker_screen_storm FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_tracker_shutters_updated ON tracker_shutters;
CREATE TRIGGER trg_tracker_shutters_updated BEFORE UPDATE ON tracker_shutters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_project_dashboard_updated ON project_dashboard;
CREATE TRIGGER trg_project_dashboard_updated BEFORE UPDATE ON project_dashboard FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_integrations_updated ON integrations;
CREATE TRIGGER trg_integrations_updated BEFORE UPDATE ON integrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 10. ROW-LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_financials ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_windows ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_doors ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_shutters ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_misc_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_sales_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sheet_travel ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_site ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_sash ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_sundries ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_doors ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_screen_storm ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracker_shutters ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_dashboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE office_locations ENABLE ROW LEVEL SECURITY;

-- Helper function to check user role
CREATE OR REPLACE FUNCTION auth_user_role()
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user has elevated access
CREATE OR REPLACE FUNCTION has_elevated_access()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role IN ('sales_manager', 'admin', 'owner_executive', 'finance')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- RLS Policies for users
CREATE POLICY users_select ON users FOR SELECT USING (true);
CREATE POLICY users_insert ON users FOR INSERT WITH CHECK (has_elevated_access() OR auth_user_role() = 'admin');
CREATE POLICY users_update ON users FOR UPDATE USING (id = auth.uid() OR has_elevated_access());
CREATE POLICY users_delete ON users FOR DELETE USING (auth_user_role() = 'admin' OR auth_user_role() = 'owner_executive');

-- RLS Policies for contacts
CREATE POLICY contacts_select ON contacts FOR SELECT USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY contacts_insert ON contacts FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY contacts_update ON contacts FOR UPDATE USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY contacts_delete ON contacts FOR DELETE USING (has_elevated_access());

-- RLS Policies for accounts
CREATE POLICY accounts_select ON accounts FOR SELECT USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY accounts_insert ON accounts FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY accounts_update ON accounts FOR UPDATE USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY accounts_delete ON accounts FOR DELETE USING (has_elevated_access());

-- RLS Policies for opportunities
CREATE POLICY opportunities_select ON opportunities FOR SELECT USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY opportunities_insert ON opportunities FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY opportunities_update ON opportunities FOR UPDATE USING (
  owner_id = auth.uid() OR has_elevated_access()
);
CREATE POLICY opportunities_delete ON opportunities FOR DELETE USING (has_elevated_access());

-- RLS Policies for activities
CREATE POLICY activities_select ON activities FOR SELECT USING (
  created_by = auth.uid() OR assigned_to = auth.uid() OR has_elevated_access()
);
CREATE POLICY activities_insert ON activities FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY activities_update ON activities FOR UPDATE USING (
  created_by = auth.uid() OR assigned_to = auth.uid() OR has_elevated_access()
);
CREATE POLICY activities_delete ON activities FOR DELETE USING (has_elevated_access());

-- RLS Policies for attachments
CREATE POLICY attachments_select ON attachments FOR SELECT USING (true);
CREATE POLICY attachments_insert ON attachments FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY attachments_delete ON attachments FOR DELETE USING (
  uploaded_by = auth.uid() OR has_elevated_access()
);

-- RLS Policies for projects (field crew can view and update)
CREATE POLICY projects_select ON projects FOR SELECT USING (true);
CREATE POLICY projects_insert ON projects FOR INSERT WITH CHECK (has_elevated_access());
CREATE POLICY projects_update ON projects FOR UPDATE USING (
  has_elevated_access() OR auth_user_role() = 'field_crew'
);
CREATE POLICY projects_delete ON projects FOR DELETE USING (has_elevated_access());

-- RLS Policies for calendar events
CREATE POLICY calendar_events_select ON calendar_events FOR SELECT USING (true);
CREATE POLICY calendar_events_insert ON calendar_events FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY calendar_events_update ON calendar_events FOR UPDATE USING (
  created_by = auth.uid() OR has_elevated_access()
);
CREATE POLICY calendar_events_delete ON calendar_events FOR DELETE USING (
  created_by = auth.uid() OR has_elevated_access()
);

-- RLS Policies for bid sheets
CREATE POLICY bid_sheets_select ON bid_sheets FOR SELECT USING (
  created_by = auth.uid() OR has_elevated_access()
);
CREATE POLICY bid_sheets_insert ON bid_sheets FOR INSERT WITH CHECK (
  auth_user_role() IN ('sales_rep', 'sales_manager', 'admin', 'owner_executive')
);
CREATE POLICY bid_sheets_update ON bid_sheets FOR UPDATE USING (
  created_by = auth.uid() OR has_elevated_access()
);
CREATE POLICY bid_sheets_delete ON bid_sheets FOR DELETE USING (has_elevated_access());

-- RLS Policies for bid sheet child tables (inherit from bid_sheet)
CREATE POLICY bid_sheet_financials_all ON bid_sheet_financials FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_windows_all ON bid_sheet_windows FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_doors_all ON bid_sheet_doors FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_shutters_all ON bid_sheet_shutters FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_misc_items_all ON bid_sheet_misc_items FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_sales_summary_all ON bid_sheet_sales_summary FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

CREATE POLICY bid_sheet_travel_all ON bid_sheet_travel FOR ALL USING (
  EXISTS (SELECT 1 FROM bid_sheets WHERE id = bid_sheet_id AND (created_by = auth.uid() OR has_elevated_access()))
);

-- RLS Policies for job materials (read all, edit only admin)
CREATE POLICY job_materials_select ON job_materials FOR SELECT USING (true);
CREATE POLICY job_materials_insert ON job_materials FOR INSERT WITH CHECK (
  auth_user_role() IN ('admin', 'owner_executive')
);
CREATE POLICY job_materials_update ON job_materials FOR UPDATE USING (
  auth_user_role() IN ('admin', 'owner_executive')
);
CREATE POLICY job_materials_delete ON job_materials FOR DELETE USING (
  auth_user_role() IN ('admin', 'owner_executive')
);

-- RLS Policies for trackers (field crew can update)
CREATE POLICY tracker_site_all ON tracker_site FOR ALL USING (true);
CREATE POLICY tracker_sash_all ON tracker_sash FOR ALL USING (true);
CREATE POLICY tracker_sundries_all ON tracker_sundries FOR ALL USING (true);
CREATE POLICY tracker_doors_all ON tracker_doors FOR ALL USING (true);
CREATE POLICY tracker_screen_storm_all ON tracker_screen_storm FOR ALL USING (true);
CREATE POLICY tracker_shutters_all ON tracker_shutters FOR ALL USING (true);
CREATE POLICY project_dashboard_all ON project_dashboard FOR ALL USING (true);
CREATE POLICY time_entries_all ON time_entries FOR ALL USING (true);

-- RLS Policies for notifications (own only)
CREATE POLICY notifications_select ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY notifications_update ON notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY notifications_insert ON notifications FOR INSERT WITH CHECK (true);

-- RLS Policies for integrations (admin only)
CREATE POLICY integrations_select ON integrations FOR SELECT USING (has_elevated_access());
CREATE POLICY integrations_all ON integrations FOR ALL USING (
  auth_user_role() IN ('admin', 'owner_executive')
);

-- RLS Policies for office locations (read all)
CREATE POLICY office_locations_select ON office_locations FOR SELECT USING (true);
CREATE POLICY office_locations_modify ON office_locations FOR ALL USING (
  auth_user_role() IN ('admin', 'owner_executive')
);

-- ============================================
-- 11. SEED DATA
-- ============================================

-- Office Locations
INSERT INTO office_locations (name, address) VALUES
('Orlando', '2113 S Division Ave, Orlando, FL'),
('Tampa', '5304 56th Commerce Park Blvd, Tampa, FL'),
('Savannah', '30 Windsor Road, Savannah, GA'),
('Birmingham', '2021 Park Pl, Birmingham, AL')
ON CONFLICT DO NOTHING;

-- Job Materials - LUMBER
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('LUMBER', 'Accoya', 'BF', 12.81, NULL),
('LUMBER', 'Red Grandis', 'BF', 3.64, NULL),
('LUMBER', 'Cypress', 'BF', 6.38, NULL),
('LUMBER', 'Sapele', 'BF', 5.68, NULL),
('LUMBER', 'Accoya 1×4 SELECT', 'LF', 4.65, NULL),
('LUMBER', 'Accoya 1×6 SELECT', 'LF', 7.05, NULL),
('LUMBER', 'Accoya 1×8 SELECT', 'LF', 9.30, NULL),
('LUMBER', 'Poplar 1×4 SELECT', 'LF', 2.10, NULL),
('LUMBER', 'Poplar 1×6 SELECT', 'LF', 2.73, NULL),
('LUMBER', 'Poplar 1×8 SELECT', 'LF', 4.73, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - MILLWORK
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('MILLWORK', 'Drip Cap', 'LF', 1.19, NULL),
('MILLWORK', 'Baseboard', 'LF', 1.97, NULL),
('MILLWORK', 'Door Stop', 'LF', 0.29, NULL),
('MILLWORK', 'Outside Corner', 'LF', 0.85, NULL),
('MILLWORK', 'Cove Molding', 'LF', 0.73, NULL),
('MILLWORK', 'Shoe Molding', 'LF', 0.35, NULL),
('MILLWORK', 'Bed Molding', 'LF', 0.69, NULL),
('MILLWORK', 'Window Sill', 'LF', 18.74, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - SIDING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SIDING', 'Cedar Bevel 4"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 8"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 10"', 'LF', 0, NULL),
('SIDING', 'Cedar Shingles', 'BUNDLE', 88.00, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - WEATHERSTRIPPING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('WEATHERSTRIPPING', 'Spring Bronze', 'LF', 2.00, NULL),
('WEATHERSTRIPPING', 'Dupont Flexwrap 9"', 'LF', 2.25, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - SHEET GOODS
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SHEET GOODS', 'OSB 7/16"', 'SHEET', 20.45, NULL),
('SHEET GOODS', 'Plywood 3/8"', 'SHEET', 29.05, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - SCREENING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SCREENING', 'Fiberglass', 'SF', 0.64, NULL),
('SCREENING', 'Charcoal Aluminum', 'SF', 0.65, NULL),
('SCREENING', 'Bronze', 'SF', 2.80, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - GLASS
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor, min_quantity, notes) VALUES
('GLASS', '1/8" Annealed', 'SF', 1.32, 'CR Laurence', NULL, NULL),
('GLASS', '1/8" Tempered', 'SF', 4.79, 'CR Laurence', 3, '3 SF min'),
('GLASS', '1/4" Laminated', 'SF', 9.56, 'CR Laurence', 2, '2 SF min'),
('GLASS', '5/16" Impact Laminated', 'SF', 19.17, 'CR Laurence', 3, '3 SF min'),
('GLASS', '1/8" Low-E', 'SF', 7.95, NULL, NULL, NULL),
('GLASS', '1/4" Low-E', 'SF', 7.70, NULL, 2, '2 SF min'),
('GLASS', 'Restover Wavy Glass', 'SF', 15.00, 'Schott', NULL, NULL),
('GLASS', '1/8" Polycarbonate', 'SF', 2.99, 'Curbell Plastics', NULL, NULL),
('GLASS', '1/4" Polycarbonate', 'SHEET', 148.00, 'Curbell Plastics', NULL, NULL)
ON CONFLICT DO NOTHING;

-- Job Materials - Southern Yellow Pine
INSERT INTO job_materials (category, subcategory, item_name, unit, unit_cost, vendor) VALUES
('LUMBER', 'Southern Yellow Pine', 'SYP 2×4×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×4×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×4×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×6×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×6×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×6×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×8×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×8×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×8×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×10×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×10×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×10×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×12×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×12×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Southern Yellow Pine', 'SYP 2×12×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '4×4×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '4×4×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '4×4×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×12', 'EACH', 0, 'HOOD')
ON CONFLICT DO NOTHING;

-- Default integrations entries
INSERT INTO integrations (name, is_enabled, status) VALUES
('gmail', false, 'not_configured'),
('ringcentral', false, 'not_configured'),
('google_forms', false, 'not_configured'),
('typeform', false, 'not_configured'),
('slack', false, 'not_configured')
ON CONFLICT DO NOTHING;

-- ============================================
-- 12. VALIDATION CONSTRAINTS
-- ============================================

-- Commercial opportunities MUST have milestone and confidence tier
-- (Relaxed constraint - enforced at app level for better UX)
-- ALTER TABLE opportunities ADD CONSTRAINT chk_commercial_required
--   CHECK (
--     opportunity_type != 'Commercial'
--     OR (commercial_milestone IS NOT NULL AND confidence_tier IS NOT NULL)
--   );

-- ============================================
-- SCHEMA COMPLETE
-- ============================================
