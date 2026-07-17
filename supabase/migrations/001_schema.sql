-- CDAS — Centralized Delay Analysis System
-- Database Schema for Vizag Steel Plant

-- ============================================
-- Helper: auto-set updated_at on row update
-- ============================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================
-- Table: users (extends auth.users)
-- ============================================
CREATE TABLE public.users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_no   VARCHAR(20) UNIQUE NOT NULL,
  name          VARCHAR(200) NOT NULL,
  dept          VARCHAR(100),
  designation   VARCHAR(100),
  role          VARCHAR(20) NOT NULL DEFAULT 'dept_user'
                CHECK (role IN ('sys_admin','dept_admin','dept_user','ppm_admin','ppm_user')),
  active_status BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login    TIMESTAMPTZ
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-create public.users row on auth.users signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, employee_no, name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'employee_no',
    NEW.raw_user_meta_data->>'name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'dept_user')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- Table: shops
-- ============================================
CREATE TABLE public.shops (
  shop_code   VARCHAR(10) PRIMARY KEY,
  shop_desc   VARCHAR(200) NOT NULL UNIQUE,
  status      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_shops_updated_at
  BEFORE UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- Table: equipment
-- ============================================
CREATE TABLE public.equipment (
  eqpt_code   VARCHAR(20) PRIMARY KEY,
  shop_code   VARCHAR(10) NOT NULL REFERENCES public.shops(shop_code) ON DELETE CASCADE,
  eqpt_name   VARCHAR(200) NOT NULL,
  status      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_equipment_shop_code ON public.equipment(shop_code);

CREATE TRIGGER trg_equipment_updated_at
  BEFORE UPDATE ON public.equipment
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- Table: sub_equipment
-- ============================================
CREATE TABLE public.sub_equipment (
  sub_eqpt_code  VARCHAR(30) PRIMARY KEY,
  eqpt_code      VARCHAR(20) NOT NULL REFERENCES public.equipment(eqpt_code) ON DELETE CASCADE,
  sub_eqpt_name  VARCHAR(200) NOT NULL,
  status         BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sub_equipment_eqpt_code ON public.sub_equipment(eqpt_code);

CREATE TRIGGER trg_sub_equipment_updated_at
  BEFORE UPDATE ON public.sub_equipment
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- Table: delay_data
-- ============================================
CREATE TABLE public.delay_data (
  id                  BIGSERIAL PRIMARY KEY,
  shop_code           VARCHAR(10) NOT NULL REFERENCES public.shops(shop_code),
  shop_desc           VARCHAR(200),
  equipment_name      VARCHAR(200) NOT NULL,
  sub_equipment_name  VARCHAR(200),
  agency              VARCHAR(20) NOT NULL
                      CHECK (agency IN ('Operations','Mechanical','Electrical','Shutdown')),
  delay_from          TIMESTAMPTZ NOT NULL,
  delay_upto          TIMESTAMPTZ NOT NULL,
  delay_duration      NUMERIC(10,2) GENERATED ALWAYS AS
                      (EXTRACT(EPOCH FROM (delay_upto - delay_from)) / 3600) STORED,
  delay_desc          TEXT,
  user_entered        UUID NOT NULL REFERENCES public.users(id),
  timestamp           TIMESTAMPTZ NOT NULL DEFAULT now(),
  status              VARCHAR(20) NOT NULL DEFAULT 'active'
                      CHECK (status IN ('active','reviewed','archived')),
  remarks             TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_delay_upto_after_from CHECK (delay_upto > delay_from)
);

CREATE INDEX idx_delay_shop_code ON public.delay_data(shop_code);
CREATE INDEX idx_delay_agency ON public.delay_data(agency);
CREATE INDEX idx_delay_from ON public.delay_data(delay_from);
CREATE INDEX idx_delay_status ON public.delay_data(status);
CREATE INDEX idx_delay_user ON public.delay_data(user_entered);
CREATE INDEX idx_delay_equipment ON public.delay_data(equipment_name);
CREATE INDEX idx_delay_timestamp ON public.delay_data(timestamp);

CREATE TRIGGER trg_delay_data_updated_at
  BEFORE UPDATE ON public.delay_data
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
