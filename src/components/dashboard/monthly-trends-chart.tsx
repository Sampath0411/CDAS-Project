"use client"

import { useQuery } from "@tanstack/react-query"
import { GlassCard } from "@/components/shared/glass-card"
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { getMonthlyTrends } from "@/lib/server-actions"

export function MonthlyTrendsChart() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-monthly"],
    queryFn: () => getMonthlyTrends(),
  })

  if (isLoading) return <Skeleton className="h-64 w-full rounded-lg" />

  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4">Monthly Delay Trends</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2}
            dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
