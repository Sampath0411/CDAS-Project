"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ShopFormDialog } from "./shop-form-dialog"
import { deleteShop } from "@/app/(dashboard)/equipment/actions"
import { toast } from "sonner"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { getAllShops } from "@/lib/server-actions"

interface Shop { shop_code: string; shop_desc: string; status: boolean }

export function ShopList() {
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<Shop | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ["shops"],
    queryFn: () => getAllShops(),
  })

  const filtered = data?.filter((s: Shop) =>
    !search || s.shop_desc.toLowerCase().includes(search.toLowerCase()) || s.shop_code.includes(search)
  ) || []

  const columns: ColumnDef<Shop>[] = [
    { accessorKey: "shop_code", header: "Code" },
    { accessorKey: "shop_desc", header: "Description" },
    {
      accessorKey: "status", header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.status ? "default" : "secondary"}>
          {row.original.status ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7"
            onClick={() => { setEditItem(row.original); setDialogOpen(true) }}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"
            onClick={() => setDeleteId(row.original.shop_code)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Shops" description="Manage shop codes and descriptions"
        actions={
          <Button onClick={() => { setEditItem(null); setDialogOpen(true) }}>
            <Plus className="mr-1 h-4 w-4" /> Add Shop
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={filtered}
        total={filtered.length}
        page={1}
        pageSize={100}
        onPageChange={() => {}}
        search={search}
        onSearchChange={setSearch}
        loading={isLoading}
      />
      <ShopFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editItem}
        onSaved={() => { queryClient.invalidateQueries({ queryKey: ["shops"] }); setDialogOpen(false) }}
      />
      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try { await deleteShop(deleteId); toast.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["shops"] }) }
          catch { toast.error("Failed") }
          setDeleteId(null)
        }}
      />
    </>
  )
}
