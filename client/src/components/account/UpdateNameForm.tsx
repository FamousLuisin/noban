import { useEffect, useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { Save, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/services/api"

type UpdateNameFormProps = { currentName: string; onUpdated: (name: string) => void }

export default function UpdateNameForm({ currentName, onUpdated }: UpdateNameFormProps) {
  const [name, setName] = useState(currentName)
  const mutation = useMutation({
    mutationFn: async (value: string) => api.patch("/api/users/name", { name: value }),
    onSuccess: (_, value) => onUpdated(value),
  })

  useEffect(() => setName(currentName), [currentName])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate(name.trim())
  }

  return (
    <Card>
      <CardHeader><div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserRound className="size-5" /></div><CardTitle>Nome</CardTitle><CardDescription>Este nome aparece no seu workspace.</CardDescription></CardHeader>
      <CardContent><form className="space-y-4" onSubmit={submit}>
        <div><Label className="mb-2" htmlFor="account-name">Nome completo</Label><Input id="account-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} /></div>
        {mutation.isSuccess && <p role="status" className="text-sm text-green-700 dark:text-green-400">Nome atualizado com sucesso.</p>}
        {mutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível atualizar o nome. Tente novamente.</p>}
        <Button type="submit" className="gap-2" disabled={mutation.isPending || !name.trim()}><Save />{mutation.isPending ? "Salvando…" : "Salvar nome"}</Button>
      </form></CardContent>
    </Card>
  )
}
