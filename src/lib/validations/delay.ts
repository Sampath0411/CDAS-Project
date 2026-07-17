import { z } from "zod"

export const delayEntrySchema = z.object({
  shop_code: z.string().min(1, "Shop is required"),
  equipment_name: z.string().min(1, "Equipment is required"),
  sub_equipment_name: z.string().optional(),
  agency: z.enum(["Operations", "Mechanical", "Electrical", "Shutdown"]),
  delay_from: z.string().min(1, "Start time is required"),
  delay_upto: z.string().min(1, "End time is required"),
  delay_desc: z.string().max(500, "Max 500 characters").optional(),
}).refine(
  (d) => !d.delay_from || !d.delay_upto || new Date(d.delay_upto) > new Date(d.delay_from),
  { message: "End time must be after start time", path: ["delay_upto"] }
)

export type DelayEntryInput = z.infer<typeof delayEntrySchema>
