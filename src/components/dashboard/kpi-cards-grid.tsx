"use client"

import { useQuery } from "@tanstack/react-query"
import { Clock, AlertTriangle, CalendarDays, Wrench } from "lucide-react"
import { KpiCard } from "./kpi-card"
import { DashboardSkeleton } from "./dashboard-skeleton"
import { getDashboardKpi } from "@/lib/server-actions"

export function KpiCardsGrid() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-kpi"],
    queryFn: () => getDashboardKpi(),
    refetchInterval: 60_000,
  })

  if (isLoading) return <DashboardSkeleton />

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard title="Delays Today" value={data?.todayCount || 0} icon={Clock}
        description="Equipment delays recorded today" />
      <KpiCard title="Active Delays" value={data?.activeCount || 0} icon={AlertTriangle}
        description="Currently unresolved delays" />
      <KpiCard title="Monthly Delays" value={data?.monthlyCount || 0} icon={CalendarDays}
        description="Delays this month" />
      <KpiCard title="Equipment Covered" value={data?.equipCount || 0} icon={Wrench}
        description="Unique equipment tracked" />
    </div>
  )
}
