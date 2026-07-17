import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { KpiCardsGrid } from "@/components/dashboard/kpi-cards-grid"
import { AgencyDistributionChart } from "@/components/dashboard/agency-distribution-chart"
import { DepartmentDistributionBar } from "@/components/dashboard/department-distribution-bar"
import { TopDelayedEquipment } from "@/components/dashboard/top-delayed-equipment"
import { MonthlyTrendsChart } from "@/components/dashboard/monthly-trends-chart"
import { RecentEntriesTable } from "@/components/dashboard/recent-entries-table"

export const metadata: Metadata = {
  title: "Dashboard — CDAS",
}

export default function DashboardPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <KpiCardsGrid />
        <div className="grid gap-4 md:grid-cols-2">
          <AgencyDistributionChart />
          <DepartmentDistributionBar />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <MonthlyTrendsChart />
          <TopDelayedEquipment />
        </div>
        <RecentEntriesTable />
      </div>
    </PageTransition>
  )
}
