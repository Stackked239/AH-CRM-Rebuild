# MASTER PROMPT: Historical Restoration Company CRM
## Claude Code Build Specification v1.0

---

## PROJECT OVERVIEW

Build a custom CRM application for a historical window and door restoration company. This system replaces their current Salesforce + Google Sheets workflow with a unified platform that handles lead management, opportunity tracking, native bid sheet creation, customer-facing proposals, project management with live trackers, and comprehensive reporting.

The CRM must handle two distinct business lines — **Residential** and **Commercial** — each with different pipeline stages, fields, and automation rules. The bid sheet is the core revenue tool: a complex, multi-sheet estimating system with 4 pricing tiers (Prestige, Heritage, Standard, Steel), board-foot lumber calculations, labor hour estimates, material cost rollups, and margin analysis targeting 60% gross margin.

**Key Principle:** There should be NO external Google Sheets. All bid sheet functionality must be native to the CRM.

---

## TECH STACK

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14+ (App Router), React 18+, TypeScript |
| **UI Library** | shadcn/ui + Tailwind CSS |
| **State Management** | React Query (TanStack Query) for server state, Zustand for client state |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (bypass during development with a dev-mode flag) |
| **File Storage** | Supabase Storage (for attachments on all objects) |
| **Real-time** | Supabase Realtime (for live tracker collaboration) |
| **Calendar** | Custom calendar component backed by Supabase |
| **Hosting** | Vercel |
| **Mobile** | Fully responsive web app (mobile-first for tracker views) |

---

## DATABASE SCHEMA (SUPABASE / POSTGRESQL)

### Core Objects

#### `users`
```sql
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
```

#### `contacts`
```sql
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
  owner_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);
```

#### `accounts`
```sql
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
  owner_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_viewed_at TIMESTAMPTZ
);
```

#### `opportunities`
```sql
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

-- Trigger to auto-update stage timestamps
CREATE OR REPLACE FUNCTION update_opportunity_stage_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stage_name != OLD.stage_name THEN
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

-- Trigger to compute days_since_milestone_change
CREATE OR REPLACE FUNCTION update_days_since_milestone()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.last_stage_change_date IS NOT NULL THEN
    NEW.days_since_milestone_change = EXTRACT(DAY FROM now() - NEW.last_stage_change_date);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Validation Rules (enforced at DB + app level)

```sql
-- Commercial opportunities MUST have milestone and confidence tier
ALTER TABLE opportunities ADD CONSTRAINT chk_commercial_required
  CHECK (
    opportunity_type != 'Commercial' 
    OR (commercial_milestone IS NOT NULL AND confidence_tier IS NOT NULL)
  );

-- Tier 1 gate: Only allow Tier 1 if milestone >= 'Bid submitted'
-- (enforced in application layer for flexibility)
```

### Activities & Tasks

```sql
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
  is_meaningful BOOLEAN DEFAULT true, -- for "last meaningful activity" calculation
  
  -- Metadata
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_activities_related ON activities(related_to_type, related_to_id);
CREATE INDEX idx_activities_due ON activities(due_date) WHERE status != 'Completed';
```

### File Attachments (on all objects)

```sql
CREATE TABLE attachments (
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

CREATE INDEX idx_attachments_related ON attachments(related_to_type, related_to_id);
```

### Calendar Events

```sql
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

CREATE INDEX idx_calendar_time ON calendar_events(start_time, end_time);
```

---

### BID SHEET DATA MODEL

The bid sheet is the most complex part of the system. Each opportunity can have one bid sheet, which contains data across multiple "sheets" (stored as related tables).

#### `bid_sheets` (master record)
```sql
CREATE TABLE bid_sheets (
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
```

#### `bid_sheet_financials` (the Financials sheet - rates & constants)
```sql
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
```

#### `bid_sheet_windows` (Window Bid Sheet - up to 500 rows)
```sql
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

CREATE INDEX idx_bid_windows ON bid_sheet_windows(bid_sheet_id);
```

#### `bid_sheet_doors` (Door Bid Sheet)
```sql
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
```

#### `bid_sheet_shutters` (Shutter Bid Sheet)
```sql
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
```

#### `bid_sheet_misc_items` (Misc Bid Sheet)
```sql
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
```

#### `bid_sheet_sales_summary` (Sales Summary - computed view)
```sql
CREATE TABLE bid_sheet_sales_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_sheet_id UUID UNIQUE REFERENCES bid_sheets(id) ON DELETE CASCADE,
  
  -- Per-tier totals (JSON objects with line items)
  prestige_totals JSONB DEFAULT '{}',
  heritage_totals JSONB DEFAULT '{}',
  standard_totals JSONB DEFAULT '{}',
  steel_totals JSONB DEFAULT '{}',
  
  -- Sales Summary line items:
  -- restoration, lead_safety, paint_removal_pct, rust_rot_treatment,
  -- repairs, glass_bedding, mechanicals, painting, primer,
  -- trim_casing, weatherstripping, hardware, austin_care_plus_1yr,
  -- screens_storms, shutters, doors, misc_items, total, bond
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### `bid_sheet_travel` (Travel sheet)
```sql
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
```

#### `bid_sheet_job_materials` (Job Materials lookup table - system-wide defaults)
```sql
CREATE TABLE job_materials (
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

-- Seed with all materials from the template
-- (see SEED DATA section below)
```

### PROJECT MANAGEMENT MODEL (Post-Sale)

When an opportunity is "Closed Won", it becomes a Project with live tracking.

#### `projects`
```sql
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
  project_manager_id UUID REFERENCES users(id),
  
  -- Metadata
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### Tracker Tables (Site, Sash, Sundries, Door, Screen/Storm, Shutter)

Each tracker mirrors the bid sheet rows but adds progress-tracking columns.

```sql
-- SITE TRACKER (window jamb/site work)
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
```

#### `project_dashboard` (computed from trackers)
```sql
CREATE TABLE project_dashboard (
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
```

#### Knowify Time Tracking Categories
```sql
CREATE TABLE time_entries (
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

CREATE INDEX idx_time_entries_project ON time_entries(project_id, date);
```

### Notifications & Automation

```sql
CREATE TABLE notifications (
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

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
```

### Integrations Configuration

```sql
CREATE TABLE integrations (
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
```

---

## ROW-LEVEL SECURITY (RLS) POLICIES

```sql
-- Enable RLS on all tables
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
-- ... (all tables)

-- Example: Sales reps see their own records, managers see all
CREATE POLICY contacts_select ON contacts FOR SELECT USING (
  owner_id = auth.uid() 
  OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('sales_manager', 'admin', 'owner_executive', 'finance'))
);

-- Finance role: read-only on most objects, full access to financials
-- Field crew: read-only on projects + trackers, can update tracker progress
-- Owner/Executive: full access to everything

-- Dev mode bypass: During development, use a service role key to bypass RLS
```

---

## APPLICATION ARCHITECTURE & UI SPECIFICATION

### Layout Structure

```
┌──────────────────────────────────────────────────────────┐
│  Top Nav: Logo | Search (global) | Notifications 🔔 | Profile │
├────────┬─────────────────────────────────────────────────┤
│ Side   │  Main Content Area                              │
│ Nav    │                                                 │
│        │  (varies by module)                             │
│ • Dash │                                                 │
│ • Cont │                                                 │
│ • Acct │                                                 │
│ • Opps │                                                 │
│ • Proj │                                                 │
│ • Cal  │                                                 │
│ • Repo │                                                 │
│ • Sett │                                                 │
│        │                                                 │
└────────┴─────────────────────────────────────────────────┘
```

### Navigation Sidebar
- **Dashboard** — Executive overview / home
- **Contacts** — Contact list & detail views
- **Accounts** — Company/property accounts
- **Opportunities** — Sales pipeline (Kanban + List + Table views)
- **Bid Sheets** — Direct access to all bid sheets
- **Projects** — Post-sale project management with trackers
- **Calendar** — Shared calendar for scheduling
- **Reports** — Comprehensive analytics suite
- **Settings** — User management, integrations, system config

### Mobile Responsive Design
- Sidebar collapses to bottom tab nav on mobile
- Bid sheet tabs → horizontal scrollable tabs on mobile
- Tracker tables → card-based layout on mobile (each row = expandable card)
- All data tables support horizontal scroll with sticky first column
- Touch-friendly checkbox toggles for tracker build stages

---

## MODULE SPECIFICATIONS

### 1. DASHBOARD MODULE

#### Executive Sales Health Dashboard
- **Pipeline Value by Stage** — Stacked bar chart (Lead Cold → Closed Won)
- **Revenue This Month/Quarter/Year** — KPI cards with trend arrows
- **Win Rate** — Gauge chart with period selector
- **Weighted Pipeline** — Total weighted value for residential + tier-weighted for commercial
- **Average Deal Size** — By opportunity type (Residential vs Commercial)
- **Sales Velocity** — Average days from Lead to Close
- **Upcoming Activities** — Next 7 days of tasks/events for current user
- **Recent Activity Feed** — Latest 20 activities across all reps
- **Overdue Tasks Alert** — Red badge with count

#### Commercial Pipeline Positioning Dashboard
- **Pipeline by Milestone** — Funnel visualization of commercial milestones
- **Tier-Weighted Pipeline** — Tier 1 (75%) / Tier 2 (50%) / Tier 3 (20%) breakdown
- **Deals by External Dependency** — Grouped bar chart
- **Stalled Deals** — Table of deals with days_since_milestone_change > 60 (amber) / > 90 (red)
- **Confidence Distribution** — Pie chart of Tier 1/2/3 split
- **Pipeline Coverage Ratio** — Tier 1 pipeline vs quota (target: 1.25×), Total weighted vs quota (target: 2.5×)

#### Residential Execution Dashboard
- **Pipeline by Stage** — Kanban-style summary
- **ROM Day Counter** — Aging report for ROM stage deals
- **Proposal Follow-Up SLA** — Deals in "Proposal Sent" with days since last activity
- **Lead Temperature Distribution** — Hot/Warm/Cold breakdown
- **Conversion Rates** — Stage-to-stage conversion funnel

#### Rep Health Index Dashboard (for Sales Managers)
- **Per-Rep Metrics Table:**
  - Open opportunities count & value
  - Activities this week/month
  - Win rate (trailing 90 days)
  - Average deal cycle time
  - Pipeline coverage vs quota
  - Overdue tasks count
  - Days since last meaningful activity (per deal)
- **Quota attainment** — Bar chart per rep

### 2. CONTACTS MODULE

#### List View
- Sortable, filterable data table
- Columns: Name, Account, Email, Phone, Lead Source, Last Activity, Owner
- Quick filters: My Contacts, All Contacts, Recently Viewed
- Bulk actions: Assign owner, Export CSV
- Search: Full-text search across name, email, phone

#### Detail View
- **Header:** Avatar (initials), Full Name, Title, Account link
- **Info Cards:**
  - Contact Information (phones, email, preferred method)
  - Address (from linked account)
  - Lead Source & Department
- **Related Lists (tabs):**
  - Activities (calls, emails, meetings, notes) — timeline view
  - Opportunities — linked opps
  - Files — attachments uploaded to this contact
- **Actions:** Edit, Log Call, Send Email, Create Task, Create Opportunity

### 3. ACCOUNTS MODULE

#### List View
- Same pattern as Contacts
- Columns: Name, Type, Phone, City/State, # Opportunities, Last Activity

#### Detail View
- **Header:** Account Name, Type badge
- **Info Cards:** Details, Address, Description
- **Related Lists:**
  - Contacts — people at this account
  - Opportunities — all linked opps
  - Activities — timeline
  - Files — attachments

### 4. OPPORTUNITIES MODULE

#### Pipeline Views (toggle between):

**Kanban View** (default)
- Columns = stages: Lead-Cold | Qualified Prospect | ROM | Proposal Sent | Closed Won | Closed Lost
- Cards show: Name, Amount, Close Date, Contact, Temperature badge
- Drag-and-drop to change stage
- Color-coded by temperature (Hot=red, Warm=amber, Cold=blue)
- Commercial deals show milestone badge + tier indicator
- Filter by: Owner, Type (Residential/Commercial), Date Range, Temperature

**List View**
- Standard sortable table
- Row click → detail view

**Table View**
- Spreadsheet-like editable view (inline edit for common fields)

#### Detail View
- **Header:** Opp Name, Stage badge (colored), Amount, Close Date
- **Progress Bar:** Visual stage progression
- **Info Cards:**
  - Opportunity Details (type, source, temperature, budget range)
  - Property Address
  - Contact & Account links
  - Commercial fields (milestone, tier, dependency) — ONLY shown when type = Commercial
  - Key Dates (all timestamps)
  - Weighted Values
- **Related Lists (tabs):**
  - Bid Sheet — link to open/create bid sheet (big prominent button)
  - Activities — full timeline
  - Tasks — open/completed tasks
  - Files — attachments
  - Calendar Events — linked schedule items
- **Right Sidebar (always visible on desktop):**
  - Quick actions: Log Call, Send Email, New Task, New Event
  - Next Steps field (editable inline)
  - Key metrics: ROM Day Counter, Days in Stage

#### Commercial-Specific Behavior
When `opportunity_type = 'Commercial'`:
- Show Commercial Milestone picklist (required)
- Show Confidence Tier picklist (required)
- Show External Dependency picklist
- Show Tier-Weighted Value (computed)
- Pipeline views show tier badge on cards
- Validation: Cannot save without milestone + tier filled

### 5. BID SHEET MODULE

This is the heart of the CRM. The bid sheet replaces the Excel template entirely.

#### Bid Sheet Creation
- From Opportunity detail view → "Create Bid Sheet" button
- Auto-populates project info from Opportunity (name, address, contact)
- Creates bid_sheet record + financials with system defaults

#### Bid Sheet Layout (Tab-Based Interface)
Tabs mirror the Excel sheets:

**Tab 1: Windows** (primary data entry)
- Spreadsheet-like grid (virtualized for 500+ rows)
- Columns exactly match the Window Bid Sheet template
- Auto-calculate pricing as values are entered (real-time)
- Color-coded pricing tiers in columns
- Add/Remove/Duplicate row actions
- Bulk operations: copy row, paste row, insert above/below
- Row numbering (auto-increment)
- Sticky header row + frozen first 3 columns on scroll

**Tab 2: Doors**
- Same spreadsheet interface, Door Bid Sheet columns

**Tab 3: Shutters**
- Same spreadsheet interface, Shutter Bid Sheet columns

**Tab 4: Misc Items**
- Misc bid items + lumber pricing reference
- Special rows for Bond, Contingency, COA, Permit, Engineering, Custom Knife, Templating

**Tab 5: Sales Summary**
- Auto-computed from all bid sheet tabs
- Shows 4-tier pricing comparison (Prestige, Heritage, Standard, Steel)
- Line items: Restoration, Lead Safety, Paint Removal %, Rust/Rot Treatment, Repairs, Glass Bedding, Mechanicals, Painting, Primer, Trim & Casing, Weatherstripping, Hardware, Austin Care+, Screens & Storms, Shutters, Doors, Misc Items, Total, Bond
- This is what feeds the customer-facing proposal

**Tab 6: Travel**
- Travel cost calculator with origin selection
- Per diem, lodging, mileage inputs
- Auto-totals

**Tab 7: Financials**
- System defaults for all rates/constants
- Editable per-bid-sheet (override defaults for specific jobs)
- Organized by category matching the template

**Tab 8: Job Materials**
- Material pricing reference table
- Pulls from system-wide `job_materials` table
- Can override prices per bid sheet

**Tab 9: Project Dashboard** (preview)
- Pre-view of what the project dashboard will look like
- Shows budgeted hours, margins, etc. based on bid data
- Informational only at bid stage

#### Bid Sheet Calculation Engine

The calculation engine must replicate all formulas from the Excel template. Key calculations:

**Window Pricing (per row, per tier):**
```
LF = 2 × (width + length) / 12
SF = (width × length) / 144
UI+ = total_lites × sash_thickness (adjusted)
Glass SF = sum of lite areas

Heritage Site Hrs = LF × heritage_hrs_per_lf
Prestige Site Hrs = LF × prestige_hrs_per_lf
Standard Site Hrs = LF × standard_hrs_per_lf

Sash Hrs = UI+ × heritage_hrs_per_ui_plus + admin_hrs_per_sash × num_sash
Sundries Hrs = sundries_hrs_per_jamb

WS Cost = weatherstrip ? LF × weatherstrip_mat_per_lf + (LF / weatherstrip_lf_per_hr) × hourly_rate × overhead_markup : 0

Trim Cost = (int_trim_lf × trim_hrs_per_lf_restore + ext_trim_lf × trim_hrs_per_lf_install) × hourly_rate × overhead_markup

Install Cost = install_jamb ? install_hrs_per_jamb × hourly_rate × overhead_markup : 0
Remove Cost = remove_jamb ? remove_hrs_per_jamb × hourly_rate × overhead_markup : 0

Sill Cost = sill_replace ? (calculated from materials + labor) : 0

Hardware Cost = hardware_cost

Storm Cost = storm calculations per type
Screen Cost = screen calculations per type

Care+ Cost = austin_care_plus ? SF × care_plus_per_sf × care_plus_markup : 0

Subtotal = Site + Sash + Sundries + WS + Trim + Install + Remove + Sill + Hardware + Glass + Storm + Screen + Care+

Mobil/Admin = Subtotal × (mobilization_pct + admin_pct)

TOTAL = (Subtotal + Mobil/Admin) / (1 - gross_margin)
```

**Board Foot Calculations:**
```
Sash BF = (calculated from sash dimensions using accoya_bf_sash_divisor)
Jamb BF = (calculated from jamb dimensions)
Screen BF = screen_bf_accoya × screen count
Storm BF = storm_bf_accoya × storm count
```

**Door Pricing (per row):**
```
SF = (width × length) / 144
LF = 2 × (width + length) / 12

Heritage Slab = SF × heritage_slab_hrs_per_sf × hourly_rate × overhead_markup
Heritage Jamb = LF × heritage_jamb_hrs_per_lf × hourly_rate × overhead_markup
Heritage Glass = num_lites × heritage_hrs_per_lite_door × hourly_rate × overhead_markup
Heritage Panels = num_panels × heritage_hrs_per_panel × hourly_rate × overhead_markup

(Same pattern for Standard tier)

Total = Slab + Jamb + Glass + Panels + Install + Trim + Hardware + WS + Mobil/Admin
Adjusted for margin: Total / (1 - gross_margin)
```

**Shutter Pricing (per row):**
```
SF = (width × length) / 144

Build Hrs = SF × (rate based on style: louvered/bb/raised_panel/shaker)
Panel Hrs = num_panels_per_shutter × num_shutters × build_hrs_per_panel_shutter
Prime Hrs = primed ? prime_hrs_per_shutter × num_shutters : 0
Paint Hrs = painted ? paint_hrs_per_shutter × num_shutters : 0
Install Hrs = install ? install_hrs_per_shutter × num_shutters : 0

Labor = (Build + Panel + Prime + Paint + Install) × hourly_rate × overhead_markup
Materials = materials_per_shutter × num_shutters
Hardware = hardware_cost

Subtotal = Labor + Materials + Hardware
Mobil/Admin = Subtotal × (mobilization_pct + admin_pct)
Total = (Subtotal + Mobil/Admin) / (1 - gross_margin)
```

**Sales Summary Rollup:**
```
For each tier (Prestige, Heritage, Standard, Steel):
  Restoration = sum of all window site/jamb costs for that tier
  Lead Safety = (calculated based on treatment type)
  Paint Removal % = (percentage of stripping work)
  Rust/Rot Treatment = (from treatment flags)
  Repairs = (carpentry repair hours)
  Glass Bedding = (glass costs)
  Mechanicals = (hardware + mechanical costs)
  Painting = (paint labor)
  Primer = (primer labor)
  Trim & Casing = sum of trim costs
  Weatherstripping = sum of WS costs
  Hardware = sum of hardware costs
  Austin Care+ = sum of care+ costs
  Screens & Storms = sum of screen + storm costs
  Shutters = sum from shutter sheet
  Doors = sum from door sheet
  Misc Items = sum from misc sheet
  TOTAL = sum of all line items
  Bond = if bond flag is true on misc sheet
```

### 6. CUSTOMER-FACING PROPOSAL (Public URL)

When bid sheet status = 'sent', generate a customer-facing presentation:

**Route:** `/proposal/[public_token]` (no auth required)

**Design:** Clean, branded single-page presentation
- Company logo + branding at top
- Project name, address, date
- Sales Summary table (chosen tier only — rep selects which tier to present)
- Line-item breakdown with descriptions (no internal rates/margins shown)
- Total price prominently displayed
- **"Approve" button** — confirms approval, records timestamp + client name
- **"Request Changes" button** — opens text area for change notes, sends notification to rep
- Optional: Terms & conditions section
- Optional: Photo gallery from attached files
- Footer: Company contact info

**Customer Actions:**
- Approve → sets bid_sheet.status = 'approved', records approved_at + approved_by_name, notifies rep
- Request Changes → sets status = 'changes_requested', stores notes, notifies rep

### 7. PROJECT MANAGEMENT MODULE

When opportunity = 'Closed Won', a project is created with:
- Auto-populated from bid sheet data
- All tracker tables initialized from bid sheet rows
- Project dashboard created with budgeted values

#### Project List View
- Status-filtered list (Not Started, In Progress, On Hold, Completed)
- Cards showing: Name, Status, Progress %, Budget vs Actual, Target End Date

#### Project Detail View
- **Header:** Project name, Status badge, Progress bar
- **Tabs:**
  - **Dashboard** — mirrors Project Dashboard sheet
    - Category progress cards (Site/Jamb, Sash, Sundries, Doors, Shutters, Misc, Screen/Storm)
    - Each shows: % Complete gauge, Budgeted vs Actual hrs, Labor Efficiency %
    - Financial summary: Proposal Price, Materials Budget, Labor Budget, Gross Margin, Target Margin
    - Bar chart: Budgeted vs Actual hours by category
  - **Site Tracker** — editable grid with checkbox build stages
  - **Sash Tracker** — editable grid with checkbox build stages
  - **Sundries Tracker** — editable grid with readiness + progress
  - **Door Tracker** — editable grid with build stages
  - **Screen/Storm Tracker** — editable grid with build stages
  - **Shutter Tracker** — editable grid with build stages
  - **Time Entries** — log hours by category (Knowify categories)
  - **Files** — project attachments
  - **Calendar** — project-specific events
  - **Activity Feed** — notes, updates, changes

#### Tracker UI (shared pattern for all trackers)
- Spreadsheet-like grid with:
  - Frozen columns: row number, description, type
  - Checkbox columns for build stages (toggle with click)
  - Numeric inputs for hours
  - Auto-calculated: progress_hrs, pct_complete, value, value_completed
  - Color-coded rows: green (100% complete), yellow (in progress), white (not started), red (behind schedule)
- **Real-time collaboration:** Multiple users can edit simultaneously (Supabase Realtime)
- **Mobile view:** Each row becomes an expandable card with all fields
- **Bulk update:** Select multiple rows, update stage for all

### 8. CALENDAR MODULE

- Month / Week / Day / Agenda views
- Event types color-coded: Site Visit (green), Installation (blue), Meeting (yellow), Follow-up (orange)
- Drag-and-drop to reschedule
- Click to create event (linked to opp/project/contact)
- Filter by: user, event type, opportunity, project
- Resource view: show all crew members' schedules side by side

### 9. REPORTS MODULE

Comprehensive analytics suite with:

#### Pre-built Reports:
1. **Sales Pipeline Report** — Current pipeline value by stage, owner, type
2. **Win/Loss Analysis** — Closed deals by source, type, rep with win rate
3. **Revenue Report** — Closed Won revenue by period (month/quarter/year)
4. **Activity Report** — Calls, emails, meetings by rep per period
5. **Lead Source Analysis** — Conversion rates and revenue by lead source
6. **Sales Cycle Report** — Average days in each stage, total cycle time
7. **Proposal Aging** — Deals in Proposal Sent stage with days waiting
8. **Commercial Pipeline Report** — By milestone, tier, weighted value
9. **Project Profitability** — Actual vs budgeted hours and costs
10. **Materials Usage** — Board feet, glass SF, trim LF used vs estimated
11. **Crew Utilization** — Hours logged by category and crew member
12. **Margin Analysis** — Actual margin vs 60% target per project
13. **Forecast Report** — Expected revenue based on stage probabilities and close dates

#### Custom Report Builder:
- Select object (Contact, Account, Opportunity, Project)
- Choose fields/columns
- Add filters (AND/OR logic)
- Group by any field
- Aggregate functions: Sum, Count, Average, Min, Max
- Chart type selector: Bar, Line, Pie, Funnel, Gauge, Table
- Save & share reports
- Schedule email delivery (daily/weekly/monthly)
- Export: CSV, PDF

### 10. SETTINGS MODULE

#### User Management
- CRUD users with roles
- Role permissions matrix:
  | Permission | Sales Rep | Sales Manager | Admin | Finance | Owner/Exec | Field Crew |
  |-----------|-----------|---------------|-------|---------|------------|------------|
  | View own records | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
  | View all records | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ |
  | Create/edit records | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
  | Delete records | ❌ | ✅ | ✅ | ❌ | ✅ | ❌ |
  | Create bid sheets | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
  | View financials/margins | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
  | Edit system settings | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
  | Manage users | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
  | Update trackers | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
  | View reports | ✅ own | ✅ all | ✅ all | ✅ financial | ✅ all | ❌ |
  | Send proposals | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |

#### Integrations Tab
Build the connector UI for each integration (but don't activate — configuration only):

**Gmail Integration**
- OAuth2 connection flow
- Config: connected email, sync settings
- Feature preview: Send/receive emails from CRM, auto-log to timeline

**RingCentral Integration**
- API key + secret configuration
- Config: phone number mapping to users
- Feature preview: Click-to-call, call logging, SMS from CRM

**Google Forms Integration**
- Webhook URL configuration
- Form field → CRM field mapping UI
- Feature preview: Auto-create leads from form submissions

**Typeform Integration**
- Webhook URL configuration
- Response field → CRM field mapping UI
- Feature preview: Auto-create leads from Typeform submissions

**Slack Integration** (deferred)
- OAuth2 connection flow (build UI, don't activate)
- Config: workspace, channel naming convention

#### System Settings
- Default financial rates (global defaults for new bid sheets)
- Job Materials catalog management (CRUD materials, prices, vendors)
- Pipeline stage configuration
- Lead source options
- Notification preferences

---

## AUTOMATION RULES (Backend Scheduled Jobs)

### Flow A: Proposal Follow-Up SLA
```
Trigger: Opportunity stage = 'Proposal Sent'
If no meaningful activity in 7 days:
  → Create notification for rep (type: 'proposal_followup_sla', severity: 'warning')
  → Create task: "Follow up on proposal - [Opp Name]" due today
If no meaningful activity in 10 days:
  → Create notification for sales manager (type: 'proposal_followup_sla', severity: 'critical')
```

### Flow B: Stalled Deal Warning
```
Trigger: days_since_milestone_change >= 75
  → Create notification for rep (severity: 'warning')
If days_since_milestone_change >= 90:
  → Create notification for manager (severity: 'critical')
  → Flag opportunity with red indicator in pipeline view
```

### Flow C: Pipeline Coverage Risk (Weekly - Monday 8am)
```
For each sales rep:
  Calculate Tier 1 pipeline total
  Calculate total weighted pipeline
  If Tier 1 < 1.25 × quota:
    → Notify manager (severity: 'warning')
  If total weighted < 2.5 × quota:
    → Notify manager (severity: 'critical')
```

### Flow D: ROM Day Counter
```
When stage = 'ROM':
  rom_day_counter = (today - rom_timestamp) in days
  Update daily via cron
```

### Flow E: Opportunity → Project Conversion
```
When stage changes to 'Closed Won':
  → Create project record from opportunity
  → Copy bid sheet data to tracker tables
  → Initialize project dashboard
  → Create notification: "Project created for [Opp Name]"
```

### Flow F: Last Meaningful Activity Tracker
```
On any activity creation where is_meaningful = true:
  → Update opportunity.last_meaningful_activity = now()
  → Update opportunity.last_activity_date = today
  → Update opportunity.has_open_activity based on open tasks
  → Update opportunity.has_overdue_task based on overdue tasks
```

---

## SEED DATA

### Job Materials (from template)
```sql
-- LUMBER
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
('LUMBER', 'Poplar 1×8 SELECT', 'LF', 4.73, NULL);

-- MILLWORK
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('MILLWORK', 'Drip Cap', 'LF', 1.19, NULL),
('MILLWORK', 'Baseboard', 'LF', 1.97, NULL),
('MILLWORK', 'Door Stop', 'LF', 0.29, NULL),
('MILLWORK', 'Outside Corner', 'LF', 0.85, NULL),
('MILLWORK', 'Cove Molding', 'LF', 0.73, NULL),
('MILLWORK', 'Shoe Molding', 'LF', 0.35, NULL),
('MILLWORK', 'Bed Molding', 'LF', 0.69, NULL),
('MILLWORK', 'Window Sill', 'LF', 18.74, NULL);

-- SIDING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SIDING', 'Cedar Bevel 4"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 8"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 10"', 'LF', 0, NULL),
('SIDING', 'Cedar Shingles', 'BUNDLE', 88.00, NULL);

-- WEATHERSTRIPPING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('WEATHERSTRIPPING', 'Spring Bronze', 'LF', 2.00, NULL),
('WEATHERSTRIPPING', 'Dupont Flexwrap 9"', 'LF', 2.25, NULL);

-- SHEET GOODS
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SHEET GOODS', 'OSB 7/16"', 'SHEET', 20.45, NULL),
('SHEET GOODS', 'Plywood 3/8"', 'SHEET', 29.05, NULL);

-- SCREENING
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SCREENING', 'Fiberglass', 'SF', 0.64, NULL),
('SCREENING', 'Charcoal Aluminum', 'SF', 0.65, NULL),
('SCREENING', 'Bronze', 'SF', 2.80, NULL);

-- GLASS
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor, min_quantity, notes) VALUES
('GLASS', '1/8" Annealed', 'SF', 1.32, 'CR Laurence', NULL, NULL),
('GLASS', '1/8" Tempered', 'SF', 4.79, 'CR Laurence', 3, '3 SF min'),
('GLASS', '1/4" Laminated', 'SF', 9.56, 'CR Laurence', 2, '2 SF min'),
('GLASS', '5/16" Impact Laminated', 'SF', 19.17, 'CR Laurence', 3, '3 SF min'),
('GLASS', '1/8" Low-E', 'SF', 7.95, NULL, NULL, NULL),
('GLASS', '1/4" Low-E', 'SF', 7.70, NULL, 2, '2 SF min'),
('GLASS', 'Restover Wavy Glass', 'SF', 15.00, 'Schott', NULL, NULL),
('GLASS', '1/8" Polycarbonate', 'SF', 2.99, 'Curbell Plastics', NULL, NULL),
('GLASS', '1/4" Polycarbonate', 'SHEET', 148.00, 'Curbell Plastics', NULL, NULL);

-- MISC LUMBER (Southern Yellow Pine, Pressure Treated)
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
('LUMBER', 'Posts', '6×6×12', 'EACH', 0, 'HOOD');
```

### Default Pipeline Stages with Probabilities
```sql
-- Stage probabilities
-- Lead - Cold: 5%
-- Qualified Prospect: 20%
-- ROM: 40%
-- Proposal Sent: 60%
-- Closed Won: 100%
-- Closed Lost: 0%
```

### Office Locations
```sql
INSERT INTO office_locations (name, address) VALUES
('Orlando', '2113 S Division Ave, Orlando, FL'),
('Tampa', '5304 56th Commerce Park Blvd, Tampa, FL'),
('Savannah', '30 Windsor Road, Savannah, GA'),
('Birmingham', '2021 Park Pl, Birmingham, AL');
```

---

## BUILD PHASES

### Phase 1: Foundation (Week 1-2)
1. Initialize Next.js project with TypeScript, Tailwind, shadcn/ui
2. Set up Supabase project + database schema (all tables above)
3. Create seed data scripts
4. Build authentication (with dev bypass flag)
5. Build layout shell (sidebar nav, top bar, responsive frame)
6. Set up Supabase Realtime subscriptions infrastructure

### Phase 2: Core CRM (Week 2-3)
1. Contacts module (list + detail + CRUD)
2. Accounts module (list + detail + CRUD)
3. Opportunities module (list + Kanban + detail + CRUD)
4. Activities/Tasks (create, log call, notes, timeline view)
5. File attachments system (Supabase Storage)
6. Global search

### Phase 3: Bid Sheet Engine (Week 3-5) — CRITICAL PATH
1. Bid sheet creation flow (from opportunity)
2. Window Bid Sheet tab (spreadsheet grid with real-time calculations)
3. Door Bid Sheet tab
4. Shutter Bid Sheet tab
5. Misc Bid Sheet tab
6. Financials tab (rate management)
7. Job Materials tab
8. Sales Summary (auto-computed rollup)
9. Travel calculator
10. Project Dashboard preview
11. Full calculation engine implementation

### Phase 4: Customer Proposal (Week 5)
1. Public proposal page (`/proposal/[token]`)
2. Approve/Request Changes workflow
3. Notification triggers
4. Branded presentation layout

### Phase 5: Project Management (Week 5-7)
1. Opportunity → Project conversion flow
2. All 6 tracker tables (Site, Sash, Sundries, Door, Screen/Storm, Shutter)
3. Project Dashboard with real-time rollups
4. Time entry logging
5. Real-time collaboration on trackers (Supabase Realtime)
6. Mobile-optimized tracker card views

### Phase 6: Calendar & Scheduling (Week 7)
1. Calendar UI (month/week/day/agenda views)
2. Event CRUD with opportunity/project linking
3. Crew scheduling view

### Phase 7: Dashboards & Reports (Week 7-8)
1. Executive Sales Health dashboard
2. Commercial Pipeline Positioning dashboard
3. Residential Execution dashboard
4. Rep Health Index dashboard
5. Pre-built reports (all 13 listed above)
6. Custom report builder
7. Export functionality (CSV, PDF)

### Phase 8: Automation (Week 8)
1. Proposal Follow-Up SLA flow
2. Stalled Deal Warning flow
3. Pipeline Coverage Risk (weekly cron)
4. ROM Day Counter updater
5. Notification system + in-app notification center
6. Auto-conversion flow (Opp → Project)

### Phase 9: Integrations UI (Week 8-9)
1. Settings → Integrations page
2. Gmail connector UI (OAuth flow + config)
3. RingCentral connector UI (API config)
4. Google Forms connector UI (webhook + field mapping)
5. Typeform connector UI (webhook + field mapping)
6. Slack connector UI (deferred - build UI only)

### Phase 10: Polish & Mobile (Week 9-10)
1. Full mobile responsive pass
2. Performance optimization (virtualized lists, lazy loading)
3. Error handling + loading states
4. Empty states with helpful CTAs
5. Keyboard shortcuts for power users
6. Data validation across all forms
7. Onboarding / first-run experience

---

## TECHNICAL GUIDELINES

### Code Standards
- TypeScript strict mode
- All components as functional React with hooks
- Server components where possible (Next.js App Router)
- API routes for server-side logic (Next.js Route Handlers)
- Zod for runtime validation
- React Hook Form for form management
- Optimistic UI updates with React Query mutations

### Database Interaction
- Supabase client for all DB operations
- Use typed Supabase client (generated from schema)
- RLS policies enforced at database level
- Use database functions/triggers for computed fields
- Realtime subscriptions for tracker collaboration

### Performance Requirements
- Bid sheet grid must handle 500+ rows without lag (use virtualization: @tanstack/virtual or similar)
- Dashboard queries must complete in < 2 seconds
- Tracker updates must propagate to collaborators within 1 second
- Global search must return results within 500ms

### File Structure (Next.js App Router)
```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx (sidebar + topbar)
│   │   ├── page.tsx (dashboard home)
│   │   ├── contacts/
│   │   │   ├── page.tsx (list)
│   │   │   └── [id]/page.tsx (detail)
│   │   ├── accounts/
│   │   ├── opportunities/
│   │   │   ├── page.tsx (pipeline views)
│   │   │   └── [id]/page.tsx (detail)
│   │   ├── bid-sheets/
│   │   │   ├── page.tsx (list)
│   │   │   └── [id]/page.tsx (bid sheet editor)
│   │   ├── projects/
│   │   │   ├── page.tsx (list)
│   │   │   └── [id]/
│   │   │       ├── page.tsx (dashboard)
│   │   │       └── trackers/[type]/page.tsx
│   │   ├── calendar/
│   │   ├── reports/
│   │   └── settings/
│   │       ├── users/
│   │       ├── integrations/
│   │       └── system/
│   └── proposal/
│       └── [token]/page.tsx (public - no auth)
├── components/
│   ├── ui/ (shadcn components)
│   ├── layouts/
│   ├── contacts/
│   ├── accounts/
│   ├── opportunities/
│   ├── bid-sheet/
│   │   ├── BidSheetEditor.tsx
│   │   ├── WindowGrid.tsx
│   │   ├── DoorGrid.tsx
│   │   ├── ShutterGrid.tsx
│   │   ├── MiscGrid.tsx
│   │   ├── SalesSummary.tsx
│   │   ├── TravelCalculator.tsx
│   │   ├── FinancialsEditor.tsx
│   │   ├── JobMaterials.tsx
│   │   └── CalculationEngine.ts
│   ├── projects/
│   │   ├── trackers/
│   │   │   ├── TrackerGrid.tsx (shared)
│   │   │   ├── SiteTracker.tsx
│   │   │   ├── SashTracker.tsx
│   │   │   ├── SundriesTracker.tsx
│   │   │   ├── DoorTracker.tsx
│   │   │   ├── ScreenStormTracker.tsx
│   │   │   └── ShutterTracker.tsx
│   │   └── ProjectDashboard.tsx
│   ├── calendar/
│   ├── reports/
│   ├── notifications/
│   └── common/
│       ├── DataTable.tsx
│       ├── KanbanBoard.tsx
│       ├── Timeline.tsx
│       ├── FileUploader.tsx
│       ├── GlobalSearch.tsx
│       └── SpreadsheetGrid.tsx (reusable virtualized grid)
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── types.ts (generated)
│   ├── calculations/
│   │   ├── window-pricing.ts
│   │   ├── door-pricing.ts
│   │   ├── shutter-pricing.ts
│   │   ├── misc-pricing.ts
│   │   ├── sales-summary.ts
│   │   ├── travel.ts
│   │   └── board-feet.ts
│   ├── automation/
│   │   ├── proposal-sla.ts
│   │   ├── stalled-deals.ts
│   │   ├── pipeline-coverage.ts
│   │   └── rom-counter.ts
│   └── utils/
├── hooks/
│   ├── useContacts.ts
│   ├── useOpportunities.ts
│   ├── useBidSheet.ts
│   ├── useTrackers.ts
│   ├── useRealtime.ts
│   └── useNotifications.ts
└── types/
    ├── database.ts
    ├── bid-sheet.ts
    ├── project.ts
    └── common.ts
```

---

## KEY IMPLEMENTATION NOTES

1. **Bid Sheet Grid Component:** Use a virtualized spreadsheet component (consider AG Grid community edition, or build with @tanstack/virtual). Must support: tab navigation between cells, copy/paste, undo/redo, formula indicators, conditional formatting.

2. **Calculation Engine:** All pricing calculations run client-side for instant feedback. Results are saved to database on each cell change (debounced). The Sales Summary tab is a read-only computed view that recalculates whenever any bid sheet tab data changes.

3. **Realtime Trackers:** Use Supabase Realtime `postgres_changes` channel to broadcast tracker updates. When User A checks a box in the Site Tracker, User B sees it update within ~1 second.

4. **Public Proposal Page:** This is a standalone page with NO authentication required. It uses the `public_token` UUID to fetch the bid sheet data. Only shows customer-appropriate data (no margins, labor rates, or BF calculations).

5. **Notification Center:** Bell icon in top nav with unread badge count. Dropdown shows recent notifications. Click to navigate to related record. Mark as read. Notification preferences in settings.

6. **Dev Mode Auth Bypass:** During development, set `NEXT_PUBLIC_DEV_MODE=true` in env. When true, skip auth check and use a hardcoded dev user. Remove before production.

7. **Commercial vs Residential:** The opportunity detail view conditionally renders Commercial-specific fields. The validation rules enforce Commercial requirements at both DB and form level. The pipeline Kanban can be filtered by type.

8. **Financial Rates Hierarchy:** System defaults → Per-bid-sheet overrides. When creating a new bid sheet, copy current system defaults into `bid_sheet_financials`. Rep can then modify rates for that specific job without affecting the system defaults.

---

## END OF MASTER PROMPT
