"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "color-mix(in srgb, var(--popover) 100%, white 2%)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "hsl(217 33% 25%)",
          "--border-radius": "var(--radius)",
          "--shadow":
            "0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px hsl(217 33% 20%)",
          "--success-bg": "hsl(143 60% 10%)",
          "--success-border": "hsl(143 60% 25%)",
          "--success-text": "hsl(143 60% 80%)",
          "--error-bg": "hsl(24 95% 8%)",
          "--error-border": "hsl(24 95% 25%)",
          "--error-text": "hsl(24 95% 85%)",
          "--warning-bg": "hsl(38 92% 8%)",
          "--warning-border": "hsl(38 92% 25%)",
          "--warning-text": "hsl(38 92% 80%)",
          "--info-bg": "hsl(221 83% 8%)",
          "--info-border": "hsl(221 83% 25%)",
          "--info-text": "hsl(221 83% 80%)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "!border !shadow-lg",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
