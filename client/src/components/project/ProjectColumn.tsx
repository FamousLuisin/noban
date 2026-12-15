import { useState } from "react"
import { ArrowLeft, ArrowRight, Plus } from "lucide-react"
import type { DragEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ProjectStage } from "@/services/dashboard"
import CreateTaskForm from "@/components/project/CreateTaskForm"
import TaskCard from "@/components/project/TaskCard"
import StageDialog from "@/components/project/StageDialog"

type ProjectColumnProps = {
  projectId: string
  stage: ProjectStage
  onTaskDrop: (event: DragEvent<HTMLElement>, stage: ProjectStage) => void
  index: number
  totalStages: number
  onMoveStage: (stageId: number, direction: -1 | 1) => void
}

export default function ProjectColumn({ projectId, stage, onTaskDrop, index, totalStages, onMoveStage }: ProjectColumnProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  return (
    <>
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => onTaskDrop(event, stage)}
        className="w-72 shrink-0 rounded-xl border bg-muted/40 p-3 sm:w-80"
      >
        <div className="mb-3 flex items-center justify-between gap-1 px-1">
          <div className="flex min-w-0 items-center gap-1">
            <h2 className="truncate font-semibold">{stage.name}</h2>
            <StageDialog projectId={projectId} stage={stage} />
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Adicionar tarefa em ${stage.name}`} onClick={() => setIsCreateOpen(true)}>
              <Plus />
            </Button>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Mover ${stage.name} para a esquerda`} disabled={index === 0} onClick={() => onMoveStage(stage.id, -1)}><ArrowLeft /></Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Mover ${stage.name} para a direita`} disabled={index === totalStages - 1} onClick={() => onMoveStage(stage.id, 1)}><ArrowRight /></Button>
            <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">{stage.tasks.length}</span>
          </div>
        </div>
        <div className="flex min-h-32 flex-col gap-3">
          {stage.tasks.map((task) => <TaskCard key={task.id} task={task} projectId={projectId} />)}
        </div>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova tarefa</DialogTitle>
            <DialogDescription>A tarefa será criada na etapa “{stage.name}”.</DialogDescription>
          </DialogHeader>
          {isCreateOpen && <CreateTaskForm projectId={projectId} stageId={stage.id} onCreated={() => setIsCreateOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
