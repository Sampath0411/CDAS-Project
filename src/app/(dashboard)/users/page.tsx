import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { UsersManagement } from "@/components/users/users-data-table"

export const metadata: Metadata = {
  title: "User Management — CDAS",
}

export default function UsersPage() {
  return (
    <PageTransition>
      <UsersManagement />
    </PageTransition>
  )
}
