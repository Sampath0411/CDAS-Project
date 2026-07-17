import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { PageHeader } from "@/components/shared/page-header"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { NotificationSettings } from "@/components/settings/notification-settings"

export const metadata: Metadata = {
  title: "Settings — CDAS",
}

export default function SettingsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader title="Settings" description="Customize your experience" />
        <ThemeSettings />
        <NotificationSettings />
      </div>
    </PageTransition>
  )
}
