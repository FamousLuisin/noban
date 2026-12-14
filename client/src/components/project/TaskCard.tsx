import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import EditTaskForm from "@/components/project/EditTaskForm"
import { deleteTask, type Task } from "@/services/dashboard"

type TaskCardProps = { task: Task; projectId: string }

const priorityStyles: Record<string, { label: string; className: string }> = {
  LOW: { label: "LOW", className: "bg-blue-500/10 text-blue-700 dark:text-blue-300" },
  MEDIUM: { label: "MEDIUM", className: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  HIGH: { label: "HIGH", className: "bg-red-500/10 text-red-700 dark:text-red-300" },
}

export default function TaskCard({ task, projectId }: TaskCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const queryClient = useQueryClient()
  const deleteTaskMutation = useMutation({
    mutationFn: () => deleteTask(projectId, task.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      setIsDeleteOpen(false)
    },
  })
  const priority = priorityStyles[task.priority]

  return (
    <>
      <Card
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData("text/task-id", task.id)
          event.dataTransfer.effectAllowed = "move"
        }}
        className="cursor-grab gap-0 py-0 transition-shadow hover:shadow-md active:cursor-grabbing"
      >
        <CardHeader className="flex-row items-start justify-between gap-2 px-4 pt-4 pb-2">
          <CardTitle className="text-sm leading-5">{task.title}</CardTitle>
          <div className="flex shrink-0 gap-1" data-task-actions>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Editar tarefa ${task.title}`} onClick={() => setIsEditOpen(true)}>
              <Pencil />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Excluir tarefa ${task.title}`} onClick={() => setIsDeleteOpen(true)}>
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {task.description && <p className="mb-3 line-clamp-3 text-xs text-muted-foreground">{task.description}</p>}
          <div className="flex items-center justify-between gap-2">
            <span className={`rounded-full px-2 py-1 text-xs ${priority?.className ?? "bg-muted text-muted-foreground"}`}>
              {priority?.label ?? task.priority ?? "Normal"}
            </span>
            {task.assignedTo && <span className="max-w-28 truncate text-xs text-muted-foreground">{task.assignedTo}</span>}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar tarefa</DialogTitle>
            <DialogDescription>Atualize o título ou a descrição desta tarefa.</DialogDescription>
          </DialogHeader>
          {isEditOpen && <EditTaskForm projectId={projectId} task={task} onUpdated={() => setIsEditOpen(false)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir tarefa?</DialogTitle>
            <DialogDescription>Esta ação excluirá “{task.title}” permanentemente.</DialogDescription>
          </DialogHeader>
          {deleteTaskMutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível excluir a tarefa. Tente novamente.</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDeleteOpen(false)} disabled={deleteTaskMutation.isPending}>Cancelar</Button>
            <Button type="button" variant="destructive" onClick={() => deleteTaskMutation.mutate()} disabled={deleteTaskMutation.isPending}>
              {deleteTaskMutation.isPending ? "Excluindo…" : "Excluir tarefa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
