"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { equipmentSchema, type EquipmentInput } from "@/lib/validations/equipment"
import { createEquipment, updateEquipment } from "@/app/(dashboard)/equipment/actions"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const supabase = createClient()

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: { eqpt_code: string; shop_code: string; eqpt_name: string; status: boolean } | null
  onSaved: () => void
}

export function EquipmentFormDialog({ open, onOpenChange, item, onSaved }: Props) {
  const [shops, setShops] = useState<{ shop_code: string; shop_desc: string }[]>([])
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<EquipmentInput>({ resolver: zodResolver(equipmentSchema) })

  const status = watch("status")

  useEffect(() => {
    if (!open) return
    supabase.from("shops").select("shop_code, shop_desc").eq("status", true).order("shop_code").then(({ data }) => setShops(data || []))
    if (item) {
      setValue("eqpt_code", item.eqpt_code)
      setValue("shop_code", item.shop_code)
      setValue("eqpt_name", item.eqpt_name)
      setValue("status", item.status)
    } else reset({ status: true })
  }, [item, reset, setValue, open])

  const onSubmit = async (data: EquipmentInput) => {
    try {
      if (item) { await updateEquipment(item.eqpt_code, data); toast.success("Updated") }
      else { await createEquipment(data); toast.success("Created") }
      onSaved()
    } catch (e: any) { toast.error(e.message || "Failed") }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{item ? "Edit Equipment" : "Add Equipment"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Shop</Label>
            <Select value={watch("shop_code") || ""} onValueChange={(v) => setValue("shop_code", v ?? "")}>
              <SelectTrigger><SelectValue placeholder="Select shop" /></SelectTrigger>
              <SelectContent>
                {shops.map((s) => <SelectItem key={s.shop_code} value={s.shop_code}>{s.shop_code} - {s.shop_desc}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="eqpt_code">Equipment Code</Label>
            <Input id="eqpt_code" {...register("eqpt_code")} disabled={!!item} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="eqpt_name">Name</Label>
            <Input id="eqpt_name" {...register("eqpt_name")} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={status} onCheckedChange={(v) => setValue("status", v)} />
            <Label>Active</Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{item ? "Update" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
