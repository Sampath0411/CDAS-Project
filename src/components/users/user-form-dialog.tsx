"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createUserSchema, updateUserSchema, type CreateUserInput, type UpdateUserInput } from "@/lib/validations/user"
import { ROLES, ROLE_LABELS } from "@/lib/constants"
import { toast } from "sonner"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface UserFormData {
  id?: string
  employee_no?: string
  name: string
  dept?: string | null
  designation?: string | null
  role: string
  active_status?: boolean
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: UserFormData | null
  onSaved: () => void
  onSave: (data: any) => Promise<void>
}

export function UserFormDialog({ open, onOpenChange, item, onSaved, onSave }: Props) {
  const isEdit = !!item
  const schema = isEdit ? updateUserSchema : createUserSchema

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<any>({ resolver: zodResolver(schema) })

  const active_status = watch("active_status")

  useEffect(() => {
    if (item) {
      setValue("name", item.name)
      setValue("dept", item.dept || "")
      setValue("designation", item.designation || "")
      setValue("role", item.role)
      setValue("active_status", item.active_status ?? true)
    } else {
      reset({ role: "dept_user", active_status: true })
    }
  }, [item, reset, setValue, open])

  const onSubmit = async (data: any) => {
    try {
      await onSave(data)
      toast.success(isEdit ? "User updated" : "User created")
      onSaved()
    } catch (e: any) {
      toast.error(e.message || "Failed to save")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{isEdit ? "Edit User" : "Add User"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="employee_no">Employee No</Label>
              <Input id="employee_no" {...register("employee_no")} />
              {errors.employee_no && <p className="text-xs text-destructive">{String(errors.employee_no.message || "")}</p>}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="dept">Department</Label>
              <Input id="dept" {...register("dept")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Input id="designation" {...register("designation")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={watch("role") || ""} onValueChange={(v) => setValue("role", v ?? "")}>
              <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{String(errors.password.message || "")}</p>}
            </div>
          )}
          {isEdit && (
            <div className="flex items-center gap-2">
              <Switch checked={active_status} onCheckedChange={(v) => setValue("active_status", v)} />
              <Label>Active</Label>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isEdit ? "Update" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
