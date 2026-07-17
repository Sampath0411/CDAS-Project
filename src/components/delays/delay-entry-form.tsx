"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { delayEntrySchema, type DelayEntryInput } from "@/lib/validations/delay"
import { createDelay } from "@/app/(dashboard)/delay-entry/actions"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { GlassCard } from "@/components/shared/glass-card"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Loader2, Send, RotateCcw, Clock, ChevronDown } from "lucide-react"
import { differenceInMinutes, parseISO } from "date-fns"
import { AGENCIES } from "@/lib/constants"
import { getShops, getEquipmentByShop, getSubEquipmentByEquipment } from "@/lib/server-actions"

const baseSelect =
  "h-8 w-full appearance-none rounded-lg border bg-transparent px-2.5 py-1 pr-8 text-sm transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 [&_option]:text-foreground [&_option]:bg-background"

function NativeSelect({ error, className = "", children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <div className="relative w-full">
      <select
        className={`${baseSelect} ${error ? "border-destructive dark:border-destructive/50" : "border-input"} ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

export function DelayEntryForm() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState<DelayEntryInput | null>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isDirty } } =
    useForm<DelayEntryInput>({ resolver: zodResolver(delayEntrySchema) })

  const shopCode = watch("shop_code")
  const equipmentName = watch("equipment_name")
  const delayFrom = watch("delay_from")
  const delayUpto = watch("delay_upto")

  const { data: shops } = useQuery({
    queryKey: ["shops-active"],
    queryFn: () => getShops(),
  })

  const { data: equipment } = useQuery({
    queryKey: ["equipment-by-shop", shopCode],
    queryFn: async ({ queryKey }) => {
      const code = queryKey[1] as string
      if (!code) return []
      try {
        return await getEquipmentByShop(code)
      } catch (e) {
        console.error("Failed to load equipment:", e)
        return []
      }
    },
  })

  const { data: subEquipment } = useQuery({
    queryKey: ["sub-equipment-by-eqpt", equipmentName],
    enabled: !!equipmentName,
    queryFn: async () => {
      const eqpt = equipment?.find((e: any) => e.eqpt_name === equipmentName)
      if (!eqpt) return []
      return getSubEquipmentByEquipment(eqpt.eqpt_code)
    },
  })

  const durationDisplay = (() => {
    if (!delayFrom || !delayUpto) return null
    const from = parseISO(delayFrom)
    const to = parseISO(delayUpto)
    const mins = differenceInMinutes(to, from)
    if (mins <= 0) return "Invalid range"
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${h}h ${m}m`
  })()

  const onSubmit = (data: DelayEntryInput) => {
    setFormData(data)
    setConfirmOpen(true)
  }

  const confirmSubmit = async () => {
    if (!formData) return
    setSubmitting(true)
    try {
      await createDelay(formData)
      toast.success("Delay entry recorded")
      reset()
      setFormData(null)
      setConfirmOpen(false)
    } catch (e: any) {
      toast.error(e.message || "Failed to save")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <PageHeader
        title="Delay Entry"
        description="Record equipment delays for analysis"
        actions={
          isDirty ? (
            <Button variant="outline" onClick={() => reset()}>
              <RotateCcw className="mr-1 h-4 w-4" /> Clear
            </Button>
          ) : undefined
        }
      />

      <GlassCard className="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
          {/* Shop */}
          <div className="space-y-2">
            <Label>Shop Description</Label>
            <NativeSelect
              value={shopCode || ""}
              error={!!errors.shop_code}
              onChange={(e) => {
                setValue("shop_code", e.target.value)
                setValue("equipment_name", "")
                setValue("sub_equipment_name", "")
              }}
            >
              <option value="">Select shop</option>
              {shops?.map((s: any) => (
                <option key={s.shop_code} value={s.shop_code}>{s.shop_desc}</option>
              ))}
            </NativeSelect>
            {errors.shop_code && <p className="text-xs text-destructive">{String(errors.shop_code.message || "")}</p>}
          </div>

          {/* Equipment */}
          <div className="space-y-2">
            <Label>Equipment Name</Label>
            {!shopCode ? (
              <div className="flex h-8 w-full items-center rounded-lg border border-input bg-muted/30 px-2.5 text-sm text-muted-foreground">
                Select shop first
              </div>
            ) : (
              <NativeSelect
                value={equipmentName || ""}
                error={!!errors.equipment_name}
                onChange={(e) => {
                  setValue("equipment_name", e.target.value)
                  setValue("sub_equipment_name", "")
                }}
              >
                <option value="">Select equipment</option>
                {equipment?.map((e: any) => (
                  <option key={e.eqpt_code} value={e.eqpt_name}>{e.eqpt_name}</option>
                ))}
              </NativeSelect>
            )}
          </div>

          {/* Sub Equipment */}
          <div className="space-y-2">
            <Label>Sub Equipment Name</Label>
            {!equipmentName ? (
              <div className="flex h-8 w-full items-center rounded-lg border border-input bg-muted/30 px-2.5 text-sm text-muted-foreground">
                Select equipment first
              </div>
            ) : (
              <NativeSelect
                value={watch("sub_equipment_name") || ""}
                onChange={(e) => setValue("sub_equipment_name", e.target.value)}
              >
                <option value="">None</option>
                {subEquipment?.map((s: any) => (
                  <option key={s.sub_eqpt_code} value={s.sub_eqpt_name}>{s.sub_eqpt_name}</option>
                ))}
              </NativeSelect>
            )}
          </div>

          {/* Agency */}
          <div className="space-y-2">
            <Label>Agency</Label>
            <NativeSelect
              value={watch("agency") || ""}
              error={!!errors.agency}
              onChange={(e) => setValue("agency", e.target.value as any)}
            >
              <option value="">Select agency</option>
              {AGENCIES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </NativeSelect>
            {errors.agency && <p className="text-xs text-destructive">{String(errors.agency.message || "")}</p>}
          </div>

          {/* Date/Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="delay_from">Delay From</Label>
              <Input id="delay_from" type="datetime-local" {...register("delay_from")}
                className={errors.delay_from ? "border-destructive" : ""} />
              {errors.delay_from && <p className="text-xs text-destructive">{String(errors.delay_from.message || "")}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="delay_upto">Delay Upto</Label>
              <Input id="delay_upto" type="datetime-local" {...register("delay_upto")}
                className={errors.delay_upto ? "border-destructive" : ""} />
              {errors.delay_upto && <p className="text-xs text-destructive">{String(errors.delay_upto.message || "")}</p>}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label>Delay Duration</Label>
            <div className="flex h-10 items-center gap-2 rounded-md border border-input bg-muted/50 px-3 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {durationDisplay || "Auto-calculated from time range"}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="delay_desc">Delay Description</Label>
            <Textarea id="delay_desc" {...register("delay_desc")} rows={3} maxLength={500}
              placeholder="Describe the delay (optional)" />
            <p className="text-xs text-muted-foreground text-right">
              {(watch("delay_desc") || "").length}/500
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="gap-2" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit
            </Button>
            <Button type="button" variant="outline" onClick={() => reset()} disabled={!isDirty}>
              Clear
            </Button>
          </div>
        </form>
      </GlassCard>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirm Delay Entry</DialogTitle></DialogHeader>
          <div className="space-y-2 text-sm">
            {formData && (
              <>
                <p><strong>Shop:</strong> {formData.shop_code}</p>
                <p><strong>Equipment:</strong> {formData.equipment_name}</p>
                <p><strong>Agency:</strong> {formData.agency}</p>
                <p><strong>From:</strong> {formData.delay_from}</p>
                <p><strong>To:</strong> {formData.delay_upto}</p>
                <p><strong>Duration:</strong> {durationDisplay}</p>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={confirmSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Send className="mr-1 h-4 w-4" />}
              Confirm & Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
