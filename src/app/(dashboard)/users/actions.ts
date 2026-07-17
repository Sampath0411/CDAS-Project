"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { createUserSchema, updateUserSchema } from "@/lib/validations/user"

async function requireAdmin() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single()
  if (!profile || profile.role !== "sys_admin") throw new Error("Forbidden")
  return user
}

export async function createUser(data: any) {
  await requireAdmin()
  const parsed = createUserSchema.parse(data)
  const admin = createAdminClient()

  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: `${parsed.employee_no}@cdas.vsp`,
    password: parsed.password,
    email_confirm: true,
    user_metadata: {
      employee_no: parsed.employee_no,
      name: parsed.name,
      role: parsed.role,
    },
  })
  if (authError) throw new Error(authError.message)

  // Profile created by trigger, but update dept/designation
  const { error: updateError } = await admin
    .from("users")
    .update({ dept: parsed.dept || null, designation: parsed.designation || null, role: parsed.role })
    .eq("id", authUser.user.id)
  if (updateError) throw new Error(updateError.message)

  revalidatePath("/users")
}

export async function updateUser(id: string, data: any) {
  await requireAdmin()
  const parsed = updateUserSchema.parse(data)
  const admin = createAdminClient()

  const { error } = await admin
    .from("users")
    .update({
      name: parsed.name,
      dept: parsed.dept || null,
      designation: parsed.designation || null,
      role: parsed.role,
      active_status: parsed.active_status,
    })
    .eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath("/users")
}

export async function deleteUser(id: string) {
  await requireAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from("users").update({ active_status: false }).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/users")
}
