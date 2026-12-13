import type { DragEvent } from "react"
import type { ProjectStage } from "@/services/dashboard"
import TaskCard from "@/components/project/TaskCard"

type ProjectColumnProps = {
  stage: ProjectStage
  onTaskDrop: (event: DragEvent<HTMLElement>, stage: ProjectStage) => void
}

export default function ProjectColumn({ stage, onTaskDrop }: ProjectColumnProps) {
  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => onTaskDrop(event, stage)}
      className="w-72 shrink-0 rounded-xl border bg-muted/40 p-3 sm:w-80 min-h-98"
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="font-semibold">{stage.name}</h2>
        <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">{stage.tasks.length}</span>
      </div>
      <div className="flex min-h-32 flex-col gap-3">
        {stage.tasks.map((task) => <TaskCard key={task.id} task={task} />)}
      </div>
    </div>
  )
}
