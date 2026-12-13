import { api } from "@/services/api"

export type Project = { id: string; name: string; description: string | null; role: string }
export type Task = { id: string; title: string; priority: string; assignedTo: string | null }
export type ProjectDetails = { stages: { name: string; tasks: Task[] }[] }
export type ProjectListResponse = { listProjects: Project[]; totalElements: number }
export type DetailedProject = Project & { stages: ProjectDetails["stages"] }

export async function getProjects() {
  const response = await api.get<ProjectListResponse>("/api/projects/my", { params: { size: 100 } })
  return response.data
}

export async function getProjectDetails(projects: Project[]): Promise<DetailedProject[]> {
  return Promise.all(projects.map(async (project) => {
    const response = await api.get<ProjectDetails>(`/api/projects/${project.id}`)
    return { ...project, stages: response.data.stages ?? [] }
  }))
}
