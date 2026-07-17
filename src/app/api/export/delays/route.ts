import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const shop = searchParams.get("shop")
  const agency = searchParams.get("agency")
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  const supabase = createAdminClient()
  let q = supabase.from("delay_data").select("*").order("timestamp", { ascending: false })

  if (shop) q = q.eq("shop_code", shop)
  if (agency) q = q.eq("agency", agency)
  if (from) q = q.gte("delay_from", from)
  if (to) q = q.lte("delay_from", to + "T23:59:59")

  const { data } = await q
  if (!data) return new NextResponse("No data", { status: 404 })

  const headers = ["Shop", "Equipment", "Sub Equipment", "Agency", "Delay From", "Delay Upto", "Duration (hrs)", "Description", "Status"]
  const rows = data.map((d: any) => [
    d.shop_desc,
    d.equipment_name,
    d.sub_equipment_name || "",
    d.agency,
    d.delay_from,
    d.delay_upto,
    d.delay_duration,
    `"${(d.delay_desc || "").replace(/"/g, '""')}"`,
    d.status,
  ])

  const csv = [headers.join(","), ...rows.map((r: string[]) => r.join(","))].join("\n")

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="delay-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
