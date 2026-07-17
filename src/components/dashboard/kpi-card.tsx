import { GlassCard } from "@/components/shared/glass-card"
import { AnimatedCounter } from "@/components/shared/animated-counter"
import type { LucideIcon } from "lucide-react"

interface KpiCardProps {
  title: string
  value: number
  icon: LucideIcon
  description?: string
  suffix?: string
}

export function KpiCard({ title, value, icon: Icon, description, suffix }: KpiCardProps) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-heading font-bold tracking-tight">
            <AnimatedCounter value={value} />
            {suffix && <span className="text-lg text-muted-foreground ml-1">{suffix}</span>}
          </p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </GlassCard>
  )
}
