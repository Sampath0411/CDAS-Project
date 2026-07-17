"use client"

import { useQuery } from "@tanstack/react-query"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { getMonthlyTrends } from "@/lib/server-actions"
import { startOfDay, parseISO, format } from "date-fns"

export function DelayAreaChart() {
  const { data } = useQuery({
    queryKey: ["chart-area"],
    queryFn: async () => {
      const trends = await getMonthlyTrends()
      // Convert monthly trends to cumulative
      let acc = 0
      return trends?.map((d: any) => {
        acc += d.count
        return { ...d, cumulative: acc }
      }) || []
    },
  })

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Area type="monotone" dataKey="cumulative" stroke="#2563eb" fill="#2563eb" fillOpacity={0.1} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
