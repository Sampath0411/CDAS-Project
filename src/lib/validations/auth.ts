import { z } from "zod"

export const loginSchema = z.object({
  employee_no: z
    .string()
    .min(1, "Employee number is required")
    .max(20, "Employee number too long"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
