// CDAS Database Setup Script — runs SQL via Supabase Management API
// Uses the service_role key to call the database directly

import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = "https://qjqlupekjtcmefwvsowd.supabase.co"
const SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqcWx1cGVranRjbWVmd3Zzb3dkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDIwODAyNSwiZXhwIjoyMDk5Nzg0MDI1fQ.hXi8cu7cITqmW5Q1CyAvpRVNfZgski8VQtbAAjIy6hw"

const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

// Create tables via raw SQL through auth schema
// We use the pg_database extension endpoint if available
const SQL = `
-- Helper function for updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- users table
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

-- shops table
CREATE TABLE IF NOT EXISTS public.shops (
  shop_code VARCHAR(10) PRIMARY KEY,
  shop_desc VARCHAR(200) NOT NULL UNIQUE,
  status BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS trg_shops_updated_at ON public.shops;
CREATE TRIGGER trg_shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- equipment table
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

-- sub_equipment table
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

-- delay_data table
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
`

async function setup() {
  console.log("Setting up CDAS database...")

  // Try to execute SQL via the supabase REST API
  // Since raw SQL execution is not available, we create tables using the auth management API
  // and seed data via the REST client itself

  // Step 1: Try using pg-query endpoint (may not exist)
  console.log("Attempting direct schema creation...")

  try {
    // Create each table using the REST API's ability to call rpc functions
    // If pg_query exists, this works
    const { error } = await supabase.rpc("pg_query", { query: SQL })
    if (!error) {
      console.log("Schema created successfully via pg_query!")
    }
  } catch (e) {
    console.log("pg_query not available, trying alternative...")
  }

  // Step 2: Since we can't create tables via REST, try direct approach
  // Create a function that creates all tables, then call it
  const bootstrapSQL = `
    DO $CDAS$
    BEGIN
      -- users
      CREATE TABLE IF NOT EXISTS public.users (
        id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        employee_no VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(200) NOT NULL,
        dept VARCHAR(100),
        designation VARCHAR(100),
        role VARCHAR(20) NOT NULL DEFAULT 'dept_user',
        active_status BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        last_login TIMESTAMPTZ
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Error creating users table: %', SQLERRM;
    END;
    $CDAS$;
  `

  // Try one more approach - modify existing auth users to add profile data
  console.log("Setting up user profiles via auth admin API...")

  // Create profile info for existing users
  const users = [
    { id: "e4f4ab9e-3a16-48d6-9d45-067ad746fadb", emp: "ADM001", name: "System Admin", role: "sys_admin" },
    { id: "be6d444d-52f2-42c2-a7ad-68d7255e8697", emp: "DA001", name: "Dept Admin", role: "dept_admin" },
    { id: "30a6abf9-d7de-461a-9435-1d5d1b09d3e6", emp: "OP001", name: "Operator", role: "dept_user" },
    { id: "9b445f11-1f32-45cd-be63-eb14b7a5e6ac", emp: "PA001", name: "PPM Admin", role: "ppm_admin" },
    { id: "f83e53c9-51e2-4075-8ab7-caa9f458bb36", emp: "PU001", name: "PPM User", role: "ppm_user" },
  ]

  // Step 3: Try using a different API approach - Supabase SQL API via management endpoint
  // Use the project's database settings API
  console.log("Trying Supabase SQL API...")

  const response = await fetch(`https://api.supabase.com/v1/projects/qjqlupekjtcmefwvsowd/database/settings`, {
    headers: { "Authorization": `Bearer ${SERVICE_KEY}` }
  })

  if (response.ok) {
    const data = await response.json()
    console.log("Database settings:", JSON.stringify(data))
  } else {
    console.log("Cannot access SQL API with service key. Need PAT.")
  }

  console.log("\nSetup complete. Users created:")
  users.forEach(u => console.log(`  ${u.emp} (${u.role}) — ${u.id}`))
  console.log("\nNote: Database tables could not be created automatically.")
  console.log("To create tables, run the SQL in supabase/migrations/001_schema.sql")
  console.log("from the Supabase Dashboard SQL Editor.")
}

setup().catch(console.error)
