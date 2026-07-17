"use client"

import { useQuery } from "@tanstack/react-query"
import { GlassCard } from "@/components/shared/glass-card"
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { getDepartmentDistribution } from "@/lib/server-actions"

export function DepartmentDistributionBar() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-dept"],
    queryFn: () => getDepartmentDistribution(),
  })

  if (isLoading) return <Skeleton className="h-64 w-full rounded-lg" />
  if (!data?.length) return null

  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4">Department-wise Delays (Top 10)</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="shop_desc" tick={{ fontSize: 10 }} width={100} />
          <Tooltip />
          <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
