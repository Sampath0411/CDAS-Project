"use client"

import { useQuery } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { formatDateTime, formatDuration } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { getDelays } from "@/lib/server-actions"

export function DelayTable() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const page = Number(params.get("page")) || 1
  const shop = params.get("shop") || ""
  const agency = params.get("agency") || ""
  const from = params.get("from") || ""
  const to = params.get("to") || ""
  const search = params.get("search") || ""

  const { data, isLoading, error } = useQuery({
    queryKey: ["delays", page, shop, agency, from, to, search],
    queryFn: () => getDelays(page, 25, { shop, agency, from, to, search }),
  })

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(params.toString())
    if (value) p.set(key, value)
    else p.delete(key)
    router.push(`${pathname}?${p.toString()}`)
  }

  const columns: ColumnDef<any>[] = [
    { accessorKey: "shop_desc", header: "Shop" },
    { accessorKey: "equipment_name", header: "Equipment" },
    { accessorKey: "agency", header: "Agency",
      cell: ({ row }) => <Badge variant="outline" className="text-xs">{row.original.agency}</Badge>
    },
    { accessorKey: "delay_from", header: "From",
      cell: ({ row }) => formatDateTime(row.original.delay_from)
    },
    { accessorKey: "delay_upto", header: "To",
      cell: ({ row }) => formatDateTime(row.original.delay_upto)
    },
    { accessorKey: "delay_duration", header: "Duration",
      cell: ({ row }) => formatDuration(row.original.delay_duration)
    },
    { accessorKey: "delay_desc", header: "Description",
      cell: ({ row }) => row.original.delay_desc?.slice(0, 60) || "—"
    },
  ]

  const handleExport = () => {
    if (!data?.data) return
    const csv = [
      ["Shop", "Equipment", "Agency", "From", "To", "Duration (hrs)", "Description"].join(","),
      ...data.data.map((d: any) =>
        [d.shop_desc, d.equipment_name, d.agency, d.delay_from, d.delay_upto, d.delay_duration, `"${(d.delay_desc || "").replace(/"/g, '""')}"`].join(",")
      ),
    ].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `delay-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <DataTable
      columns={columns}
      data={data?.data || []}
      total={data?.total || 0}
      page={page}
      pageSize={25}
      onPageChange={(p) => setParam("page", String(p))}
      search={params.get("search") || ""}
      onSearchChange={(s) => setParam("search", s)}
      searchPlaceholder="Search by equipment, description..."
      loading={isLoading}
      error={error ? "Failed to load delays" : null}
      toolbar={
        <Button variant="outline" size="sm" onClick={handleExport} className="gap-1">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      }
    />
  )
}
