import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import type { HTMLAttributes } from "react"

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
}

export function GlassCard({ className, children, hover = true, ...props }: GlassCardProps) {
  return (
    <Card
      className={cn(
        "glass border-border/50 transition-all duration-300",
        hover && "hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5",
        className
      )}
      {...props}
    >
      {children}
    </Card>
  )
}
