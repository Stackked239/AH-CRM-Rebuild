-- AH CRM Seed Data
-- Materials, integrations, and sample data

-- ============================================================
-- JOB MATERIALS - LUMBER
-- ============================================================
INSERT INTO job_materials (category, subcategory, item_name, unit, unit_cost, vendor) VALUES
('LUMBER', NULL, 'Accoya', 'BF', 12.81, NULL),
('LUMBER', NULL, 'Red Grandis', 'BF', 3.64, NULL),
('LUMBER', NULL, 'Cypress', 'BF', 6.38, NULL),
('LUMBER', NULL, 'Sapele', 'BF', 5.68, NULL),
('LUMBER', NULL, 'Accoya 1×4 SELECT', 'LF', 4.65, NULL),
('LUMBER', NULL, 'Accoya 1×6 SELECT', 'LF', 7.05, NULL),
('LUMBER', NULL, 'Accoya 1×8 SELECT', 'LF', 9.30, NULL),
('LUMBER', NULL, 'Poplar 1×4 SELECT', 'LF', 2.10, NULL),
('LUMBER', NULL, 'Poplar 1×6 SELECT', 'LF', 2.73, NULL),
('LUMBER', NULL, 'Poplar 1×8 SELECT', 'LF', 4.73, NULL);

-- Southern Yellow Pine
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
('LUMBER', 'Southern Yellow Pine', 'SYP 2×12×12', 'EACH', 0, 'HOOD');

-- Posts
INSERT INTO job_materials (category, subcategory, item_name, unit, unit_cost, vendor) VALUES
('LUMBER', 'Posts', '4×4×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '4×4×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '4×4×12', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×8', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×10', 'EACH', 0, 'HOOD'),
('LUMBER', 'Posts', '6×6×12', 'EACH', 0, 'HOOD');

-- ============================================================
-- JOB MATERIALS - MILLWORK
-- ============================================================
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('MILLWORK', 'Drip Cap', 'LF', 1.19, NULL),
('MILLWORK', 'Baseboard', 'LF', 1.97, NULL),
('MILLWORK', 'Door Stop', 'LF', 0.29, NULL),
('MILLWORK', 'Outside Corner', 'LF', 0.85, NULL),
('MILLWORK', 'Cove Molding', 'LF', 0.73, NULL),
('MILLWORK', 'Shoe Molding', 'LF', 0.35, NULL),
('MILLWORK', 'Bed Molding', 'LF', 0.69, NULL),
('MILLWORK', 'Window Sill', 'LF', 18.74, NULL);

-- ============================================================
-- JOB MATERIALS - SIDING
-- ============================================================
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SIDING', 'Cedar Bevel 4"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 8"', 'LF', 0, NULL),
('SIDING', 'Cedar Bevel 10"', 'LF', 0, NULL),
('SIDING', 'Cedar Shingles', 'BUNDLE', 88.00, NULL);

-- ============================================================
-- JOB MATERIALS - WEATHERSTRIPPING
-- ============================================================
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('WEATHERSTRIPPING', 'Spring Bronze', 'LF', 2.00, NULL),
('WEATHERSTRIPPING', 'Dupont Flexwrap 9"', 'LF', 2.25, NULL);

-- ============================================================
-- JOB MATERIALS - SHEET GOODS
-- ============================================================
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SHEET GOODS', 'OSB 7/16"', 'SHEET', 20.45, NULL),
('SHEET GOODS', 'Plywood 3/8"', 'SHEET', 29.05, NULL);

-- ============================================================
-- JOB MATERIALS - SCREENING
-- ============================================================
INSERT INTO job_materials (category, item_name, unit, unit_cost, vendor) VALUES
('SCREENING', 'Fiberglass', 'SF', 0.64, NULL),
('SCREENING', 'Charcoal Aluminum', 'SF', 0.65, NULL),
('SCREENING', 'Bronze', 'SF', 2.80, NULL);

-- ============================================================
-- JOB MATERIALS - GLASS
-- ============================================================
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

-- ============================================================
-- INTEGRATIONS - Initial Setup
-- ============================================================
INSERT INTO integrations (name, is_enabled, status) VALUES
('gmail', false, 'not_configured'),
('ringcentral', false, 'not_configured'),
('google_forms', false, 'not_configured'),
('typeform', false, 'not_configured'),
('slack', false, 'not_configured');

-- ============================================================
-- SAMPLE ADMIN USER (for development)
-- ============================================================
INSERT INTO users (id, email, full_name, role, is_active) VALUES
('00000000-0000-0000-0000-000000000001', 'admin@ahcrm.local', 'Admin User', 'admin', true),
('00000000-0000-0000-0000-000000000002', 'sales@ahcrm.local', 'Sales Representative', 'sales_rep', true),
('00000000-0000-0000-0000-000000000003', 'manager@ahcrm.local', 'Sales Manager', 'sales_manager', true);

-- ============================================================
-- SAMPLE DATA FOR DEVELOPMENT
-- ============================================================

-- Sample Accounts
INSERT INTO accounts (id, name, type, shipping_street, shipping_city, shipping_state, shipping_postal_code, phone, owner_id) VALUES
('a0000001-0000-0000-0000-000000000001', 'Johnson Residence', 'Residential', '123 Historic Ave', 'Orlando', 'FL', '32801', '(407) 555-0101', '00000000-0000-0000-0000-000000000002'),
('a0000001-0000-0000-0000-000000000002', 'Smith Estate', 'Residential', '456 Heritage Lane', 'Winter Park', 'FL', '32789', '(407) 555-0102', '00000000-0000-0000-0000-000000000002'),
('a0000001-0000-0000-0000-000000000003', 'Historic Downtown Association', 'Commercial', '789 Main Street', 'Tampa', 'FL', '33602', '(813) 555-0103', '00000000-0000-0000-0000-000000000003'),
('a0000001-0000-0000-0000-000000000004', 'Colonial Inn', 'Commercial', '321 Colonial Blvd', 'Savannah', 'GA', '31401', '(912) 555-0104', '00000000-0000-0000-0000-000000000003');

-- Sample Contacts
INSERT INTO contacts (id, account_id, first_name, last_name, email, phone, preferred_contact_method, lead_source, owner_id) VALUES
('c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001', 'John', 'Johnson', 'john@johnson.com', '(407) 555-1001', 'Email', 'Website', '00000000-0000-0000-0000-000000000002'),
('c0000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000002', 'Sarah', 'Smith', 'sarah@smithestate.com', '(407) 555-1002', 'Phone', 'Referral', '00000000-0000-0000-0000-000000000002'),
('c0000001-0000-0000-0000-000000000003', 'a0000001-0000-0000-0000-000000000003', 'Michael', 'Downtown', 'michael@historicdowntown.org', '(813) 555-1003', 'Email', 'Trade Show', '00000000-0000-0000-0000-000000000003'),
('c0000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000004', 'Emily', 'Colonial', 'emily@colonialinn.com', '(912) 555-1004', 'Email', 'Website', '00000000-0000-0000-0000-000000000003');

-- Sample Opportunities
INSERT INTO opportunities (id, name, account_id, primary_contact_id, opportunity_type, stage_name, amount, lead_temperature, street, city_town, state, zip_code, owner_id, created_at) VALUES
('o0000001-0000-0000-0000-000000000001', 'Johnson Residence - Window Restoration', 'a0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'Residential', 'Proposal Sent', 45000, 'Hot', '123 Historic Ave', 'Orlando', 'FL', '32801', '00000000-0000-0000-0000-000000000002', now() - interval '14 days'),
('o0000001-0000-0000-0000-000000000002', 'Smith Estate - Full Restoration', 'a0000001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000002', 'Residential', 'ROM', 125000, 'Warm', '456 Heritage Lane', 'Winter Park', 'FL', '32789', '00000000-0000-0000-0000-000000000002', now() - interval '30 days'),
('o0000001-0000-0000-0000-000000000003', 'Historic Downtown - Office Building', 'a0000001-0000-0000-0000-000000000003', 'c0000001-0000-0000-0000-000000000003', 'Commercial', 'Qualified Prospect', 280000, NULL, '789 Main Street', 'Tampa', 'FL', '33602', '00000000-0000-0000-0000-000000000003', now() - interval '45 days'),
('o0000001-0000-0000-0000-000000000004', 'Colonial Inn Restoration', 'a0000001-0000-0000-0000-000000000004', 'c0000001-0000-0000-0000-000000000004', 'Commercial', 'Lead - Cold', 165000, NULL, '321 Colonial Blvd', 'Savannah', 'GA', '31401', '00000000-0000-0000-0000-000000000003', now() - interval '7 days');

-- Update commercial opportunities with required fields
UPDATE opportunities
SET commercial_milestone = 'Architect / consultant engaged', confidence_tier = 'Tier 2'
WHERE id = 'o0000001-0000-0000-0000-000000000003';

UPDATE opportunities
SET commercial_milestone = 'Target project identified', confidence_tier = 'Tier 3'
WHERE id = 'o0000001-0000-0000-0000-000000000004';

-- Sample Activities
INSERT INTO activities (related_to_type, related_to_id, activity_type, subject, description, status, is_meaningful, created_by, created_at) VALUES
('opportunity', 'o0000001-0000-0000-0000-000000000001', 'call', 'Initial consultation call', 'Discussed project scope and timeline', 'Completed', true, '00000000-0000-0000-0000-000000000002', now() - interval '12 days'),
('opportunity', 'o0000001-0000-0000-0000-000000000001', 'site_visit', 'Site assessment', 'Measured all windows, documented condition', 'Completed', true, '00000000-0000-0000-0000-000000000002', now() - interval '10 days'),
('opportunity', 'o0000001-0000-0000-0000-000000000001', 'email', 'Proposal sent', 'Sent Heritage tier proposal via email', 'Completed', true, '00000000-0000-0000-0000-000000000002', now() - interval '7 days'),
('opportunity', 'o0000001-0000-0000-0000-000000000002', 'meeting', 'Design consultation', 'Met with homeowner to discuss restoration options', 'Completed', true, '00000000-0000-0000-0000-000000000002', now() - interval '20 days'),
('opportunity', 'o0000001-0000-0000-0000-000000000003', 'call', 'Architect introduction', 'Connected with project architect', 'Completed', true, '00000000-0000-0000-0000-000000000003', now() - interval '40 days');

-- Sample Tasks
INSERT INTO activities (related_to_type, related_to_id, activity_type, subject, due_date, priority, status, is_meaningful, assigned_to, created_by) VALUES
('opportunity', 'o0000001-0000-0000-0000-000000000001', 'task', 'Follow up on proposal', CURRENT_DATE, 'High', 'Open', true, '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002'),
('opportunity', 'o0000001-0000-0000-0000-000000000002', 'task', 'Prepare bid sheet', CURRENT_DATE + interval '1 day', 'Medium', 'Open', true, '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002'),
('opportunity', 'o0000001-0000-0000-0000-000000000003', 'task', 'Schedule site visit with GC', CURRENT_DATE + interval '3 days', 'Medium', 'Open', true, '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003');

-- Sample Notifications
INSERT INTO notifications (user_id, type, title, message, severity, related_to_type, related_to_id) VALUES
('00000000-0000-0000-0000-000000000002', 'proposal_followup_sla', 'Follow up required', 'Johnson Residence proposal has been pending for 7 days', 'warning', 'opportunity', 'o0000001-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000003', 'stalled_deal_warning', 'Stalled deal', 'Historic Downtown opportunity has been in Qualified Prospect stage for 45 days', 'warning', 'opportunity', 'o0000001-0000-0000-0000-000000000003');
