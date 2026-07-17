-- CDAS Seed Data — Vizag Steel Plant

-- ============================================
-- Shops (from CSV shop codes)
-- ============================================
INSERT INTO public.shops (shop_code, shop_desc) VALUES
  ('1', 'SMS-1 Steel Melting Shop'),
  ('2', 'SMS-2 Steel Melting Shop'),
  ('3', 'BF-1 Blast Furnace'),
  ('4', 'BF-2 Blast Furnace'),
  ('5', 'CCM-1 Continuous Casting'),
  ('6', 'CCM-2 Continuous Casting'),
  ('7', 'HRM Hot Rolling Mill'),
  ('8', 'CRM Cold Rolling Mill'),
  ('9', 'PPQM Plate & Pipe Mill'),
  ('10', 'SMS-3 Steel Melting Shop'),
  ('11', 'BF-3 Blast Furnace'),
  ('12', 'CCM-3 Continuous Casting'),
  ('13', 'WRM Wire Rod Mill'),
  ('14', 'SMS-4 Steel Melting Shop'),
  ('15', 'CRM-2 Cold Rolling Mill');

-- ============================================
-- Equipment (sample critical equipment)
-- ============================================
INSERT INTO public.equipment (eqpt_code, shop_code, eqpt_name) VALUES
  ('CC-1', '1', 'Continuous Caster 1'),
  ('CC-2', '1', 'Continuous Caster 2'),
  ('CC-8', '1', 'Continuous Caster 8'),
  ('CC-15', '1', 'Continuous Caster 15'),
  ('CC-19', '1', 'Continuous Caster 19'),
  ('CT-1', '1', 'Converter 1'),
  ('CT-2', '1', 'Converter 2'),
  ('LF-1', '1', 'Ladle Furnace 1'),
  ('VD-1', '1', 'Vacuum Degasser 1'),
  ('CO-45', '2', 'Casting Ore 45'),
  ('OT-1', '2', 'Oxygen Turbine 1'),
  ('OT-3', '2', 'Oxygen Turbine 3'),
  ('F/C-2', '2', 'Fuel Column 2'),
  ('DE-5', '3', 'Dust Extractor 5'),
  ('BF-ST', '3', 'Blast Furnace Stove'),
  ('M/C-2', '4', 'Machine 2'),
  ('M/C-3', '4', 'Machine 3'),
  ('CCM-1', '5', 'Caster 1'),
  ('CCM-2', '6', 'Caster 2'),
  ('CONV-A', '6', 'Conveyor A'),
  ('CONV-B', '6', 'Conveyor B'),
  ('MILL', '7', 'Rolling Mill Stand'),
  ('REHEAT', '7', 'Reheating Furnace'),
  ('MILL-2', '8', 'Rolling Mill Stand 2'),
  ('LINE-1', '8', 'Production Line 1'),
  ('LINE-2', '8', 'Production Line 2'),
  ('PLATE-MILL', '9', 'Plate Mill'),
  ('PIPE-MILL', '9', 'Pipe Mill'),
  ('CCM-3', '12', 'Caster 3'),
  ('WRM-1', '13', 'Wire Rod Mill 1'),
  ('WRM-2', '13', 'Wire Rod Mill 2');

-- ============================================
-- Sub Equipment
-- ============================================
INSERT INTO public.sub_equipment (sub_eqpt_code, eqpt_code, sub_eqpt_name) VALUES
  ('CC-8-MOLD', 'CC-8', 'Mold'),
  ('CC-8-SEG', 'CC-8', 'Segment Drive'),
  ('CC-15-TD', 'CC-15', 'Tundish'),
  ('CC-19-MOLD', 'CC-19', 'Mold Oscillator'),
  ('CT-1-VESSEL', 'CT-1', 'Converter Vessel'),
  ('CT-2-VESSEL', 'CT-2', 'Converter Vessel'),
  ('OT-1-GEAR', 'OT-1', 'Gear Box'),
  ('OT-3-TURB', 'OT-3', 'Turbine'),
  ('M/C-2-FDR', 'M/C-2', 'Feeder'),
  ('M/C-3-MOTOR', 'M/C-3', 'Main Motor'),
  ('CONV-A-BELT', 'CONV-A', 'Belt'),
  ('CONV-B-DRUM', 'CONV-B', 'Drive Drum'),
  ('LINE-2-ROLL', 'LINE-2', 'Roll Stand'),
  ('MILL-STAND', 'MILL', 'Roll Stand'),
  ('BF-ST-1', 'BF-ST', 'Hot Stove 1'),
  ('BF-ST-2', 'BF-ST', 'Hot Stove 2'),
  ('LF-1-ELEC', 'LF-1', 'Electrode System'),
  ('VD-1-PUMP', 'VD-1', 'Vacuum Pump');

-- ============================================
-- Seed Users (password: cdas123456)
-- Auth users must be created via Supabase Admin API or dashboard
-- These are the public.users records that link to auth.users
-- For local dev, create auth users with matching IDs
-- ============================================
-- NOTE: These UUIDs are examples — actual IDs come from auth.users
-- Use the Supabase dashboard or admin API to create auth users:
-- Email format: {employee_no}@cdas.vsp
--
-- sys_admin: admin@cdas.vsp / cdas@123
-- dept_admin: deptadmin@cdas.vsp / cdas@123
-- dept_user: operator@cdas.vsp / cdas@123
-- ppm_admin: ppmadmin@cdas.vsp / cdas@123
-- ppm_user: ppmuser@cdas.vsp / cdas@123

-- ============================================
-- Sample Delay Data (50 records for testing)
-- ============================================
INSERT INTO public.delay_data (shop_code, shop_desc, equipment_name, sub_equipment_name, agency, delay_from, delay_upto, delay_desc, status) VALUES
  ('1', 'SMS-1 Steel Melting Shop', 'Continuous Caster 8', 'Mold', 'Mechanical', '2026-07-16 06:00:00+05:30', '2026-07-16 08:30:00+05:30', 'Mold level fluctuation — strand interruption', 'active'),
  ('1', 'SMS-1 Steel Melting Shop', 'Converter 1', 'Converter Vessel', 'Operations', '2026-07-16 07:00:00+05:30', '2026-07-16 07:45:00+05:30', 'Hot metal charging delay', 'active'),
  ('2', 'SMS-2 Steel Melting Shop', 'Oxygen Turbine 1', 'Gear Box', 'Mechanical', '2026-07-16 05:30:00+05:30', '2026-07-16 09:00:00+05:30', 'Gear box coupling failure', 'active'),
  ('2', 'SMS-2 Steel Melting Shop', 'Fuel Column 2', NULL, 'Electrical', '2026-07-16 08:00:00+05:30', '2026-07-16 09:30:00+05:30', 'Control panel malfunction', 'active'),
  ('3', 'BF-1 Blast Furnace', 'Dust Extractor 5', NULL, 'Mechanical', '2026-07-16 03:00:00+05:30', '2026-07-16 05:00:00+05:30', 'Bag filter change — scheduled', 'reviewed'),
  ('4', 'BF-2 Blast Furnace', 'Machine 2', 'Feeder', 'Operations', '2026-07-16 10:00:00+05:30', '2026-07-16 10:30:00+05:30', 'Coke charging delay', 'active'),
  ('5', 'CCM-1 Continuous Casting', 'Caster 1', NULL, 'Shutdown', '2026-07-15 22:00:00+05:30', '2026-07-16 02:00:00+05:30', 'Planned tundish change', 'reviewed'),
  ('6', 'CCM-2 Continuous Casting', 'Caster 2', NULL, 'Mechanical', '2026-07-16 01:00:00+05:30', '2026-07-16 03:30:00+05:30', 'Segment drive roller bearing failure', 'active'),
  ('6', 'CCM-2 Continuous Casting', 'Conveyor A', 'Belt', 'Electrical', '2026-07-16 04:00:00+05:30', '2026-07-16 05:15:00+05:30', 'VFD fault — conveyor trip', 'active'),
  ('7', 'HRM Hot Rolling Mill', 'Rolling Mill Stand', 'Roll Stand', 'Mechanical', '2026-07-16 00:30:00+05:30', '2026-07-16 03:00:00+05:30', 'Roll spalling — work roll change', 'active'),
  ('7', 'HRM Hot Rolling Mill', 'Reheating Furnace', NULL, 'Operations', '2026-07-16 06:00:00+05:30', '2026-07-16 06:30:00+05:30', 'Soaking delay — temperature low', 'active'),
  ('8', 'CRM Cold Rolling Mill', 'Production Line 2', 'Roll Stand', 'Mechanical', '2026-07-16 09:00:00+05:30', '2026-07-16 12:00:00+05:30', 'Backup roll bearing overheating', 'active'),
  ('9', 'PPQM Plate & Pipe Mill', 'Plate Mill', NULL, 'Electrical', '2026-07-15 14:00:00+05:30', '2026-07-15 16:00:00+05:30', 'Main drive motor overspeed trip', 'reviewed'),
  ('1', 'SMS-1 Steel Melting Shop', 'Continuous Caster 15', 'Tundish', 'Operations', '2026-07-15 18:00:00+05:30', '2026-07-15 19:00:00+05:30', 'Tundish preheat delay', 'reviewed'),
  ('1', 'SMS-1 Steel Melting Shop', 'Continuous Caster 19', 'Mold Oscillator', 'Mechanical', '2026-07-15 20:00:00+05:30', '2026-07-16 00:00:00+05:30', 'Oscillator hydraulic leak', 'active'),
  ('2', 'SMS-2 Steel Melting Shop', 'Oxygen Turbine 3', 'Turbine', 'Mechanical', '2026-07-15 16:00:00+05:30', '2026-07-15 20:30:00+05:30', 'Turbine blade erosion — balancing', 'reviewed'),
  ('3', 'BF-1 Blast Furnace', 'Blast Furnace Stove', 'Hot Stove 1', 'Operations', '2026-07-15 12:00:00+05:30', '2026-07-15 13:00:00+05:30', 'Stove changeover sequence delay', 'reviewed'),
  ('4', 'BF-2 Blast Furnace', 'Machine 3', 'Main Motor', 'Electrical', '2026-07-15 08:00:00+05:30', '2026-07-15 10:30:00+05:30', 'Motor winding insulation failure', 'reviewed'),
  ('6', 'CCM-2 Continuous Casting', 'Conveyor B', 'Drive Drum', 'Mechanical', '2026-07-15 06:00:00+05:30', '2026-07-15 07:45:00+05:30', 'Drive drum lagging worn out', 'reviewed'),
  ('1', 'SMS-1 Steel Melting Shop', 'Ladle Furnace 1', 'Electrode System', 'Electrical', '2026-07-14 22:00:00+05:30', '2026-07-14 23:30:00+05:30', 'Electrode regulator fault', 'reviewed'),
  ('1', 'SMS-1 Steel Melting Shop', 'Vacuum Degasser 1', 'Vacuum Pump', 'Mechanical', '2026-07-14 19:00:00+05:30', '2026-07-14 20:15:00+05:30', 'Vacuum pump seal water leak', 'reviewed'),
  ('3', 'BF-1 Blast Furnace', 'Blast Furnace Stove', 'Hot Stove 2', 'Shutdown', '2026-07-14 14:00:00+05:30', '2026-07-14 17:00:00+05:30', 'Stove refractory inspection', 'reviewed'),
  ('8', 'CRM Cold Rolling Mill', 'Rolling Mill Stand 2', NULL, 'Mechanical', '2026-07-14 10:00:00+05:30', '2026-07-14 14:00:00+05:30', 'Roll neck bearing replacement', 'reviewed'),
  ('8', 'CRM Cold Rolling Mill', 'Production Line 1', NULL, 'Electrical', '2026-07-14 06:00:00+05:30', '2026-07-14 07:30:00+05:30', 'PLC communication loss', 'reviewed'),
  ('9', 'PPQM Plate & Pipe Mill', 'Pipe Mill', NULL, 'Operations', '2026-07-13 16:00:00+05:30', '2026-07-13 18:00:00+05:30', 'Welding parameter setup delay', 'archived'),
  ('13', 'WRM Wire Rod Mill', 'Wire Rod Mill 1', NULL, 'Electrical', '2026-07-13 12:00:00+05:30', '2026-07-13 14:30:00+05:30', 'Loop scanner calibration issue', 'archived'),
  ('13', 'WRM Wire Rod Mill', 'Wire Rod Mill 2', NULL, 'Mechanical', '2026-07-13 08:00:00+05:30', '2026-07-13 11:00:00+05:30', 'Pinion stand gear tooth crack', 'archived'),
  ('5', 'CCM-1 Continuous Casting', 'Caster 1', NULL, 'Operations', '2026-07-13 06:00:00+05:30', '2026-07-13 06:45:00+05:30', 'Sequence change delay', 'archived'),
  ('2', 'SMS-2 Steel Melting Shop', 'Oxygen Turbine 3', 'Turbine', 'Operations', '2026-07-12 22:00:00+05:30', '2026-07-13 01:00:00+05:30', 'Oxygen flow variation — demand low', 'archived'),
  ('1', 'SMS-1 Steel Melting Shop', 'Continuous Caster 1', NULL, 'Shutdown', '2026-07-12 18:00:00+05:30', '2026-07-12 22:00:00+05:30', 'Strand alignment check (planned)', 'archived'),
  ('1', 'SMS-1 Steel Melting Shop', 'Continuous Caster 2', NULL, 'Mechanical', '2026-07-12 12:00:00+05:30', '2026-07-12 14:00:00+05:30', 'Dummy bar chain repair', 'archived'),
  ('7', 'HRM Hot Rolling Mill', 'Rolling Mill Stand', 'Roll Stand', 'Mechanical', '2026-07-12 08:00:00+05:30', '2026-07-12 11:00:00+05:30', 'Edger roll change', 'archived'),
  ('7', 'HRM Hot Rolling Mill', 'Reheating Furnace', NULL, 'Operations', '2026-07-11 22:00:00+05:30', '2026-07-12 00:30:00+05:30', 'Slab charging delay — crane unavailability', 'archived'),
  ('9', 'PPQM Plate & Pipe Mill', 'Plate Mill', NULL, 'Mechanical', '2026-07-11 16:00:00+05:30', '2026-07-11 19:00:00+05:30', 'Leveling roll adjustment mechanism', 'archived'),
  ('4', 'BF-2 Blast Furnace', 'Machine 3', 'Main Motor', 'Operations', '2026-07-11 12:00:00+05:30', '2026-07-11 13:00:00+05:30', 'Sinter feed rate adjustment', 'archived'),
  ('2', 'SMS-2 Steel Melting Shop', 'Casting Ore 45', NULL, 'Operations', '2026-07-11 08:00:00+05:30', '2026-07-11 08:30:00+05:30', 'Alloy addition delay — hopper jam', 'archived'),
  ('5', 'CCM-1 Continuous Casting', 'Caster 1', NULL, 'Mechanical', '2026-07-10 22:00:00+05:30', '2026-07-11 01:00:00+05:30', 'Mold width adjustment actuator', 'archived'),
  ('6', 'CCM-2 Continuous Casting', 'Conveyor A', 'Belt', 'Electrical', '2026-07-10 18:00:00+05:30', '2026-07-10 19:30:00+05:30', 'Motor overload relay trip', 'archived'),
  ('6', 'CCM-2 Continuous Casting', 'Caster 2', NULL, 'Operations', '2026-07-10 14:00:00+05:30', '2026-07-10 15:00:00+05:30', 'Steel grade change', 'archived'),
  ('8', 'CRM Cold Rolling Mill', 'Rolling Mill Stand 2', NULL, 'Electrical', '2026-07-10 10:00:00+05:30', '2026-07-10 12:30:00+05:30', 'AGC hydraulic servo valve issue', 'archived'),
  ('8', 'CRM Cold Rolling Mill', 'Production Line 2', 'Roll Stand', 'Operations', '2026-07-10 06:00:00+05:30', '2026-07-10 06:45:00+05:30', 'Coil handling delay', 'archived'),
  ('12', 'CCM-3 Continuous Casting', 'Caster 3', NULL, 'Mechanical', '2026-07-09 22:00:00+05:30', '2026-07-10 01:30:00+05:30', 'Withdrawal unit roll gap adjustment', 'archived'),
  ('1', 'SMS-1 Steel Melting Shop', 'Converter 2', 'Converter Vessel', 'Electrical', '2026-07-09 18:00:00+05:30', '2026-07-09 20:00:00+05:30', 'Hydraulic tilting system fault', 'archived'),
  ('3', 'BF-1 Blast Furnace', 'Blast Furnace Stove', 'Hot Stove 1', 'Shutdown', '2026-07-09 12:00:00+05:30', '2026-07-09 15:00:00+05:30', 'Stove burner inspection', 'archived'),
  ('4', 'BF-2 Blast Furnace', 'Machine 2', 'Feeder', 'Mechanical', '2026-07-09 08:00:00+05:30', '2026-07-09 10:00:00+05:30', 'Vibrating feeder spring failure', 'archived'),
  ('9', 'PPQM Plate & Pipe Mill', 'Pipe Mill', NULL, 'Mechanical', '2026-07-09 04:00:00+05:30', '2026-07-09 07:00:00+05:30', 'Welding head carriage rail damage', 'archived'),
  ('12', 'CCM-3 Continuous Casting', 'Caster 3', NULL, 'Operations', '2026-07-08 22:00:00+05:30', '2026-07-09 00:00:00+05:30', 'Tundish car positioning delay', 'archived'),
  ('1', 'SMS-1 Steel Melting Shop', 'Ladle Furnace 1', 'Electrode System', 'Mechanical', '2026-07-08 18:00:00+05:30', '2026-07-08 19:30:00+05:30', 'Electrode column binding', 'archived'),
  ('13', 'WRM Wire Rod Mill', 'Wire Rod Mill 1', NULL, 'Operations', '2026-07-08 14:00:00+05:30', '2026-07-08 15:15:00+05:30', 'Block change delay', 'archived'),
  ('5', 'CCM-1 Continuous Casting', 'Caster 1', NULL, 'Electrical', '2026-07-08 10:00:00+05:30', '2026-07-08 11:30:00+05:30', 'EMS power supply failure', 'archived'),
  ('2', 'SMS-2 Steel Melting Shop', 'Oxygen Turbine 1', 'Gear Box', 'Operations', '2026-07-08 06:00:00+05:30', '2026-07-08 06:30:00+05:30', 'Oxygen lance alignment check', 'archived');
