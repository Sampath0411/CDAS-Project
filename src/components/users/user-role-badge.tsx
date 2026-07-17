import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS, type Role } from "@/lib/constants"

const ROLE_COLORS: Record<string, string> = {
  sys_admin: "bg-red-500/10 text-red-500 hover:bg-red-500/20",
  dept_admin: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
  dept_user: "bg-green-500/10 text-green-500 hover:bg-green-500/20",
  ppm_admin: "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20",
  ppm_user: "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20",
}

export function UserRoleBadge({ role }: { role: string }) {
  return (
    <Badge variant="outline" className={ROLE_COLORS[role] || ""}>
      {ROLE_LABELS[role as Role] || role}
    </Badge>
  )
}
