import { Link } from "react-router"
import { ArrowUpRight, FolderKanban } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import DeleteProjectDialog from "@/components/project/DeleteProjectDialog"
import type { Project } from "@/services/dashboard"

type Props = {
  project: Project
  index: number
  taskCount: number
  tasksLoading: boolean
}

export default function ProjectCard({ project, index, taskCount, tasksLoading }: Props) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="mb-2 flex items-center justify-between">
          <div className={`grid size-10 place-items-center rounded-xl ${index % 2 ? "bg-violet-500/10 text-violet-600" : "bg-sky-500/10 text-sky-600"}`}>
            <FolderKanban className="size-5" />
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{project.role}</span>
        </div>
        <CardTitle>{project.name}</CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">{project.description || "Sem descrição"}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between border-t pt-4 text-sm">
          <span className="text-muted-foreground">
            {tasksLoading ? <Skeleton className="h-4 w-24" /> : `${taskCount} tarefas`}
          </span>
          <div className="flex items-center gap-1">
            {project.role === "OWNER" && (
              <DeleteProjectDialog projectId={project.id} projectName={project.name} />
            )}
            <Button nativeButton={false} variant="ghost" size="sm" className="gap-1" render={<Link to={`/projects/${project.id}`} />}>
              Abrir <ArrowUpRight />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
