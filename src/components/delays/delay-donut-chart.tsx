"use client"

import { useQuery } from "@tanstack/react-query"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { getTopEquipment } from "@/lib/server-actions"

const COLORS = ["#2563eb", "#06b6d4", "#f97316", "#22c55e", "#8b5cf6", "#ec4899"]

export function DelayDonutChart() {
  const { data } = useQuery({
    queryKey: ["chart-donut"],
    queryFn: () => getTopEquipment(),
  })

  return (
    <ResponsiveContainer width="100%" height={350}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="equipment_name" cx="50%" cy="50%" innerRadius={60} outerRadius={120}
          label={({ payload, percent }: any) => `${payload?.equipment_name || ''} (${(percent || 0).toFixed(0)}%)`}
          isAnimationActive={false}>
          {data?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
