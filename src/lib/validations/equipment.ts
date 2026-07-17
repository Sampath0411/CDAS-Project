import { z } from "zod"

export const shopSchema = z.object({
  shop_code: z.string().min(1, "Required").max(10),
  shop_desc: z.string().min(1, "Required").max(200),
  status: z.boolean(),
})

export const equipmentSchema = z.object({
  eqpt_code: z.string().min(1, "Required").max(20),
  shop_code: z.string().min(1, "Shop is required"),
  eqpt_name: z.string().min(1, "Required").max(200),
  status: z.boolean(),
})

export const subEquipmentSchema = z.object({
  sub_eqpt_code: z.string().min(1, "Required").max(30),
  eqpt_code: z.string().min(1, "Equipment is required"),
  sub_eqpt_name: z.string().min(1, "Required").max(200),
  status: z.boolean(),
})

export type ShopInput = z.infer<typeof shopSchema>
export type EquipmentInput = z.infer<typeof equipmentSchema>
export type SubEquipmentInput = z.infer<typeof subEquipmentSchema>
