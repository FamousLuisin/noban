import { useEffect, useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { Mail, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/services/api"

type UpdateEmailFormProps = { currentEmail: string; onUpdated: () => void }

export default function UpdateEmailForm({ currentEmail, onUpdated }: UpdateEmailFormProps) {
  const [email, setEmail] = useState(currentEmail)
  const mutation = useMutation({
    mutationFn: async (value: string) => api.patch("/api/users/email", { email: value }),
    onSuccess: onUpdated,
  })

  useEffect(() => setEmail(currentEmail), [currentEmail])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate(email.trim())
  }

  return (
    <Card>
      <CardHeader><div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600"><Mail className="size-5" /></div><CardTitle>E-mail</CardTitle><CardDescription>Use um endereço válido para entrar na sua conta.</CardDescription></CardHeader>
      <CardContent><form className="space-y-4" onSubmit={submit}>
        <div><Label className="mb-2" htmlFor="account-email">Endereço de e-mail</Label><Input id="account-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
        {mutation.isSuccess && <p role="status" className="text-sm text-green-700 dark:text-green-400">E-mail atualizado com sucesso.</p>}
        {mutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível atualizar o e-mail. Verifique o endereço e tente novamente.</p>}
        <Button type="submit" className="gap-2" disabled={mutation.isPending || !email.trim()}><Save />{mutation.isPending ? "Salvando…" : "Salvar e-mail"}</Button>
      </form></CardContent>
    </Card>
  )
}
