import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { api } from "@/services/api"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

const passwordPattern = /^(?=.{8,64}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).*$/

type ResetPasswordFormProps = {
  token: string
  onSuccess: () => void
}

export default function ResetPasswordForm({ token, onSuccess }: ResetPasswordFormProps) {
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const form = useForm({
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async ({ value }) => {
      setError("")
      try {
        await api.post("/auth/reset-password", { token, newPassword: value.password })
        onSuccess()
      } catch {
        setError("Este link é inválido ou expirou. Solicite uma nova redefinição de senha.")
      }
    },
  })

  return (
    <form onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); form.handleSubmit() }} className="flex flex-col gap-4">
      <label htmlFor="password" className="flex flex-col gap-2">
        Nova senha
        <form.Field name="password" validators={{ onSubmit: ({ value }) => passwordPattern.test(value) ? undefined : "Use de 8 a 64 caracteres, com maiúscula, minúscula, número e símbolo." }}>
          {(field) => <>
            <InputGroup>
              <InputGroupInput id={field.name} name={field.name} type={showPassword ? "text" : "password"} autoComplete="new-password" required value={field.state.value}
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} onClick={() => setShowPassword(!showPassword)} size="icon-xs">
                  {showPassword ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && <p role="alert" className="text-destructive">{field.state.meta.errors.join(", ")}</p>}
          </>}
        </form.Field>
      </label>
      <label htmlFor="confirm-password" className="flex flex-col gap-2">
        Confirmar senha
        <form.Field name="confirmPassword" validators={{ onSubmit: ({ value, fieldApi }) => value === fieldApi.form.getFieldValue("password") ? undefined : "As senhas não coincidem." }}>
          {(field) => <>
            <InputGroup>
              <InputGroupInput id="confirm-password" name={field.name} type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required value={field.state.value}
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"} onClick={() => setShowConfirmPassword(!showConfirmPassword)} size="icon-xs">
                  {showConfirmPassword ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && <p role="alert" className="text-destructive">{field.state.meta.errors.join(", ")}</p>}
          </>}
        </form.Field>
      </label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" disabled={form.state.isSubmitting} className="cursor-pointer">
        {form.state.isSubmitting ? "Salvando..." : "Redefinir senha"}
      </Button>
    </form>
  )
}
