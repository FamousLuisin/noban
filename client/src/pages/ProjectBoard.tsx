import { useRef } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { DragEvent } from "react"
import { ArrowLeft, Inbox, ListTodo } from "lucide-react"
import { Link, useParams } from "react-router"
import WorkspaceLayout from "@/components/workspace/WorkspaceLayout"
import type { WorkspaceNavItem } from "@/components/workspace/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import ProjectColumn from "@/components/project/ProjectColumn"
import ProjectInvitesDialog from "@/components/project/ProjectInvitesDialog"
import ProjectSettingsDialog from "@/components/project/ProjectSettingsDialog"
import ProjectUsersDialog from "@/components/project/ProjectUsersDialog"
import StageDialog from "@/components/project/StageDialog"
import { useAuth } from "@/context/AuthContext"
import { changeTaskStage, getProject, reorderStages, type ProjectStage } from "@/services/dashboard"

const boardNavItems: WorkspaceNavItem[] = [
  { label: "Quadro", to: "#board", icon: ListTodo },
  { label: "Meus convites", to: "/invites", icon: Inbox },
]

export default function ProjectBoard() {
  const { projectId = "" } = useParams()
  const { name } = useAuth()
  const queryClient = useQueryClient()
  const boardRef = useRef<HTMLElement>(null)
  const autoScrollFrame = useRef<number | null>(null)
  const autoScrollSpeed = useRef(0)
  const projectQuery = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => getProject(projectId),
    enabled: Boolean(projectId),
  })
  const moveTaskMutation = useMutation({
    mutationFn: ({ taskId, stageId }: { taskId: string; stageId: number }) => changeTaskStage(projectId, taskId, stageId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
  })
  const reorderStagesMutation = useMutation({
    mutationFn: (stageIds: number[]) => reorderStages(projectId, stageIds),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
  })

  const stages = [...(projectQuery.data?.stages ?? [])].sort((first, second) => first.position - second.position)
  const stopAutoScroll = () => {
    autoScrollSpeed.current = 0
    if (autoScrollFrame.current !== null) {
      cancelAnimationFrame(autoScrollFrame.current)
      autoScrollFrame.current = null
    }
  }
  const scrollBoard = () => {
    const board = boardRef.current
    if (!board || autoScrollSpeed.current === 0) {
      autoScrollFrame.current = null
      return
    }

    board.scrollLeft += autoScrollSpeed.current
    autoScrollFrame.current = requestAnimationFrame(scrollBoard)
  }
  const handleBoardDragOver = (event: DragEvent<HTMLElement>) => {
    const board = boardRef.current
    if (!board) return

    const { left, right, width } = board.getBoundingClientRect()
    const edgeSize = Math.min(88, width * 0.18)
    const distanceFromLeft = event.clientX - left
    const distanceFromRight = right - event.clientX

    if (distanceFromLeft >= 0 && distanceFromLeft < edgeSize) {
      autoScrollSpeed.current = -Math.ceil(3 + (1 - distanceFromLeft / edgeSize) * 13)
    } else if (distanceFromRight >= 0 && distanceFromRight < edgeSize) {
      autoScrollSpeed.current = Math.ceil(3 + (1 - distanceFromRight / edgeSize) * 13)
    } else {
      autoScrollSpeed.current = 0
    }

    if (autoScrollSpeed.current !== 0 && autoScrollFrame.current === null) {
      autoScrollFrame.current = requestAnimationFrame(scrollBoard)
    }
  }
  const handleDrop = (event: DragEvent<HTMLElement>, stage: ProjectStage) => {
    stopAutoScroll()
    event.preventDefault()
    const taskId = event.dataTransfer.getData("text/task-id")
    if (!taskId || moveTaskMutation.isPending) return

    const currentStage = stages.find((column) => column.tasks.some((task) => task.id === taskId))
    if (currentStage?.id !== stage.id) moveTaskMutation.mutate({ taskId, stageId: stage.id })
  }
  const handleMoveStage = (stageId: number, direction: -1 | 1) => {
    if (reorderStagesMutation.isPending) return
    const currentIndex = stages.findIndex((stage) => stage.id === stageId)
    const nextIndex = currentIndex + direction
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= stages.length) return
    const orderedStages = [...stages]
    ;[orderedStages[currentIndex], orderedStages[nextIndex]] = [orderedStages[nextIndex], orderedStages[currentIndex]]
    reorderStagesMutation.mutate(orderedStages.map((stage) => stage.id))
  }

  return (
    <WorkspaceLayout userName={name} navItems={boardNavItems} activeItem="Quadro" contentId="board">
      <div className="mb-7">
        <Button nativeButton={false} variant="ghost" size="sm" className="mb-4 gap-2" render={<Link to="/dashboard" />}>
          <ArrowLeft /> Voltar aos projetos
        </Button>
        {projectQuery.isLoading ? (
          <div className="space-y-3" aria-label="Carregando projeto" aria-busy="true"><Skeleton className="h-4 w-28" /><Skeleton className="h-9 w-64" /><Skeleton className="h-4 w-80 max-w-full" /></div>
        ) : projectQuery.isError ? (
          <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Não foi possível carregar este projeto.</CardContent></Card>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-sm text-muted-foreground">Quadro do projeto</p>
                <h1 className="text-3xl font-semibold tracking-tight">{projectQuery.data?.name ?? "Projeto"}</h1>
                {projectQuery.data?.description && <p className="mt-2 text-muted-foreground">{projectQuery.data.description}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <ProjectUsersDialog projectId={projectId} />
                <ProjectInvitesDialog projectId={projectId} />
                {projectQuery.data?.id && <ProjectSettingsDialog projectId={projectId} name={projectQuery.data.name ?? ""} description={projectQuery.data.description ?? null} />}
              </div>
            </div>
          </>
        )}
      </div>

      {moveTaskMutation.isError && <p role="alert" className="mb-4 text-sm text-destructive">Não foi possível mover a tarefa. Tente novamente.</p>}
      {reorderStagesMutation.isError && <p role="alert" className="mb-4 text-sm text-destructive">Não foi possível reordenar as etapas. Tente novamente.</p>}

      {projectQuery.isLoading && <BoardSkeleton />}
      {!projectQuery.isLoading && !projectQuery.isError && (
        <>
          <div className="mb-4 flex justify-end"><StageDialog projectId={projectId} /></div>
          {stages.length === 0 ? (
          <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Este projeto ainda não tem etapas.</CardContent></Card>
        ) : (
          <section
            ref={boardRef}
            aria-label="Quadro de tarefas"
            className="board-scrollbar flex gap-4 overflow-x-auto pb-4"
            onDragOver={handleBoardDragOver}
            onDragLeave={(event) => {
              const nextTarget = event.relatedTarget
              if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) stopAutoScroll()
            }}
            onDragEnd={stopAutoScroll}
          >
            {stages.map((stage, index) => (
              <ProjectColumn key={stage.id} projectId={projectId} stage={stage} onTaskDrop={handleDrop} index={index} totalStages={stages.length} onMoveStage={handleMoveStage} />
            ))}
          </section>
        )}
        </>
      )}
    </WorkspaceLayout>
  )
}

function BoardSkeleton() {
  return <section aria-label="Carregando etapas e tarefas" aria-busy="true" className="flex gap-4 overflow-hidden pb-4">
    {[1, 2, 3, 4].map((key) => <div key={key} className="w-72 shrink-0 space-y-3 rounded-xl border bg-muted/40 p-3 sm:w-80">
      <div className="flex items-center justify-between px-1"><Skeleton className="h-5 w-28" /><Skeleton className="size-6 rounded-full" /></div>
      {[1, 2, 3].map((task) => <Card key={task}><CardContent className="space-y-3 p-4"><Skeleton className="h-4 w-4/5" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-2/3" /></CardContent></Card>)}
    </div>)}
  </section>
}
