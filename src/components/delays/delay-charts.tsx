"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GlassCard } from "@/components/shared/glass-card"
import { DelayLineChart } from "./delay-line-chart"
import { DelayBarChart } from "./delay-bar-chart"
import { DelayPieChart } from "./delay-pie-chart"
import { DelayAreaChart } from "./delay-area-chart"
import { DelayDonutChart } from "./delay-donut-chart"
import { DelayHeatmap } from "./delay-heatmap"

export function DelayCharts() {
  return (
    <GlassCard className="p-5">
      <h3 className="text-sm font-medium mb-4">Charts</h3>
      <Tabs defaultValue="line">
        <TabsList className="mb-4">
          <TabsTrigger value="line">Line</TabsTrigger>
          <TabsTrigger value="bar">Bar</TabsTrigger>
          <TabsTrigger value="pie">Pie</TabsTrigger>
          <TabsTrigger value="area">Area</TabsTrigger>
          <TabsTrigger value="donut">Donut</TabsTrigger>
          <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
        </TabsList>
        <TabsContent value="line"><DelayLineChart /></TabsContent>
        <TabsContent value="bar"><DelayBarChart /></TabsContent>
        <TabsContent value="pie"><DelayPieChart /></TabsContent>
        <TabsContent value="area"><DelayAreaChart /></TabsContent>
        <TabsContent value="donut"><DelayDonutChart /></TabsContent>
        <TabsContent value="heatmap"><DelayHeatmap /></TabsContent>
      </Tabs>
    </GlassCard>
  )
}
