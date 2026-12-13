import * as z from "zod"

export const inviteSchema = z.object({
  receiver: z.email("Informe um e-mail válido."),
  role: z.enum(["COMMON", "ADMIN"]),
  message: z.string(),
})

export type InviteFormValues = z.infer<typeof inviteSchema>
