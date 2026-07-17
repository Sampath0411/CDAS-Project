"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShopList } from "./shop-list"
import { EquipmentList } from "./equipment-list"
import { SubEquipmentList } from "./sub-equipment-list"

export function EquipmentTabs() {
  return (
    <Tabs defaultValue="shops">
      <TabsList>
        <TabsTrigger value="shops">Shops</TabsTrigger>
        <TabsTrigger value="equipment">Equipment</TabsTrigger>
        <TabsTrigger value="sub-equipment">Sub Equipment</TabsTrigger>
      </TabsList>
      <TabsContent value="shops" className="mt-4">
        <ShopList />
      </TabsContent>
      <TabsContent value="equipment" className="mt-4">
        <EquipmentList />
      </TabsContent>
      <TabsContent value="sub-equipment" className="mt-4">
        <SubEquipmentList />
      </TabsContent>
    </Tabs>
  )
}
