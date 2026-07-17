"use client"

import { useQuery } from "@tanstack/react-query"
import { GlassCard } from "@/components/shared/glass-card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { formatDateTime, formatDuration } from "@/lib/utils"
import { Clock } from "lucide-react"
import { getRecentEntries } from "@/lib/server-actions"

export function RecentEntriesTable() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-recent"],
    queryFn: () => getRecentEntries(),
  })

  if (isLoading) return <Skeleton className="h-48 w-full rounded-lg" />

  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
        <Clock className="h-4 w-4" /> Recent Delay Entries
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">Shop</th>
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">Equipment</th>
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">Agency</th>
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">Duration</th>
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">When</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((d: any) => (
              <tr key={d.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="py-2 px-2">{d.shop_desc || d.shop_code}</td>
                <td className="py-2 px-2 font-medium">{d.equipment_name}</td>
                <td className="py-2 px-2">
                  <Badge variant="outline" className="text-xs">{d.agency}</Badge>
                </td>
                <td className="py-2 px-2">{formatDuration(d.delay_duration)}</td>
                <td className="py-2 px-2 text-muted-foreground">{formatDateTime(d.timestamp)}</td>
              </tr>
            ))}
            {(!data || data.length === 0) && (
              <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No entries yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
