"use client"

import { useQuery } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"
import { parseISO, getDay, getHours } from "date-fns"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const HOURS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, "0")}:00`)
const supabase = createClient()

export function DelayHeatmap() {
  const { data } = useQuery({
    queryKey: ["chart-heatmap"],
    queryFn: async () => {
      const { data } = await supabase.from("delay_data").select("delay_from")
      if (!data) return []
      const grid: Record<string, number> = {}
      data.forEach((d) => {
        const dt = parseISO(d.delay_from)
        const key = `${getDay(dt)}-${getHours(dt)}`
        grid[key] = (grid[key] || 0) + 1
      })
      return grid
    },
  })

  const maxVal = Math.max(...Object.values(data || {}), 1)

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex gap-0.5">
        <div className="w-10 shrink-0" />
        {HOURS.filter((_, i) => i % 3 === 0).map((h) => (
          <div key={h} className="w-8 shrink-0 text-[10px] text-muted-foreground text-center">{h}</div>
        ))}
      </div>
      {DAYS.map((day, di) => (
        <div key={day} className="flex items-center gap-0.5 mt-0.5">
          <div className="w-10 shrink-0 text-[10px] text-muted-foreground">{day}</div>
          {Array.from({ length: 24 }, (_, hi) => {
            const count = (data as Record<string, number>)?.[`${di}-${hi}`] || 0
            const intensity = count / maxVal
            const bg = count === 0
              ? "bg-muted/20"
              : intensity > 0.7
                ? "bg-primary"
                : intensity > 0.4
                  ? "bg-primary/60"
                  : "bg-primary/30"
            return (
              <div
                key={hi}
                className={`h-8 w-8 rounded-sm ${bg} transition-colors`}
                title={`${day} ${HOURS[hi]}: ${count} delays`}
              />
            )
          })}
        </div>
      ))}
      <p className="text-xs text-muted-foreground mt-2 text-center">
        Day of week × Hour of day — darker = more delays
      </p>
    </div>
  )
}
