"use client"

import { usePathname } from "next/navigation"
import { PAGE_TITLES } from "@/lib/constants"
import { BreadcrumbNav } from "./breadcrumb-nav"
import { ThemeToggle } from "./theme-toggle"
import { UserNav } from "./user-nav"
import { Menu } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { SidebarNav } from "./sidebar-nav"

export function TopNav() {
  const pathname = usePathname()
  const pageTitle = PAGE_TITLES[pathname] || "CDAS"

  return (
    <header className="flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 lg:px-6">
      {/* Mobile menu — direct button, no nested <button> */}
      <Sheet>
        <SheetTrigger className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors lg:hidden" aria-label="Open navigation menu">
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-[240px] p-0">
          <div className="flex h-14 items-center gap-2 border-b border-border px-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            </div>
            <span className="text-sm font-heading font-semibold">CDAS</span>
          </div>
          <SidebarNav collapsed={false} />
        </SheetContent>
      </Sheet>

      {/* Page title + breadcrumbs */}
      <div className="hidden sm:block">
        <h1 className="text-base font-heading font-semibold">{pageTitle}</h1>
      </div>
      <div className="hidden md:block">
        <BreadcrumbNav />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  )
}
