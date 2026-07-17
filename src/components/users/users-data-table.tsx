"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/providers/auth-provider"
import { type ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { UserRoleBadge } from "./user-role-badge"
import { UserStatusBadge } from "./user-status-badge"
import { UserFormDialog } from "./user-form-dialog"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { createUser, updateUser, deleteUser } from "@/app/(dashboard)/users/actions"
import { toast } from "sonner"
import { formatDateTime } from "@/lib/utils"
import { getUsers } from "@/lib/server-actions"

interface UserRecord {
  id: string; employee_no: string; name: string; dept: string | null
  designation: string | null; role: string; active_status: boolean
  last_login: string | null; created_at: string
}

export function UsersManagement() {
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  if (currentUser?.role !== "sys_admin") {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Access denied.</div>
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ["users", page, search],
    queryFn: () => getUsers(page, search),
  })

  const handleSave = async (formData: any) => {
    if (editItem) await updateUser(editItem.id, formData)
    else await createUser(formData)
  }

  const columns: ColumnDef<UserRecord>[] = [
    { accessorKey: "employee_no", header: "Emp No" },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "dept", header: "Dept", cell: ({ row }) => row.original.dept || "—" },
    { accessorKey: "role", header: "Role", cell: ({ row }) => <UserRoleBadge role={row.original.role} /> },
    { accessorKey: "active_status", header: "Status", cell: ({ row }) => <UserStatusBadge active={row.original.active_status} /> },
    { accessorKey: "last_login", header: "Last Login", cell: ({ row }) => formatDateTime(row.original.last_login) },
    { id: "actions", cell: ({ row }) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => { setEditItem(row.original); setDialogOpen(true) }}><Pencil className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"
          onClick={() => setDeleteId(row.original.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    ),
    },
  ]

  return (
    <>
      <PageHeader title="User Management" description="Manage system users and roles"
        actions={
          <Button onClick={() => { setEditItem(null); setDialogOpen(true) }}><Plus className="mr-1 h-4 w-4" /> Add User</Button>
        }
      />
      <DataTable columns={columns} data={data?.data || []} total={data?.total || 0}
        page={page} pageSize={25} onPageChange={setPage}
        search={search} onSearchChange={setSearch} searchPlaceholder="Search by name or employee no..."
        loading={isLoading} error={error ? "Failed to load users" : null}
        onRetry={() => queryClient.invalidateQueries({ queryKey: ["users"] })}
      />
      <UserFormDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editItem}
        onSaved={() => { queryClient.invalidateQueries({ queryKey: ["users"] }); setDialogOpen(false) }}
        onSave={handleSave}
      />
      <ConfirmDeleteDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try { await deleteUser(deleteId); toast.success("Deactivated"); queryClient.invalidateQueries({ queryKey: ["users"] }) }
          catch { toast.error("Failed") }
          setDeleteId(null)
        }}
        title="Deactivate User" description="This will deactivate the user." />
    </>
  )
}
