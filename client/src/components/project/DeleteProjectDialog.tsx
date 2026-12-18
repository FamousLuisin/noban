import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { deleteProject } from "@/services/dashboard"

type Props = {
  projectId: string
  projectName: string
}

export default function DeleteProjectDialog({ projectId, projectName }: Props) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-projects"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-project-details"] }),
      ])
      setOpen(false)
    },
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Excluir projeto ${projectName}`} title="Excluir projeto" />}>
        <Trash2 className="size-4 text-destructive" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir projeto?</DialogTitle>
          <DialogDescription>
            O projeto “{projectName}”, suas etapas, tarefas e convites serão excluídos permanentemente. Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        {deleteMutation.isError && (
          <p role="alert" className="text-sm text-destructive">Não foi possível excluir o projeto. Tente novamente.</p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={deleteMutation.isPending}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? "Excluindo…" : "Excluir projeto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
