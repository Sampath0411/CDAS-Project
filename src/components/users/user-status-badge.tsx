import { Badge } from "@/components/ui/badge"

export function UserStatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "default" : "secondary"} className={active ? "bg-green-500/10 text-green-500" : ""}>
      {active ? "Active" : "Inactive"}
    </Badge>
  )
}
