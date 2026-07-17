"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { profileSchema, type ProfileInput } from "@/lib/validations/user"
import { useAuth } from "@/providers/auth-provider"
import { toast } from "sonner"
import { GlassCard } from "@/components/shared/glass-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Save } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"

export function ProfileForm() {
  const { user, refreshUser } = useAuth()
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name || "", dept: user?.dept || "", designation: user?.designation || "" },
  })

  const onSubmit = async (data: ProfileInput) => {
    if (!user) return
    setSaving(true)
    try {
      const { error } = await supabase.from("users").update(data).eq("id", user.id)
      if (error) throw error
      toast.success("Profile updated")
      await refreshUser()
    } catch (e: any) {
      toast.error(e.message || "Failed")
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <GlassCard className="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        <div className="space-y-2">
          <Label>Employee Number</Label>
          <Input value={user.employee_no} disabled className="bg-muted/50" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{String(errors.name.message || "")}</p>}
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
        <Button type="submit" disabled={!isDirty || saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </Button>
      </form>
    </GlassCard>
  )
}
