import { api } from "@/services/api"

export type Project = { id: string; name: string; description: string | null; role: string }
export type Task = { id: string; title: string; description?: string | null; priority: string; assignedTo: string | null }
export type ProjectStage = { id: number; name: string; position: number; tasks: Task[] }
export type ProjectDetails = { id?: string; name?: string; description?: string; stages: ProjectStage[] }
export type ProjectListResponse = { listProjects: Project[]; totalElements: number }
export type DetailedProject = Project & { stages: ProjectDetails["stages"] }

export async function getProjects() {
  const response = await api.get<ProjectListResponse>("/api/projects/my", { params: { size: 100 } })
  return response.data
}

export async function createProject(project: { name: string; description: string }) {
  const response = await api.post("/api/projects", project)
  return response.data
}

export async function getProjectDetails(projects: Project[]): Promise<DetailedProject[]> {
  return Promise.all(projects.map(async (project) => {
    const response = await api.get<ProjectDetails>(`/api/projects/${project.id}`)
    return { ...project, stages: response.data.stages ?? [] }
  }))
}

export async function getProject(projectId: string): Promise<ProjectDetails> {
  const response = await api.get<ProjectDetails>(`/api/projects/${projectId}`)
  return response.data
}

export async function changeTaskStage(projectId: string, taskId: string, stageId: number) {
  await api.patch(`/api/projects/${projectId}/tasks/${taskId}/stage`, { stageId })
}
