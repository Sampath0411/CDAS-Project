"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { shopSchema, type ShopInput } from "@/lib/validations/equipment"
import { createShop, updateShop } from "@/app/(dashboard)/equipment/actions"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: { shop_code: string; shop_desc: string; status: boolean } | null
  onSaved: () => void
}

export function ShopFormDialog({ open, onOpenChange, item, onSaved }: Props) {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<ShopInput>({ resolver: zodResolver(shopSchema) })

  const status = watch("status")

  useEffect(() => {
    if (item) {
      setValue("shop_code", item.shop_code)
      setValue("shop_desc", item.shop_desc)
      setValue("status", item.status)
    } else {
      reset({ status: true })
    }
  }, [item, reset, setValue, open])

  const onSubmit = async (data: ShopInput) => {
    try {
      if (item) {
        await updateShop(item.shop_code, data)
        toast.success("Shop updated")
      } else {
        await createShop(data)
        toast.success("Shop created")
      }
      onSaved()
    } catch (e: any) {
      toast.error(e.message || "Failed to save")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? "Edit Shop" : "Add Shop"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shop_code">Shop Code</Label>
            <Input id="shop_code" {...register("shop_code")} disabled={!!item} />
            {errors.shop_code && <p className="text-xs text-destructive">{String(errors.shop_code.message || "")}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="shop_desc">Description</Label>
            <Input id="shop_desc" {...register("shop_desc")} />
            {errors.shop_desc && <p className="text-xs text-destructive">{String(errors.shop_desc.message || "")}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={status} onCheckedChange={(v) => setValue("status", v)} id="status" />
            <Label htmlFor="status">Active</Label>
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
