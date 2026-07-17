// Run: node scripts/seed-auth.mjs
// Ensures auth.users + public.users profiles for all seed users

import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing env vars. Run with: node --env-file=.env.local scripts/seed-auth.mjs")
  process.exit(1)
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const USERS = [
  { employee_no: "ADM001", name: "System Admin",   role: "sys_admin",   password: "cdas@123" },
  { employee_no: "DA001",  name: "Dept Admin",      role: "dept_admin",  password: "cdas@123" },
  { employee_no: "OP001",  name: "Operator",        role: "dept_user",   password: "cdas@123" },
  { employee_no: "PA001",  name: "PPM Admin",       role: "ppm_admin",   password: "cdas@123" },
  { employee_no: "PU001",  name: "PPM User",        role: "ppm_user",    password: "cdas@123" },
]

for (const u of USERS) {
  const email = `${u.employee_no}@cdas.vsp`

  // Try create — catch "already exists"
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: u.password,
    email_confirm: true,
    user_metadata: { employee_no: u.employee_no, name: u.name, role: u.role },
  })

  if (error && error.message.includes("already been registered")) {
    // Fetch existing user to get their ID
    const { data: users } = await admin.auth.admin.listUsers()
    const existing = users.users.find((x) => x.email === email)
    if (existing) {
      console.log(`✓ ${email} already exists (${existing.id})`)
      // Ensure public.users profile
      const { error: pe } = await admin
        .from("users")
        .upsert({ id: existing.id, employee_no: u.employee_no, name: u.name, role: u.role })
      if (pe) console.error(`  → profile upsert failed: ${pe.message}`)
      else console.log(`  → profile synced`)
    }
    continue
  }

  if (error) {
    console.error(`✗ ${email} failed: ${error.message}`)
    continue
  }

  console.log(`✓ ${email} created (${data.user.id})`)
}

console.log("\nDone. Try logging in with any employee_no + cdas@123")
console.log("ADM001, DA001, OP001, PA001, PU001 — all password: cdas@123")
