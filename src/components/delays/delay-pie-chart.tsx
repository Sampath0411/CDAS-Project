"use client"

import { useQuery } from "@tanstack/react-query"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { getAgencyDistribution } from "@/lib/server-actions"

const COLORS = ["#2563eb", "#06b6d4", "#f97316", "#22c55e"]

export function DelayPieChart() {
  const { data } = useQuery({
    queryKey: ["chart-pie"],
    queryFn: () => getAgencyDistribution(),
  })

  return (
    <ResponsiveContainer width="100%" height={350}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="agency" cx="50%" cy="50%" outerRadius={120}
          label={({ payload, percent }: any) => `${payload?.agency || ''} ${(percent || 0).toFixed(0)}%`}
          isAnimationActive={false}>
          {data?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
