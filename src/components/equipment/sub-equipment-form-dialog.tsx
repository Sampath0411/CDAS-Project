"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { subEquipmentSchema, type SubEquipmentInput } from "@/lib/validations/equipment"
import { createSubEquipment, updateSubEquipment } from "@/app/(dashboard)/equipment/actions"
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
  item: { sub_eqpt_code: string; eqpt_code: string; sub_eqpt_name: string; status: boolean } | null
  onSaved: () => void
}

export function SubEquipmentFormDialog({ open, onOpenChange, item, onSaved }: Props) {
  const [equipment, setEquipment] = useState<{ eqpt_code: string; eqpt_name: string }[]>([])
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<SubEquipmentInput>({ resolver: zodResolver(subEquipmentSchema) })

  const status = watch("status")

  useEffect(() => {
    if (!open) return
    supabase.from("equipment").select("eqpt_code, eqpt_name").eq("status", true).order("eqpt_code").then(({ data }) => setEquipment(data || []))
    if (item) {
      setValue("sub_eqpt_code", item.sub_eqpt_code)
      setValue("eqpt_code", item.eqpt_code)
      setValue("sub_eqpt_name", item.sub_eqpt_name)
      setValue("status", item.status)
    } else reset({ status: true })
  }, [item, reset, setValue, open])

  const onSubmit = async (data: SubEquipmentInput) => {
    try {
      if (item) { await updateSubEquipment(item.sub_eqpt_code, data); toast.success("Updated") }
      else { await createSubEquipment(data); toast.success("Created") }
      onSaved()
    } catch (e: any) { toast.error(e.message || "Failed") }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{item ? "Edit Sub Equipment" : "Add Sub Equipment"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Equipment</Label>
            <Select value={watch("eqpt_code") || ""} onValueChange={(v) => setValue("eqpt_code", v ?? "")}>
              <SelectTrigger><SelectValue placeholder="Select equipment" /></SelectTrigger>
              <SelectContent>
                {equipment.map((e) => <SelectItem key={e.eqpt_code} value={e.eqpt_code}>{e.eqpt_code} - {e.eqpt_name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sub_eqpt_code">Sub Equipment Code</Label>
            <Input id="sub_eqpt_code" {...register("sub_eqpt_code")} disabled={!!item} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sub_eqpt_name">Name</Label>
            <Input id="sub_eqpt_name" {...register("sub_eqpt_name")} />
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
