"use client"

import { useQuery } from "@tanstack/react-query"
import { GlassCard } from "@/components/shared/glass-card"
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { getAgencyDistribution } from "@/lib/server-actions"

const COLORS = ["#2563eb", "#06b6d4", "#f97316", "#22c55e"]

export function AgencyDistributionChart() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-agency"],
    queryFn: () => getAgencyDistribution(),
  })

  if (isLoading) return <Skeleton className="h-64 w-full rounded-lg" />

  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4">Agency Distribution</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="agency" cx="50%" cy="50%" outerRadius={80}
            label={({ payload, percent }: any) => `${payload?.agency || ''} ${Math.round((percent || 0) * 100)}%`}
            isAnimationActive={false}>
            {data?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
