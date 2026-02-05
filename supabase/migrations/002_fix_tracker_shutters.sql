-- Fix tracker_shutters table - "window" is a reserved keyword
-- Rename to window_reference

CREATE TABLE IF NOT EXISTS tracker_shutters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  bid_sheet_shutter_id UUID REFERENCES bid_sheet_shutters(id),
  row_number INTEGER NOT NULL,

  window_reference TEXT,  -- renamed from "window"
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

-- Enable RLS
ALTER TABLE tracker_shutters ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger
DROP TRIGGER IF EXISTS trg_tracker_shutters_updated ON tracker_shutters;
CREATE TRIGGER trg_tracker_shutters_updated
BEFORE UPDATE ON tracker_shutters
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create RLS policy
CREATE POLICY tracker_shutters_all ON tracker_shutters FOR ALL USING (true);
