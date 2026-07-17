"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { EquipmentFormDialog } from "./equipment-form-dialog"
import { deleteEquipment } from "@/app/(dashboard)/equipment/actions"
import { toast } from "sonner"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { getAllEquipment } from "@/lib/server-actions"

interface Equipment { eqpt_code: string; shop_code: string; eqpt_name: string; status: boolean }

export function EquipmentList() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<Equipment | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ["equipment-all", page, search],
    queryFn: () => getAllEquipment(page, search),
  })

  const columns: ColumnDef<Equipment>[] = [
    { accessorKey: "eqpt_code", header: "Code" },
    { accessorKey: "shop_code", header: "Shop" },
    { accessorKey: "eqpt_name", header: "Name" },
    { accessorKey: "status", header: "Status",
      cell: ({ row }) => <Badge variant={row.original.status ? "default" : "secondary"}>{row.original.status ? "Active" : "Inactive"}</Badge>
    },
    { id: "actions", cell: ({ row }) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => { setEditItem(row.original); setDialogOpen(true) }}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"
          onClick={() => setDeleteId(row.original.eqpt_code)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    ),
    },
  ]

  return (
    <>
      <PageHeader title="Equipment" description="Manage equipment by shop"
        actions={
          <Button onClick={() => { setEditItem(null); setDialogOpen(true) }}>
            <Plus className="mr-1 h-4 w-4" /> Add Equipment
          </Button>
        }
      />
      <DataTable columns={columns} data={data?.data || []} total={data?.total || 0}
        page={page} pageSize={25} onPageChange={setPage}
        search={search} onSearchChange={setSearch}
        loading={isLoading} error={error ? "Failed to load" : null}
        onRetry={() => queryClient.invalidateQueries({ queryKey: ["equipment-all"] })}
      />
      <EquipmentFormDialog open={dialogOpen} onOpenChange={setDialogOpen}
        item={editItem}
        onSaved={() => { queryClient.invalidateQueries({ queryKey: ["equipment-all"] }); setDialogOpen(false) }}
      />
      <ConfirmDeleteDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try { await deleteEquipment(deleteId); toast.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["equipment-all"] }) }
          catch { toast.error("Failed") }
          setDeleteId(null)
        }}
      />
    </>
  )
}
