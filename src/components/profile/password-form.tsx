"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { GlassCard } from "@/components/shared/glass-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Key } from "lucide-react"

const passwordSchema = z.object({
  current: z.string().min(1, "Required"),
  new: z.string().min(6, "Min 6 characters"),
  confirm: z.string().min(6),
}).refine((d) => d.new === d.confirm, { message: "Passwords don't match", path: ["confirm"] })

export function PasswordForm() {
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    try {
      // Verify current password by attempting sign-in
      const { data: { user } } = await supabase.auth.getUser()
      if (!user?.email) throw new Error("Session expired — log in again")
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: data.current,
      })
      if (reauthError) throw new Error("Current password is incorrect")

      const { error } = await supabase.auth.updateUser({ password: data.new })
      if (error) throw error
      toast.success("Password changed")
      reset()
    } catch (e: any) {
      toast.error(e.message || "Failed")
    } finally {
      setSaving(false)
    }
  }

  return (
    <GlassCard className="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        <h3 className="text-sm font-medium">Change Password</h3>
        <div className="space-y-2">
          <Label htmlFor="current">Current Password</Label>
          <Input id="current" type="password" {...register("current")} />
          {errors.current && <p className="text-xs text-destructive">{String(errors.current.message || "")}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="new">New Password</Label>
          <Input id="new" type="password" {...register("new")} />
          {errors.new && <p className="text-xs text-destructive">{String(errors.new.message || "")}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm New Password</Label>
          <Input id="confirm" type="password" {...register("confirm")} />
          {errors.confirm && <p className="text-xs text-destructive">{String(errors.confirm.message || "")}</p>}
        </div>
        <Button type="submit" disabled={saving} variant="outline" className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
          Change Password
        </Button>
      </form>
    </GlassCard>
  )
}
