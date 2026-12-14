import * as z from "zod"

export const projectSchema = z.object({
  name: z.string().trim().min(5, "O nome deve ter pelo menos 5 caracteres."),
  description: z.string().trim().min(5, "A descrição deve ter pelo menos 5 caracteres."),
})

export type ProjectFormValues = z.infer<typeof projectSchema>
