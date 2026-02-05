-- AH CRM Database Schema
-- Initial migration for Supabase PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE users (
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

-- ============================================================
-- ACCOUNTS TABLE
-- ============================================================
CREATE TABLE accounts (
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
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- ============================================================
-- CONTACTS TABLE
-- ============================================================
CREATE TABLE contacts (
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
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- ============================================================
-- OPPORTUNITIES TABLE
-- ============================================================
CREATE TABLE opportunities (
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
  rom_day_counter INTEGER,

  -- Activity
  next_activity_date DATE,
  last_activity_date DATE,
  last_meaningful_activity TIMESTAMPTZ,
  has_open_activity BOOLEAN DEFAULT false,
  has_overdue_task BOOLEAN DEFAULT false,
  days_since_milestone_change INTEGER,

  -- Metadata
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);

-- Commercial opportunities MUST have milestone and confidence tier
ALTER TABLE opportunities ADD CONSTRAINT chk_commercial_required
  CHECK (
    opportunity_type != 'Commercial'
    OR (commercial_milestone IS NOT NULL AND confidence_tier IS NOT NULL)
  );

-- ============================================================
-- ACTIVITIES TABLE
-- ============================================================
CREATE TABLE activities (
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
  is_meaningful BOOLEAN DEFAULT true,

  -- Metadata
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_activities_related ON activities(related_to_type, related_to_id);
CREATE INDEX idx_activities_due ON activities(due_date) WHERE status != 'Completed';

-- ============================================================
-- ATTACHMENTS TABLE
-- ============================================================
CREATE TABLE attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  related_to_type TEXT NOT NULL CHECK (related_to_type IN (
    'contact', 'account', 'opportunity', 'project', 'bid_sheet'
  )),
  related_to_id UUID NOT NULL,

  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  storage_path TEXT NOT NULL,
  description TEXT,

  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_attachments_related ON attachments(related_to_type, related_to_id);

-- ============================================================
-- CALENDAR EVENTS TABLE
-- ============================================================
CREATE TABLE calendar_events (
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
  project_id UUID,  -- Will add FK after projects table is created

  -- Attendees stored as JSONB array of user IDs
  attendees JSONB DEFAULT '[]',

  -- Recurrence
  recurrence_rule TEXT,

  -- Metadata
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_calendar_time ON calendar_events(start_time, end_time);

-- ============================================================
-- BID SHEETS TABLE (Master Record)
-- ============================================================
CREATE TABLE bid_sheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID UNIQUE REFERENCES opportunities(id) ON DELETE CASCADE,
  version TEXT DEFAULT '1.0',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'sent', 'approved', 'changes_requested')),

  -- Public sharing
  public_token UUID DEFAULT gen_random_uuid(),
  public_url TEXT,
  approved_at TIMESTAMPTZ,
  approved_by_name TEXT,
  change_request_notes TEXT,

  -- Metadata
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- BID SHEET FINANCIALS TABLE
-- ============================================================
CREATE TABLE bid_sheet_financials (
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
  thick_sash_addtl_hrs DECIMAL(6,2) DEFAULT 0.25,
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

-- ============================================================
-- BID SHEET WINDOWS TABLE
-- ============================================================
CREATE TABLE bid_sheet_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID REFERENCES bid_sheets(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,

  -- Identification
  count INTEGER DEFAULT 1,
  description TEXT,
  style TEXT,
  type TEXT,
  balances TEXT,
  treatment TEXT,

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

  -- Calculation Breakdowns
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

CREATE INDEX idx_bid_windows ON bid_sheet_windows(bid_sheet_id);

-- ============================================================
-- BID SHEET DOORS TABLE
-- ============================================================
CREATE TABLE bid_sheet_doors (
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

-- ============================================================
-- BID SHEET SHUTTERS TABLE
-- ============================================================
CREATE TABLE bid_sheet_shutters (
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

-- ============================================================
-- BID SHEET MISC ITEMS TABLE
-- ============================================================
CREATE TABLE bid_sheet_misc_items (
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

-- ============================================================
-- BID SHEET SALES SUMMARY TABLE
-- ============================================================
CREATE TABLE bid_sheet_sales_summary (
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

-- ============================================================
-- BID SHEET TRAVEL TABLE
-- ============================================================
CREATE TABLE bid_sheet_travel (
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

-- ============================================================
-- JOB MATERIALS TABLE (System-wide lookup)
-- ============================================================
CREATE TABLE job_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  subcategory TEXT,
  item_name TEXT NOT NULL,
  unit TEXT NOT NULL,
  unit_cost DECIMAL(10,2) NOT NULL,
  vendor TEXT,
  notes TEXT,
  min_quantity DECIMAL(8,2),
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- PROJECTS TABLE
-- ============================================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID UNIQUE REFERENCES opportunities(id),
  bid_sheet_id UUID REFERENCES bid_sheets(id),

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
  project_manager_id UUID REFERENCES users(id) ON DELETE SET NULL,

  -- Metadata
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add FK to calendar_events now that projects table exists
ALTER TABLE calendar_events
  ADD CONSTRAINT fk_calendar_project
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;

-- ============================================================
-- TRACKER TABLES
-- ============================================================

-- SITE TRACKER
CREATE TABLE tracker_site (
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

  -- Build stages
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

-- SASH TRACKER
CREATE TABLE tracker_sash (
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

-- SUNDRIES TRACKER
CREATE TABLE tracker_sundries (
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

-- DOOR TRACKER
CREATE TABLE tracker_doors (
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

-- SCREEN & STORM TRACKER
CREATE TABLE tracker_screen_storm (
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

-- SHUTTER TRACKER
CREATE TABLE tracker_shutters (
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

-- ============================================================
-- PROJECT DASHBOARD TABLE
-- ============================================================
CREATE TABLE project_dashboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE REFERENCES projects(id) ON DELETE CASCADE,

  -- Progress per category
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

-- ============================================================
-- TIME ENTRIES TABLE
-- ============================================================
CREATE TABLE time_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,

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

CREATE INDEX idx_time_entries_project ON time_entries(project_id, date);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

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

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- ============================================================
-- INTEGRATIONS TABLE
-- ============================================================
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (name IN (
    'gmail', 'ringcentral', 'google_forms', 'typeform', 'slack'
  )),
  is_enabled BOOLEAN DEFAULT false,
  config JSONB DEFAULT '{}',
  status TEXT DEFAULT 'not_configured' CHECK (status IN (
    'not_configured', 'configured', 'connected', 'error'
  )),
  last_sync_at TIMESTAMPTZ,
  error_message TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Trigger to auto-update opportunity stage timestamps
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

CREATE TRIGGER trg_opportunity_stage
BEFORE UPDATE ON opportunities
FOR EACH ROW EXECUTE FUNCTION update_opportunity_stage_timestamps();

-- Trigger to update updated_at on any table
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER set_updated_at_users BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_accounts BEFORE UPDATE ON accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_contacts BEFORE UPDATE ON contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheets BEFORE UPDATE ON bid_sheets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_financials BEFORE UPDATE ON bid_sheet_financials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_windows BEFORE UPDATE ON bid_sheet_windows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_doors BEFORE UPDATE ON bid_sheet_doors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_shutters BEFORE UPDATE ON bid_sheet_shutters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_misc_items BEFORE UPDATE ON bid_sheet_misc_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_sales_summary BEFORE UPDATE ON bid_sheet_sales_summary FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_bid_sheet_travel BEFORE UPDATE ON bid_sheet_travel FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_job_materials BEFORE UPDATE ON job_materials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_projects BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_site BEFORE UPDATE ON tracker_site FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_sash BEFORE UPDATE ON tracker_sash FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_sundries BEFORE UPDATE ON tracker_sundries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_doors BEFORE UPDATE ON tracker_doors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_screen_storm BEFORE UPDATE ON tracker_screen_storm FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_tracker_shutters BEFORE UPDATE ON tracker_shutters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_project_dashboard BEFORE UPDATE ON project_dashboard FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_calendar_events BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_updated_at_integrations BEFORE UPDATE ON integrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_contacts_account ON contacts(account_id);
CREATE INDEX idx_contacts_owner ON contacts(owner_id);
CREATE INDEX idx_accounts_owner ON accounts(owner_id);
CREATE INDEX idx_opportunities_account ON opportunities(account_id);
CREATE INDEX idx_opportunities_contact ON opportunities(primary_contact_id);
CREATE INDEX idx_opportunities_owner ON opportunities(owner_id);
CREATE INDEX idx_opportunities_stage ON opportunities(stage_name);
CREATE INDEX idx_opportunities_type ON opportunities(opportunity_type);
CREATE INDEX idx_bid_sheets_opportunity ON bid_sheets(opportunity_id);
CREATE INDEX idx_projects_opportunity ON projects(opportunity_id);
CREATE INDEX idx_tracker_site_project ON tracker_site(project_id);
CREATE INDEX idx_tracker_sash_project ON tracker_sash(project_id);
CREATE INDEX idx_tracker_sundries_project ON tracker_sundries(project_id);
CREATE INDEX idx_tracker_doors_project ON tracker_doors(project_id);
CREATE INDEX idx_tracker_screen_storm_project ON tracker_screen_storm(project_id);
CREATE INDEX idx_tracker_shutters_project ON tracker_shutters(project_id);
