import * as z from "zod"

const reg = new RegExp("^(?=.{8,64}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z\\d]).*$")

export const registerSchema = z.object({
    name: z.string().min(2, "O nome deve ter entre 2 e 50 caracteres.").max(50, "O nome deve ter entre 2 e 50 caracteres."),
    email: z.email({ error: "Informe um endereço de e-mail válido." }),
    password: z.string().regex(reg, "A senha deve ter de 8 a 64 caracteres, com letras maiúsculas e minúsculas, número e caractere especial.")
})
