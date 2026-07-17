"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import {
  shopSchema,
  equipmentSchema,
  subEquipmentSchema,
} from "@/lib/validations/equipment"
import type { ShopInput, EquipmentInput, SubEquipmentInput } from "@/lib/validations/equipment"

async function getUser() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single()
  return { user, profile }
}

function isAdmin(role: string) {
  return ["sys_admin", "dept_admin", "ppm_admin"].includes(role)
}

const adminClient = createAdminClient()

// -- Shops --
export async function createShop(data: ShopInput) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = shopSchema.parse(data)
  const { error } = await adminClient.from("shops").insert(parsed)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function updateShop(code: string, data: Partial<ShopInput>) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = shopSchema.partial().parse(data)
  const { error } = await adminClient.from("shops").update(parsed).eq("shop_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function deleteShop(code: string) {
  const { profile } = await getUser()
  if (!profile || profile.role !== "sys_admin") throw new Error("Forbidden")
  const { error } = await adminClient.from("shops").delete().eq("shop_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

// -- Equipment --
export async function createEquipment(data: EquipmentInput) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = equipmentSchema.parse(data)
  const { error } = await adminClient.from("equipment").insert(parsed)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function updateEquipment(code: string, data: Partial<EquipmentInput>) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = equipmentSchema.partial().parse(data)
  const { error } = await adminClient.from("equipment").update(parsed).eq("eqpt_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function deleteEquipment(code: string) {
  const { profile } = await getUser()
  if (!profile || profile.role !== "sys_admin") throw new Error("Forbidden")
  const { error } = await adminClient.from("equipment").delete().eq("eqpt_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

// -- Sub Equipment --
export async function createSubEquipment(data: SubEquipmentInput) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = subEquipmentSchema.parse(data)
  const { error } = await adminClient.from("sub_equipment").insert(parsed)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function updateSubEquipment(code: string, data: Partial<SubEquipmentInput>) {
  const { profile } = await getUser()
  if (!profile || !isAdmin(profile.role)) throw new Error("Forbidden")
  const parsed = subEquipmentSchema.partial().parse(data)
  const { error } = await adminClient.from("sub_equipment").update(parsed).eq("sub_eqpt_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}

export async function deleteSubEquipment(code: string) {
  const { profile } = await getUser()
  if (!profile || profile.role !== "sys_admin") throw new Error("Forbidden")
  const { error } = await adminClient.from("sub_equipment").delete().eq("sub_eqpt_code", code)
  if (error) throw new Error(error.message)
  revalidatePath("/equipment")
}
