"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { delayEntrySchema, type DelayEntryInput } from "@/lib/validations/delay"

export async function createDelay(data: DelayEntryInput) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const parsed = delayEntrySchema.parse(data)

  // Get shop description
  const { data: shop } = await supabase
    .from("shops").select("shop_desc").eq("shop_code", parsed.shop_code).single()

  const admin = createAdminClient()
  const { error } = await admin.from("delay_data").insert({
    shop_code: parsed.shop_code,
    shop_desc: shop?.shop_desc || parsed.shop_code,
    equipment_name: parsed.equipment_name,
    sub_equipment_name: parsed.sub_equipment_name || null,
    agency: parsed.agency,
    delay_from: parsed.delay_from,
    delay_upto: parsed.delay_upto,
    delay_desc: parsed.delay_desc || null,
    user_entered: user.id,
  })

  if (error) throw new Error(error.message)
  revalidatePath("/delay-entry")
  revalidatePath("/dashboard")
  revalidatePath("/delay-reports")
}
