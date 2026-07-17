"use server"

import { createAdminClient } from "@/lib/supabase/admin"

const admin = createAdminClient()

// Dashboard KPI
export async function getDashboardKpi() {
  const today = new Date().toISOString().split("T")[0]
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  const monthStartStr = monthStart.toISOString()

  try {
    const [todayCount, activeCount, monthlyCount, equipCount] = await Promise.all([
      admin.from("delay_data").select("*", { count: "exact", head: true }).gte("delay_from", today),
      admin.from("delay_data").select("*", { count: "exact", head: true }).eq("status", "active"),
      admin.from("delay_data").select("*", { count: "exact", head: true }).gte("delay_from", monthStartStr),
      admin.from("delay_data").select("equipment_name", { count: "exact", head: true }),
    ])

    return {
      todayCount: todayCount.count || 0,
      activeCount: activeCount.count || 0,
      monthlyCount: monthlyCount.count || 0,
      equipCount: equipCount.count || 0,
    }
  } catch (e) {
    console.error("getDashboardKpi error:", e)
    return { todayCount: 0, activeCount: 0, monthlyCount: 0, equipCount: 0 }
  }
}

// Agency distribution
export async function getAgencyDistribution() {
  const { data } = await admin.from("delay_data").select("agency")
  if (!data) return []
  const map = new Map<string, number>()
  data.forEach((d: any) => map.set(d.agency, (map.get(d.agency) || 0) + 1))
  return Array.from(map.entries()).map(([agency, count]) => ({ agency, count }))
}

// Top delayed equipment
export async function getTopEquipment() {
  const { data } = await admin.from("delay_data").select("equipment_name")
  if (!data) return []
  const map = new Map<string, number>()
  data.forEach((d: any) => map.set(d.equipment_name, (map.get(d.equipment_name) || 0) + 1))
  return Array.from(map.entries())
    .map(([name, count]) => ({ equipment_name: name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

// Department distribution
export async function getDepartmentDistribution() {
  const { data } = await admin.from("delay_data").select("shop_desc")
  if (!data) return []
  const map = new Map<string, number>()
  data.forEach((d: any) => map.set(d.shop_desc, (map.get(d.shop_desc) || 0) + 1))
  return Array.from(map.entries())
    .map(([shop, count]) => ({ shop_desc: shop, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

// Monthly trends
export async function getMonthlyTrends() {
  const { data } = await admin.from("delay_data").select("delay_from")
  if (!data) return []
  const map = new Map<string, number>()
  data.forEach((d: any) => {
    const month = new Date(d.delay_from).toLocaleString("en", { month: "short", year: "2-digit" })
    map.set(month, (map.get(month) || 0) + 1)
  })
  return Array.from(map.entries()).map(([month, count]) => ({ month, count }))
}

// Recent entries
export async function getRecentEntries() {
  const { data } = await admin
    .from("delay_data")
    .select("*")
    .order("timestamp", { ascending: false } as any)
    .limit(10)
  return data || []
}

// Shops (active)
export async function getShops() {
  const { data } = await admin.from("shops").select("*").eq("status", true).order("shop_code" as any)
  return data || []
}

// Equipment by shop
export async function getEquipmentByShop(shopCode: string) {
  const { data } = await admin
    .from("equipment")
    .select("eqpt_name, eqpt_code")
    .eq("shop_code", shopCode)
    .eq("status", true)
    .order("eqpt_name" as any)
  return data || []
}

// Sub-equipment by equipment
export async function getSubEquipmentByEquipment(eqptCode: string) {
  const { data } = await admin
    .from("sub_equipment")
    .select("sub_eqpt_name, sub_eqpt_code")
    .eq("eqpt_code", eqptCode)
    .eq("status", true)
    .order("sub_eqpt_name" as any)
  return data || []
}

// Delays with pagination
export async function getDelays(page: number, pageSize: number, filters: any = {}) {
  let q = admin.from("delay_data").select("*", { count: "exact" })
    .order("timestamp", { ascending: false } as any)

  if (filters.shop) q = q.eq("shop_code", filters.shop)
  if (filters.agency) q = q.eq("agency", filters.agency)
  if (filters.from) q = q.gte("delay_from", filters.from)
  if (filters.to) q = q.lte("delay_upto", filters.to + "T23:59:59")
  if (filters.search) q = q.or(`equipment_name.ilike.%${filters.search}%,delay_desc.ilike.%${filters.search}%`)

  const from = (page - 1) * pageSize
  q = q.range(from, from + pageSize - 1)

  const { data, count } = await q
  return { data: data || [], total: count || 0 }
}

// All shops (for equipment CRUD)
export async function getAllShops() {
  const { data } = await admin.from("shops").select("*").order("shop_code" as any)
  return data || []
}

// All equipment
export async function getAllEquipment(page: number, search?: string) {
  let q = admin.from("equipment").select("*", { count: "exact" }).order("shop_code" as any)
  if (search) q = q.ilike("eqpt_name", `%${search}%`)
  const from = (page - 1) * 25
  q = q.range(from, from + 24)
  const { data, count } = await q
  return { data: data || [], total: count || 0 }
}

// All sub-equipment
export async function getAllSubEquipment(page: number, search?: string) {
  let q = admin.from("sub_equipment").select("*", { count: "exact" }).order("eqpt_code" as any)
  if (search) q = q.ilike("sub_eqpt_name", `%${search}%`)
  const from = (page - 1) * 25
  q = q.range(from, from + 24)
  const { data, count } = await q
  return { data: data || [], total: count || 0 }
}

// Users list
export async function getUsers(page: number, search?: string) {
  let q = admin.from("users").select("*", { count: "exact" }).order("employee_no" as any)
  if (search) q = q.or(`employee_no.ilike.%${search}%,name.ilike.%${search}%`)
  const from = (page - 1) * 25
  q = q.range(from, from + 24)
  const { data, count } = await q
  return { data: data || [], total: count || 0 }
}
