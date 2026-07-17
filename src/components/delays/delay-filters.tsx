"use client"

import { useQuery } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { AGENCIES } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { RotateCcw, Search } from "lucide-react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { useCallback } from "react"

const supabase = createClient()

export function DelayFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const shop = params.get("shop") || ""
  const agency = params.get("agency") || ""
  const fromDate = params.get("from") || ""
  const toDate = params.get("to") || ""
  const status = params.get("status") || ""
  const search = params.get("search") || ""

  const { data: shops } = useQuery({
    queryKey: ["shops-active"],
    queryFn: async () => {
      const { data } = await supabase.from("shops").select("shop_code, shop_desc").eq("status", true).order("shop_code")
      return data || []
    },
  })

  const setParam = useCallback((key: string, value: string) => {
    const p = new URLSearchParams(params.toString())
    if (value) p.set(key, value)
    else p.delete(key)
    p.set("page", "1")
    router.push(`${pathname}?${p.toString()}`)
  }, [params, router, pathname])

  const clearFilters = () => router.push(pathname)

  return (
    <div className="rounded-lg border border-border p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium flex items-center gap-2">
          <Search className="h-4 w-4" /> Filters
        </h3>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 gap-1">
          <RotateCcw className="h-3 w-3" /> Reset
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Label className="text-xs">Shop</Label>
          <Select value={shop} onValueChange={(v) => setParam("shop", v === "all" ? "" : (v ?? ""))}>
            <SelectTrigger className="h-9"><SelectValue placeholder="All Shops" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Shops</SelectItem>
              {shops?.map((s) => <SelectItem key={s.shop_code} value={s.shop_code}>{s.shop_desc}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Agency</Label>
          <Select value={agency} onValueChange={(v) => setParam("agency", v === "all" ? "" : (v ?? ""))}>
            <SelectTrigger className="h-9"><SelectValue placeholder="All Agencies" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Agencies</SelectItem>
              {AGENCIES.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">From Date</Label>
          <Input type="date" value={fromDate} onChange={(e) => setParam("from", e.target.value)} className="h-9" />
        </div>
        <div>
          <Label className="text-xs">To Date</Label>
          <Input type="date" value={toDate} onChange={(e) => setParam("to", e.target.value)} className="h-9" />
        </div>
      </div>
    </div>
  )
}
