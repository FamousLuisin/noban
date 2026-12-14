import * as z from "zod"

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Informe o título da tarefa."),
  description: z.string().trim().min(1, "Informe a descrição da tarefa."),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  emailAssignedTo: z.email("Selecione um membro válido do projeto."),
})

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1, "Informe o título da tarefa."),
  description: z.string().trim().min(1, "Informe a descrição da tarefa."),
})

export type CreateTaskValues = z.infer<typeof createTaskSchema>
export type UpdateTaskValues = z.infer<typeof updateTaskSchema>
