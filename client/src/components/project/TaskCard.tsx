import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Task } from "@/services/dashboard"

type TaskCardProps = { task: Task }

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <Card
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/task-id", task.id)
        event.dataTransfer.effectAllowed = "move"
      }}
      className="cursor-grab gap-0 py-0 transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <CardHeader className="px-4 pt-4 pb-2">
        <CardTitle className="text-sm leading-5">{task.title}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {task.description && <p className="mb-3 line-clamp-3 text-xs text-muted-foreground">{task.description}</p>}
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{task.priority || "Normal"}</span>
          {task.assignedTo && <span className="max-w-28 truncate text-xs text-muted-foreground">{task.assignedTo}</span>}
        </div>
      </CardContent>
    </Card>
  )
}
