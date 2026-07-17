import {
  LayoutDashboard,
  ClipboardList,
  FileBarChart,
  Wrench,
  Users,
  UserCircle,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react"

export const AGENCIES = ["Operations", "Mechanical", "Electrical", "Shutdown"] as const
export type Agency = (typeof AGENCIES)[number]

export const ROLES = ["sys_admin", "dept_admin", "dept_user", "ppm_admin", "ppm_user"] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  sys_admin: "System Admin",
  dept_admin: "Department Admin",
  dept_user: "Department User",
  ppm_admin: "PPM Admin",
  ppm_user: "PPM User",
}

export const DELAY_STATUSES = ["active", "reviewed", "archived"] as const
export type DelayStatus = (typeof DELAY_STATUSES)[number]

export const ACTIVE_STATUSES = ["active", "inactive"] as const
export type ActiveStatus = (typeof ACTIVE_STATUSES)[number]

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  roles?: Role[]
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Delay Entry", href: "/delay-entry", icon: ClipboardList },
  { title: "Delay Reports", href: "/delay-reports", icon: FileBarChart },
  { title: "Equipment Master", href: "/equipment", icon: Wrench },
  {
    title: "User Management",
    href: "/users",
    icon: Users,
    roles: ["sys_admin"],
  },
  { title: "Profile", href: "/profile", icon: UserCircle },
  { title: "Settings", href: "/settings", icon: Settings },
]

export const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/delay-entry": "Delay Entry",
  "/delay-reports": "Delay Reports",
  "/equipment": "Equipment Master",
  "/users": "User Management",
  "/profile": "Profile",
  "/settings": "Settings",
}
