import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { createStage, updateStage, type ProjectStage } from "@/services/dashboard"

type Props = { projectId: string; stage?: ProjectStage; onCreated?: () => void }

export default function StageDialog({ projectId, stage, onCreated }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(stage?.name ?? "")
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => stage ? updateStage(projectId, stage.id, name.trim()) : createStage(projectId, name.trim()),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      setOpen(false)
      onCreated?.()
    },
  })

  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (value) setName(stage?.name ?? "") }}>
    <DialogTrigger render={stage ? <Button type="button" variant="ghost" size="icon-sm" aria-label={`Editar etapa ${stage.name}`} /> : <Button type="button" variant="outline" className="shrink-0 gap-2" />}>
      {stage ? <Pencil /> : <><Plus /> Nova etapa</>}
    </DialogTrigger>
    <DialogContent>
      <DialogHeader><DialogTitle>{stage ? "Editar etapa" : "Nova etapa"}</DialogTitle><DialogDescription>{stage ? "Altere o nome desta etapa do quadro." : "Adicione uma etapa ao quadro do projeto."}</DialogDescription></DialogHeader>
      <form onSubmit={(event) => { event.preventDefault(); mutation.mutate() }} className="flex flex-col gap-5">
        <Field><FieldLabel htmlFor="stage-name">Nome da etapa</FieldLabel><Input id="stage-name" minLength={2} maxLength={50} required autoFocus value={name} onChange={(event) => setName(event.target.value)} /></Field>
        {mutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível salvar a etapa. Tente novamente.</p>}
        <DialogFooter><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando…" : stage ? "Salvar etapa" : "Criar etapa"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
