-- CDAS — FULL SCHEMA + SEED (Run this whole file in SQL Editor)

-- ============================================
-- 1. Helper function
-- ============================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- ============================================
-- 2. Tables
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_no VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  dept VARCHAR(100),
  designation VARCHAR(100),
  role VARCHAR(20) NOT NULL DEFAULT 'dept_user'
    CHECK (role IN ('sys_admin','dept_admin','dept_user','ppm_admin','ppm_user')),
  active_status BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login TIMESTAMPTZ
);
DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS public.shops (
  shop_code VARCHAR(10) PRIMARY KEY,
  shop_desc VARCHAR(200) NOT NULL UNIQUE,
  status BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS trg_shops_updated_at ON public.shops;
CREATE TRIGGER trg_shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS public.equipment (
  eqpt_code VARCHAR(20) PRIMARY KEY,
  shop_code VARCHAR(10) NOT NULL REFERENCES public.shops(shop_code) ON DELETE CASCADE,
  eqpt_name VARCHAR(200) NOT NULL,
  status BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_equipment_shop_code ON public.equipment(shop_code);
DROP TRIGGER IF EXISTS trg_equipment_updated_at ON public.equipment;
CREATE TRIGGER trg_equipment_updated_at BEFORE UPDATE ON public.equipment FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS public.sub_equipment (
  sub_eqpt_code VARCHAR(30) PRIMARY KEY,
  eqpt_code VARCHAR(20) NOT NULL REFERENCES public.equipment(eqpt_code) ON DELETE CASCADE,
  sub_eqpt_name VARCHAR(200) NOT NULL,
  status BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sub_equipment_eqpt_code ON public.sub_equipment(eqpt_code);
DROP TRIGGER IF EXISTS trg_sub_equipment_updated_at ON public.sub_equipment;
CREATE TRIGGER trg_sub_equipment_updated_at BEFORE UPDATE ON public.sub_equipment FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS public.delay_data (
  id BIGSERIAL PRIMARY KEY,
  shop_code VARCHAR(10) NOT NULL REFERENCES public.shops(shop_code),
  shop_desc VARCHAR(200),
  equipment_name VARCHAR(200) NOT NULL,
  sub_equipment_name VARCHAR(200),
  agency VARCHAR(20) NOT NULL CHECK (agency IN ('Operations','Mechanical','Electrical','Shutdown')),
  delay_from TIMESTAMPTZ NOT NULL,
  delay_upto TIMESTAMPTZ NOT NULL,
  delay_duration NUMERIC(10,2) GENERATED ALWAYS AS
    (EXTRACT(EPOCH FROM (delay_upto - delay_from)) / 3600) STORED,
  delay_desc TEXT,
  user_entered UUID NOT NULL REFERENCES public.users(id),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','reviewed','archived')),
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_delay_upto_after_from CHECK (delay_upto > delay_from)
);
CREATE INDEX IF NOT EXISTS idx_delay_shop_code ON public.delay_data(shop_code);
CREATE INDEX IF NOT EXISTS idx_delay_agency ON public.delay_data(agency);
CREATE INDEX IF NOT EXISTS idx_delay_from ON public.delay_data(delay_from);
CREATE INDEX IF NOT EXISTS idx_delay_status ON public.delay_data(status);
CREATE INDEX IF NOT EXISTS idx_delay_user ON public.delay_data(user_entered);
DROP TRIGGER IF EXISTS trg_delay_data_updated_at ON public.delay_data;
CREATE TRIGGER trg_delay_data_updated_at BEFORE UPDATE ON public.delay_data FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- 3. Seed Data
-- ============================================
INSERT INTO public.shops (shop_code, shop_desc) VALUES
  ('1', 'SMS-1 Steel Melting Shop'), ('2', 'SMS-2 Steel Melting Shop'),
  ('3', 'BF-1 Blast Furnace'), ('4', 'BF-2 Blast Furnace'),
  ('5', 'CCM-1 Continuous Casting'), ('6', 'CCM-2 Continuous Casting'),
  ('7', 'HRM Hot Rolling Mill'), ('8', 'CRM Cold Rolling Mill'),
  ('9', 'PPQM Plate & Pipe Mill'), ('10', 'SMS-3 Steel Melting Shop'),
  ('11', 'BF-3 Blast Furnace'), ('12', 'CCM-3 Continuous Casting'),
  ('13', 'WRM Wire Rod Mill'), ('14', 'SMS-4 Steel Melting Shop'),
  ('15', 'CRM-2 Cold Rolling Mill')
ON CONFLICT DO NOTHING;

INSERT INTO public.equipment (eqpt_code, shop_code, eqpt_name) VALUES
  ('CC-1','1','Continuous Caster 1'), ('CC-2','1','Continuous Caster 2'),
  ('CC-8','1','Continuous Caster 8'), ('CC-15','1','Continuous Caster 15'),
  ('CC-19','1','Continuous Caster 19'), ('CT-1','1','Converter 1'),
  ('CT-2','1','Converter 2'), ('LF-1','1','Ladle Furnace 1'),
  ('VD-1','1','Vacuum Degasser 1'), ('CO-45','2','Casting Ore 45'),
  ('OT-1','2','Oxygen Turbine 1'), ('OT-3','2','Oxygen Turbine 3'),
  ('F/C-2','2','Fuel Column 2'), ('DE-5','3','Dust Extractor 5'),
  ('BF-ST','3','Blast Furnace Stove'), ('M/C-2','4','Machine 2'),
  ('M/C-3','4','Machine 3'), ('CCM-1','5','Caster 1'),
  ('CCM-2','6','Caster 2'), ('CONV-A','6','Conveyor A'),
  ('CONV-B','6','Conveyor B'), ('MILL','7','Rolling Mill Stand'),
  ('REHEAT','7','Reheating Furnace'), ('MILL-2','8','Rolling Mill Stand 2'),
  ('LINE-1','8','Production Line 1'), ('LINE-2','8','Production Line 2'),
  ('PLATE-MILL','9','Plate Mill'), ('PIPE-MILL','9','Pipe Mill'),
  ('CCM-3','12','Caster 3'), ('WRM-1','13','Wire Rod Mill 1'),
  ('WRM-2','13','Wire Rod Mill 2')
ON CONFLICT DO NOTHING;

INSERT INTO public.sub_equipment (sub_eqpt_code, eqpt_code, sub_eqpt_name) VALUES
  ('CC-8-MOLD','CC-8','Mold'), ('CC-8-SEG','CC-8','Segment Drive'),
  ('CC-15-TD','CC-15','Tundish'), ('CC-19-MOLD','CC-19','Mold Oscillator'),
  ('CT-1-VESSEL','CT-1','Converter Vessel'), ('CT-2-VESSEL','CT-2','Converter Vessel'),
  ('OT-1-GEAR','OT-1','Gear Box'), ('OT-3-TURB','OT-3','Turbine'),
  ('M/C-2-FDR','M/C-2','Feeder'), ('M/C-3-MOTOR','M/C-3','Main Motor'),
  ('CONV-A-BELT','CONV-A','Belt'), ('CONV-B-DRUM','CONV-B','Drive Drum'),
  ('LINE-2-ROLL','LINE-2','Roll Stand'), ('MILL-STAND','MILL','Roll Stand'),
  ('BF-ST-1','BF-ST','Hot Stove 1'), ('BF-ST-2','BF-ST','Hot Stove 2'),
  ('LF-1-ELEC','LF-1','Electrode System'), ('VD-1-PUMP','VD-1','Vacuum Pump')
ON CONFLICT DO NOTHING;

-- User profiles (must match your auth.users IDs from earlier)
INSERT INTO public.users (id, employee_no, name, role) VALUES
  ('e4f4ab9e-3a16-48d6-9d45-067ad746fadb', 'ADM001', 'System Admin', 'sys_admin'),
  ('be6d444d-52f2-42c2-a7ad-68d7255e8697', 'DA001', 'Dept Admin', 'dept_admin'),
  ('30a6abf9-d7de-461a-9435-1d5d1b09d3e6', 'OP001', 'Operator', 'dept_user'),
  ('9b445f11-1f32-45cd-be63-eb14b7a5e6ac', 'PA001', 'PPM Admin', 'ppm_admin'),
  ('f83e53c9-51e2-4075-8ab7-caa9f458bb36', 'PU001', 'PPM User', 'ppm_user')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role;

-- Sample delay data
INSERT INTO public.delay_data (shop_code, shop_desc, equipment_name, sub_equipment_name, agency, delay_from, delay_upto, delay_desc, status, user_entered) VALUES
  ('1','SMS-1 Steel Melting Shop','Continuous Caster 8','Mold','Mechanical','2026-07-16 06:00:00+05:30','2026-07-16 08:30:00+05:30','Mold level fluctuation — strand interruption','active','e4f4ab9e-3a16-48d6-9d45-067ad746fadb'),
  ('1','SMS-1 Steel Melting Shop','Converter 1','Converter Vessel','Operations','2026-07-16 07:00:00+05:30','2026-07-16 07:45:00+05:30','Hot metal charging delay','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('2','SMS-2 Steel Melting Shop','Oxygen Turbine 1','Gear Box','Mechanical','2026-07-16 05:30:00+05:30','2026-07-16 09:00:00+05:30','Gear box coupling failure','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('2','SMS-2 Steel Melting Shop','Fuel Column 2',NULL,'Electrical','2026-07-16 08:00:00+05:30','2026-07-16 09:30:00+05:30','Control panel malfunction','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('3','BF-1 Blast Furnace','Dust Extractor 5',NULL,'Mechanical','2026-07-16 03:00:00+05:30','2026-07-16 05:00:00+05:30','Bag filter change — scheduled','reviewed','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('4','BF-2 Blast Furnace','Machine 2','Feeder','Operations','2026-07-16 10:00:00+05:30','2026-07-16 10:30:00+05:30','Coke charging delay','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('5','CCM-1 Continuous Casting','Caster 1',NULL,'Shutdown','2026-07-15 22:00:00+05:30','2026-07-16 02:00:00+05:30','Planned tundish change','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('6','CCM-2 Continuous Casting','Caster 2',NULL,'Mechanical','2026-07-16 01:00:00+05:30','2026-07-16 03:30:00+05:30','Segment drive roller bearing failure','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('6','CCM-2 Continuous Casting','Conveyor A','Belt','Electrical','2026-07-16 04:00:00+05:30','2026-07-16 05:15:00+05:30','VFD fault — conveyor trip','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('7','HRM Hot Rolling Mill','Rolling Mill Stand','Roll Stand','Mechanical','2026-07-16 00:30:00+05:30','2026-07-16 03:00:00+05:30','Roll spalling — work roll change','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('7','HRM Hot Rolling Mill','Reheating Furnace',NULL,'Operations','2026-07-16 06:00:00+05:30','2026-07-16 06:30:00+05:30','Soaking delay — temperature low','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('8','CRM Cold Rolling Mill','Production Line 2','Roll Stand','Mechanical','2026-07-16 09:00:00+05:30','2026-07-16 12:00:00+05:30','Backup roll bearing overheating','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('9','PPQM Plate & Pipe Mill','Plate Mill',NULL,'Electrical','2026-07-15 14:00:00+05:30','2026-07-15 16:00:00+05:30','Main drive motor overspeed trip','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('1','SMS-1 Steel Melting Shop','Continuous Caster 15','Tundish','Operations','2026-07-15 18:00:00+05:30','2026-07-15 19:00:00+05:30','Tundish preheat delay','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('1','SMS-1 Steel Melting Shop','Continuous Caster 19','Mold Oscillator','Mechanical','2026-07-15 20:00:00+05:30','2026-07-16 00:00:00+05:30','Oscillator hydraulic leak','active','30a6abf9-d7de-461a-9435-1d5d1b09d3e6'),
  ('2','SMS-2 Steel Melting Shop','Oxygen Turbine 3','Turbine','Mechanical','2026-07-15 16:00:00+05:30','2026-07-15 20:30:00+05:30','Turbine blade erosion — balancing','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('3','BF-1 Blast Furnace','Blast Furnace Stove','Hot Stove 1','Operations','2026-07-15 12:00:00+05:30','2026-07-15 13:00:00+05:30','Stove changeover sequence delay','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('4','BF-2 Blast Furnace','Machine 3','Main Motor','Electrical','2026-07-15 08:00:00+05:30','2026-07-15 10:30:00+05:30','Motor winding insulation failure','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('6','CCM-2 Continuous Casting','Conveyor B','Drive Drum','Mechanical','2026-07-15 06:00:00+05:30','2026-07-15 07:45:00+05:30','Drive drum lagging worn out','reviewed','be6d444d-52f2-42c2-a7ad-68d7255e8697'),
  ('1','SMS-1 Steel Melting Shop','Ladle Furnace 1','Electrode System','Electrical','2026-07-14 22:00:00+05:30','2026-07-14 23:30:00+05:30','Electrode regulator fault','reviewed','f83e53c9-51e2-4075-8ab7-caa9f458bb36'),
  ('3','BF-1 Blast Furnace','Blast Furnace Stove','Hot Stove 2','Shutdown','2026-07-14 14:00:00+05:30','2026-07-14 17:00:00+05:30','Stove refractory inspection','reviewed','9b445f11-1f32-45cd-be63-eb14b7a5e6ac'),
  ('8','CRM Cold Rolling Mill','Rolling Mill Stand 2',NULL,'Mechanical','2026-07-14 10:00:00+05:30','2026-07-14 14:00:00+05:30','Roll neck bearing replacement','reviewed','f83e53c9-51e2-4075-8ab7-caa9f458bb36'),
  ('8','CRM Cold Rolling Mill','Production Line 1',NULL,'Electrical','2026-07-14 06:00:00+05:30','2026-07-14 07:30:00+05:30','PLC communication loss','reviewed','f83e53c9-51e2-4075-8ab7-caa9f458bb36'),
  ('9','PPQM Plate & Pipe Mill','Pipe Mill',NULL,'Operations','2026-07-13 16:00:00+05:30','2026-07-13 18:00:00+05:30','Welding parameter setup delay','archived','9b445f11-1f32-45cd-be63-eb14b7a5e6ac'),
  ('13','WRM Wire Rod Mill','Wire Rod Mill 1',NULL,'Electrical','2026-07-13 12:00:00+05:30','2026-07-13 14:30:00+05:30','Loop scanner calibration issue','archived','f83e53c9-51e2-4075-8ab7-caa9f458bb36');
