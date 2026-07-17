"use client"

import { useTheme } from "next-themes"
import { GlassCard } from "@/components/shared/glass-card"
import { Sun, Moon, Monitor } from "lucide-react"

export function ThemeSettings() {
  const { theme, setTheme } = useTheme()

  const items = [
    { value: "light", icon: Sun, label: "Light" },
    { value: "dark", icon: Moon, label: "Dark" },
    { value: "system", icon: Monitor, label: "System" },
  ]

  return (
    <GlassCard className="max-w-lg p-6">
      <h3 className="text-sm font-medium mb-4">Theme Preference</h3>
      <div className="grid grid-cols-3 gap-3">
        {items.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            className={`flex flex-col items-center gap-2 rounded-lg border p-4 cursor-pointer transition-colors hover:bg-accent ${
              theme === value ? "border-primary" : "border-border"
            }`}
          >
            <Icon className="h-6 w-6" />
            <span className="text-sm">{label}</span>
          </button>
        ))}
      </div>
    </GlassCard>
  )
}
