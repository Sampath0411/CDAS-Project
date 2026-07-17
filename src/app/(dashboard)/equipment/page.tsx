import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { EquipmentTabs } from "@/components/equipment/equipment-tabs"

export const metadata: Metadata = {
  title: "Equipment Master — CDAS",
}

export default function EquipmentPage() {
  return (
    <PageTransition>
      <EquipmentTabs />
    </PageTransition>
  )
}
