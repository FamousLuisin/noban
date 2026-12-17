import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { api } from "@/services/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type ForgotPasswordFormProps = {
  onSuccess: () => void
}

export default function ForgotPasswordForm({ onSuccess }: ForgotPasswordFormProps) {
  const [error, setError] = useState("")
  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setError("")
      try {
        await api.post("/auth/forgot-password", { email: value.email })
        onSuccess()
      } catch {
        setError("Não foi possível processar a solicitação. Tente novamente.")
      }
    },
  })

  return (
    <form onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); form.handleSubmit() }} className="flex flex-col gap-4">
      <label htmlFor="email" className="flex flex-col gap-2">
        E-mail
        <form.Field name="email">
          {(field) => <Input id={field.name} name={field.name} type="email" autoComplete="email" required value={field.state.value}
            onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}
        </form.Field>
      </label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" disabled={form.state.isSubmitting} className="cursor-pointer">
        {form.state.isSubmitting ? "Enviando..." : "Enviar link de redefinição"}
      </Button>
    </form>
  )
}
