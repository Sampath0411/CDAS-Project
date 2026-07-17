"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { SubEquipmentFormDialog } from "./sub-equipment-form-dialog"
import { deleteSubEquipment } from "@/app/(dashboard)/equipment/actions"
import { toast } from "sonner"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { getAllSubEquipment } from "@/lib/server-actions"

interface SubEqpt { sub_eqpt_code: string; eqpt_code: string; sub_eqpt_name: string; status: boolean }

export function SubEquipmentList() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<SubEqpt | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ["sub-equipment-all", page, search],
    queryFn: () => getAllSubEquipment(page, search),
  })

  const columns: ColumnDef<SubEqpt>[] = [
    { accessorKey: "sub_eqpt_code", header: "Code" },
    { accessorKey: "eqpt_code", header: "Equipment" },
    { accessorKey: "sub_eqpt_name", header: "Name" },
    { accessorKey: "status", header: "Status",
      cell: ({ row }) => <Badge variant={row.original.status ? "default" : "secondary"}>{row.original.status ? "Active" : "Inactive"}</Badge>
    },
    { id: "actions", cell: ({ row }) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => { setEditItem(row.original); setDialogOpen(true) }}><Pencil className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"
          onClick={() => setDeleteId(row.original.sub_eqpt_code)}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    ),
    },
  ]

  return (
    <>
      <PageHeader title="Sub Equipment" description="Manage sub-equipment details"
        actions={
          <Button onClick={() => { setEditItem(null); setDialogOpen(true) }}><Plus className="mr-1 h-4 w-4" /> Add Sub Equipment</Button>
        }
      />
      <DataTable columns={columns} data={data?.data || []} total={data?.total || 0}
        page={page} pageSize={25} onPageChange={setPage}
        search={search} onSearchChange={setSearch} loading={isLoading}
        error={error ? "Failed to load" : null}
        onRetry={() => queryClient.invalidateQueries({ queryKey: ["sub-equipment-all"] })}
      />
      <SubEquipmentFormDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editItem}
        onSaved={() => { queryClient.invalidateQueries({ queryKey: ["sub-equipment-all"] }); setDialogOpen(false) }}
      />
      <ConfirmDeleteDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try { await deleteSubEquipment(deleteId); toast.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["sub-equipment-all"] }) }
          catch { toast.error("Failed") }
          setDeleteId(null)
        }}
      />
    </>
  )
}
