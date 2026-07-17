"use client"

import { GlassCard } from "@/components/shared/glass-card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"

const STORAGE_KEY = "cdas-notification-settings"

const defaults = { emailAlerts: true, pushAlerts: false, digestWeekly: false }

function loadSettings(): typeof defaults {
  if (typeof window === "undefined") return defaults
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? { ...defaults, ...JSON.parse(stored) } : defaults
  } catch { return defaults }
}

export function NotificationSettings() {
  const [settings, setSettings] = useState(loadSettings)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  return (
    <GlassCard className="max-w-lg p-6">
      <h3 className="text-sm font-medium mb-4">Notifications</h3>
      <div className="space-y-4">
        {[
          { key: "emailAlerts", label: "Email Alerts", desc: "Receive delay notifications via email" },
          { key: "pushAlerts", label: "Push Notifications", desc: "Browser push notifications for critical delays" },
          { key: "digestWeekly", label: "Weekly Digest", desc: "Weekly delay analysis summary" },
        ].map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">{label}</Label>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
            <Switch
              checked={settings[key as keyof typeof settings]}
              onCheckedChange={(v) => setSettings((s) => ({ ...s, [key]: v }))}
            />
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
