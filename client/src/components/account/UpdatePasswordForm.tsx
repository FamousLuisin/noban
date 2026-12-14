import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { LockKeyhole } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/services/api"

export default function UpdatePasswordForm() {
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const mutation = useMutation({
    mutationFn: async (values: { oldPassword: string; newPassword: string }) => api.patch("/api/users/password", values),
    onSuccess: () => {
      setOldPassword("")
      setNewPassword("")
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate({ oldPassword, newPassword })
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader><div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600"><LockKeyhole className="size-5" /></div><CardTitle>Senha</CardTitle><CardDescription>Informe sua senha atual para definir uma nova senha.</CardDescription></CardHeader>
      <CardContent><form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div><Label className="mb-2" htmlFor="old-password">Senha atual</Label><Input id="old-password" type="password" autoComplete="current-password" required value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} /></div>
        <div><Label className="mb-2" htmlFor="new-password">Nova senha</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></div>
        <div className="sm:col-span-2">
          {mutation.isSuccess && <p role="status" className="mb-4 text-sm text-green-700 dark:text-green-400">Senha atualizada com sucesso.</p>}
          {mutation.isError && <p role="alert" className="mb-4 text-sm text-destructive">Não foi possível atualizar a senha. Confira sua senha atual e tente novamente.</p>}
          <Button type="submit" className="gap-2" disabled={mutation.isPending || !oldPassword || newPassword.length < 8}><LockKeyhole />{mutation.isPending ? "Atualizando…" : "Atualizar senha"}</Button>
        </div>
      </form></CardContent>
    </Card>
  )
}
