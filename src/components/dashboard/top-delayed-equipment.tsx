"use client"

import { useQuery } from "@tanstack/react-query"
import { GlassCard } from "@/components/shared/glass-card"
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { getTopEquipment } from "@/lib/server-actions"

export function TopDelayedEquipment() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-top-eqpt"],
    queryFn: () => getTopEquipment(),
  })

  if (isLoading) return <Skeleton className="h-64 w-full rounded-lg" />
  if (!data?.length) return null

  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4">Top Delayed Equipment</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="equipment_name" tick={{ fontSize: 10 }} width={120} />
          <Tooltip />
          <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
