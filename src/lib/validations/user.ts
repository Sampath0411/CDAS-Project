import { z } from "zod"
import { ROLES } from "@/lib/constants"

export const createUserSchema = z.object({
  employee_no: z.string().min(1, "Required").max(20),
  name: z.string().min(1, "Required").max(200),
  dept: z.string().max(100).optional(),
  designation: z.string().max(100).optional(),
  role: z.enum(ROLES),
  password: z.string().min(6, "Min 6 characters"),
})

export const updateUserSchema = z.object({
  name: z.string().min(1, "Required").max(200),
  dept: z.string().max(100).optional(),
  designation: z.string().max(100).optional(),
  role: z.enum(ROLES),
  active_status: z.boolean(),
})

export const profileSchema = z.object({
  name: z.string().min(1, "Required").max(200),
  dept: z.string().max(100).optional(),
  designation: z.string().max(100).optional(),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type ProfileInput = z.infer<typeof profileSchema>
