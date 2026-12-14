import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router"
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, CircleDashed, FolderKanban, Inbox, LayoutDashboard, ListTodo, Plus, Settings } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import WorkspaceLayout from "@/components/workspace/WorkspaceLayout"
import CreateProjectForm from "@/components/CreateProjectForm"
import type { WorkspaceNavItem } from "@/components/workspace/types"
import { getProjectDetails, getProjects } from "@/services/dashboard"

const dashboardNavItems: WorkspaceNavItem[] = [
  { label: "Visão geral", to: "#overview", icon: LayoutDashboard },
  { label: "Projetos", to: "#projects", icon: FolderKanban },
  { label: "Tarefas", to: "#tasks", icon: ListTodo },
  { label: "Meus convites", to: "/invites", icon: Inbox },
  { label: "Minha conta", to: "/account", icon: Settings },
]

export default function Dashboard() {
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false)
  const { name } = useAuth()
  const projectsQuery = useQuery({ queryKey: ["my-projects"], queryFn: getProjects })
  const projects = projectsQuery.data?.listProjects ?? []
  const detailsQuery = useQuery({
    queryKey: ["dashboard-project-details", projects.map(({ id }) => id)],
    queryFn: () => getProjectDetails(projects),
    enabled: projects.length > 0,
  })
  const detailedProjects = detailsQuery.data ?? []
  const tasks = detailedProjects.flatMap((project) => project.stages.flatMap((stage) => stage.tasks.map((task) => ({ ...task, project: project.name, stage: stage.name }))))
  const openTasks = tasks.filter((task) => !/conclu|done|complete/i.test(task.stage)).length
  return (
    <WorkspaceLayout
      userName={name}
      navItems={dashboardNavItems}
      activeItem="Visão geral"
      contentId="overview"
    >
          <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-1 text-sm text-muted-foreground">Seu espaço de trabalho</p>
              <h1 className="text-3xl font-semibold tracking-tight">Olá, {name?.split(" ")[0] || "bem-vindo"} 👋</h1>
              <p className="mt-2 text-muted-foreground">Acompanhe seus projetos e mantenha as tarefas em movimento.</p>
            </div>
            <Dialog open={isCreateProjectOpen} onOpenChange={setIsCreateProjectOpen}>
              <DialogTrigger render={<Button className="gap-2" />}><Plus /> Novo projeto</DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Novo projeto</DialogTitle>
                  <DialogDescription>Adicione um nome e uma descrição para começar a organizar o trabalho.</DialogDescription>
                </DialogHeader>
                <CreateProjectForm onCreated={() => setIsCreateProjectOpen(false)} />
              </DialogContent>
            </Dialog>
          </header>

          <section className="mb-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryCard label="Projetos" value={projectsQuery.isLoading ? <Skeleton className="mt-2 h-9 w-16" /> : String(projectsQuery.data?.totalElements ?? projects.length)} icon={<BriefcaseBusiness className="size-5" />} note="Projetos que você acompanha" />
            <SummaryCard label="Tarefas em aberto" value={detailsQuery.isLoading ? <Skeleton className="mt-2 h-9 w-16" /> : String(openTasks)} icon={<CircleDashed className="size-5" />} note="Em todos os seus projetos" />
            <SummaryCard label="Tarefas no total" value={detailsQuery.isLoading ? <Skeleton className="mt-2 h-9 w-16" /> : String(tasks.length)} icon={<CheckCircle2 className="size-5" />} note="Tarefas cadastradas" />
          </section>

          <section id="projects" className="mb-10 scroll-mt-6">
            <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Seus projetos</h2><p className="mt-1 text-sm text-muted-foreground">Tudo que está em andamento no seu workspace.</p></div><Button variant="ghost" size="sm" className="gap-1">Ver todos <ArrowUpRight /></Button></div>
            {projectsQuery.isLoading ? <ProjectCardsSkeleton /> : projectsQuery.isError ? <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Não foi possível carregar os projetos. Tente novamente mais tarde.</CardContent></Card> : projects.length === 0 ? <Card className="border-dashed"><CardContent className="flex flex-col items-center py-12 text-center"><FolderKanban className="mb-3 size-9 text-muted-foreground" /><h3 className="font-medium">Seu primeiro projeto começa aqui</h3><p className="mt-1 max-w-sm text-sm text-muted-foreground">Crie um projeto para organizar o trabalho e acompanhar as tarefas em um só lugar.</p><Button className="mt-5 gap-2" onClick={() => setIsCreateProjectOpen(true)}><Plus /> Criar projeto</Button></CardContent></Card> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.map((project, index) => {
              const projectTasks = detailedProjects.find(({ id }) => id === project.id)?.stages.flatMap((stage) => stage.tasks) ?? []
              return <Card key={project.id} className="transition-shadow hover:shadow-md"><CardHeader><div className="mb-2 flex items-center justify-between"><div className={`grid size-10 place-items-center rounded-xl ${index % 2 ? "bg-violet-500/10 text-violet-600" : "bg-sky-500/10 text-sky-600"}`}><FolderKanban className="size-5" /></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{project.role}</span></div><CardTitle>{project.name}</CardTitle><CardDescription className="line-clamp-2 min-h-10">{project.description || "Sem descrição"}</CardDescription></CardHeader><CardContent><div className="flex items-center justify-between border-t pt-4 text-sm"><span className="text-muted-foreground">{detailsQuery.isLoading ? <Skeleton className="h-4 w-24" /> : `${projectTasks.length} tarefas`}</span><Button variant="ghost" size="sm" className="gap-1" render={<Link to={`/projects/${project.id}`} />}>Abrir <ArrowUpRight /></Button></div></CardContent></Card>
            })}</div>}
          </section>

          <section id="tasks" className="scroll-mt-6">
            <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Tarefas recentes</h2><p className="mt-1 text-sm text-muted-foreground">Uma visão rápida do que está acontecendo.</p></div></div>
            <Card><CardContent className="p-0">{detailsQuery.isLoading ? <TaskRowsSkeleton /> : tasks.length === 0 ? <div className="py-10 text-center text-sm text-muted-foreground">As tarefas dos seus projetos aparecerão aqui.</div> : <div className="divide-y">{tasks.slice(0, 5).map((task) => <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted"><ListTodo className="size-4 text-muted-foreground" /></div><div className="min-w-0"><p className="truncate text-sm font-medium">{task.title}</p><p className="truncate text-xs text-muted-foreground">{task.project} · {task.stage}</p></div></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{task.priority || "Normal"}</span></div>)}</div>}</CardContent></Card>
          </section>
    </WorkspaceLayout>
  )
}

function ProjectCardsSkeleton() {
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Carregando projetos" aria-busy="true">{[1, 2, 3].map((key) => <Card key={key}><CardHeader><div className="flex items-center justify-between"><Skeleton className="size-10 rounded-xl" /><Skeleton className="h-5 w-20 rounded-full" /></div><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" /></CardHeader><CardContent className="flex items-center justify-between border-t pt-4"><Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-16" /></CardContent></Card>)}</div>
}

function TaskRowsSkeleton() {
  return <div aria-label="Carregando tarefas" aria-busy="true" className="divide-y">{[1, 2, 3, 4].map((key) => <div key={key} className="flex items-center justify-between gap-3 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><Skeleton className="size-9 shrink-0 rounded-lg" /><div className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-28" /></div></div><Skeleton className="h-5 w-16 rounded-full" /></div>)}</div>
}

function SummaryCard({ label, value, icon, note }: { label: string; value: React.ReactNode; icon: React.ReactNode; note: string }) {
  return <Card><CardHeader className="flex-row items-start justify-between"><div><CardDescription>{label}</CardDescription><CardTitle className="mt-2 text-3xl">{value}</CardTitle></div><div className="rounded-lg bg-primary/10 p-2.5 text-primary">{icon}</div></CardHeader><CardContent><p className="text-xs text-muted-foreground">{note}</p></CardContent></Card>
}
