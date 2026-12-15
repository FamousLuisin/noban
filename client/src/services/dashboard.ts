import { api } from "@/services/api"

export type Project = { id: string; name: string; description: string | null; role: string }
export type Task = { id: string; title: string; description?: string | null; priority: string; assignedTo: string | null }
export type ProjectStage = { id: number; name: string; position: number; tasks: Task[] }
export type ProjectDetails = { id?: string; name?: string; description?: string; stages: ProjectStage[] }
export type ProjectListResponse = { listProjects: Project[]; totalElements: number }
export type ProjectUser = { id: string; name: string; email: string; role: string }
export type ProjectUsersResponse = { users: (ProjectUser & { joinedAt?: string })[]; totalElements?: number; totalPages?: number; hasNext?: boolean }
export type Invite = {
  id: number
  project: string
  message: string | null
  receiver: string
  sender: string
  role: string
  sentAt: string
  status: "PENDING" | "ACCEPTED" | "DECLINED" | string
}
export type InvitesResponse = { invites: Invite[]; totalElements: number }
export type DetailedProject = Project & { stages: ProjectDetails["stages"] }

export async function getProjects() {
  const response = await api.get<ProjectListResponse>("/api/projects/my", { params: { size: 100 } })
  return response.data
}

export async function createProject(project: { name: string; description: string }) {
  const response = await api.post("/api/projects", project)
  return response.data
}

export async function updateProject(projectId: string, project: { name: string; description: string }) {
  const response = await api.put(`/api/projects/${projectId}`, project)
  return response.data
}

export async function deleteProject(projectId: string) {
  await api.delete(`/api/projects/${projectId}`)
}

export async function createStage(projectId: string, name: string) {
  await api.post(`/api/projects/${projectId}/stages`, { name })
}

export async function updateStage(projectId: string, stageId: number, name: string) {
  await api.put(`/api/projects/${projectId}/stages/${stageId}`, { name })
}

export async function reorderStages(projectId: string, stageIds: number[]) {
  await api.patch(`/api/projects/${projectId}/stages/order`, { stageIds })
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

export async function getProjectUsers(projectId: string) {
  const response = await api.get<ProjectUsersResponse>(`/api/projects/${projectId}/users`, {
    params: { size: 100, page: 0, direction: "ASC" },
  })
  return response.data
}

export async function createTask(projectId: string, task: { title: string; description: string; priority: string; emailAssignedTo: string; stage: number }) {
  const response = await api.post(`/api/projects/${projectId}/tasks`, task)
  return response.data
}

export async function updateTask(projectId: string, taskId: string, task: { title: string; description: string }) {
  const response = await api.put(`/api/projects/${projectId}/tasks/${taskId}`, task)
  return response.data
}

export async function deleteTask(projectId: string, taskId: string) {
  await api.delete(`/api/projects/${projectId}/tasks/${taskId}`)
}

export async function createProjectInvite(projectId: string, invite: { receiver: string; role: "COMMON" | "ADMIN"; message: string }) {
  await api.post(`/api/projects/${projectId}/invites`, invite)
}

export async function getProjectInvites(projectId: string) {
  const response = await api.get<InvitesResponse>(`/api/projects/${projectId}/invites`, {
    params: { size: 100, page: 0, direction: "ASC" },
  })
  return response.data
}

export async function getMyInvites() {
  const response = await api.get<InvitesResponse>("/api/invites/my", {
    params: { size: 100, page: 0, direction: "ASC" },
  })
  return response.data
}

export async function acceptInvite(inviteId: number) {
  await api.post(`/api/invites/accept/${inviteId}`)
}

export async function declineInvite(inviteId: number) {
  await api.post(`/api/invites/decline/${inviteId}`)
}
