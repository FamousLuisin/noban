import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { deleteProject, updateProject } from "@/services/dashboard"

type Props = { projectId: string; name: string; description: string | null }

export default function ProjectSettingsDialog({ projectId, name, description }: Props) {
  const [open, setOpen] = useState(false)
  const [projectName, setProjectName] = useState(name)
  const [projectDescription, setProjectDescription] = useState(description ?? "")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const updateMutation = useMutation({
    mutationFn: () => updateProject(projectId, { name: projectName.trim(), description: projectDescription.trim() }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
        queryClient.invalidateQueries({ queryKey: ["my-projects"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-project-details"] }),
      ])
      setOpen(false)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-projects"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-project-details"] }),
      ])
      navigate("/dashboard")
    },
  })

  return <>
    <Button variant="outline" onClick={() => { setProjectName(name); setProjectDescription(description ?? ""); setOpen(true) }}>Configurações</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>Configurações do projeto</DialogTitle><DialogDescription>Atualize as informações deste projeto.</DialogDescription></DialogHeader>
        <form onSubmit={(event) => { event.preventDefault(); updateMutation.mutate() }} className="flex flex-col gap-5">
          <FieldGroup>
            <Field><FieldLabel htmlFor="project-name">Nome</FieldLabel><Input id="project-name" minLength={5} required value={projectName} onChange={(event) => setProjectName(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="project-description">Descrição</FieldLabel><Textarea id="project-description" minLength={5} required rows={3} value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} /></Field>
          </FieldGroup>
          {updateMutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível atualizar o projeto. Tente novamente.</p>}
          <DialogFooter><Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? "Salvando…" : "Salvar alterações"}</Button></DialogFooter>
        </form>
        <div className="border-t pt-4">
          <p className="mb-2 text-sm font-medium">Excluir projeto</p>
          {!confirmDelete ? <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Excluir projeto</Button> : <div className="space-y-3"><p className="text-sm text-muted-foreground">Esta ação exclui o projeto e suas tarefas. Deseja continuar?</p><div className="flex gap-2"><Button variant="destructive" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>{deleteMutation.isPending ? "Excluindo…" : "Confirmar exclusão"}</Button><Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancelar</Button></div></div>}
          {deleteMutation.isError && <p role="alert" className="mt-2 text-sm text-destructive">Não foi possível excluir o projeto. Tente novamente.</p>}
        </div>
      </DialogContent>
    </Dialog>
  </>
}
