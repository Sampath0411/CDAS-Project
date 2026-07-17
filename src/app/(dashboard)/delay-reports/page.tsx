import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { PageHeader } from "@/components/shared/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DelayFilters } from "@/components/delays/delay-filters"
import { DelayTable } from "@/components/delays/delay-table"
import { DelayCharts } from "@/components/delays/delay-charts"

export const metadata: Metadata = {
  title: "Delay Reports — CDAS",
}

export default function DelayReportsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader title="Delay Reports" description="Analyze and export equipment delay data" />
        <DelayFilters />
        <Tabs defaultValue="table">
          <TabsList>
            <TabsTrigger value="table">Table</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
          </TabsList>
          <TabsContent value="table" className="mt-4">
            <DelayTable />
          </TabsContent>
          <TabsContent value="charts" className="mt-4">
            <DelayCharts />
          </TabsContent>
        </Tabs>
      </div>
    </PageTransition>
  )
}
