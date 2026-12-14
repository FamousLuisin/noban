import { useForm } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { createTaskSchema, type CreateTaskValues } from "@/schemas/TaskSchema"
import { createTask, getProjectUsers } from "@/services/dashboard"

type CreateTaskFormProps = { projectId: string; stageId: number; onCreated: () => void }

export default function CreateTaskForm({ projectId, stageId, onCreated }: CreateTaskFormProps) {
  const queryClient = useQueryClient()
  const usersQuery = useQuery({
    queryKey: ["project-users", projectId],
    queryFn: () => getProjectUsers(projectId),
  })
  const createTaskMutation = useMutation({
    mutationFn: (values: CreateTaskValues) => createTask(projectId, { ...values, stage: stageId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      onCreated()
    },
  })
  const form = useForm({
    defaultValues: { title: "", description: "", priority: "MEDIUM", emailAssignedTo: "" } as CreateTaskValues,
    validators: { onSubmit: createTaskSchema },
    onSubmit: async ({ value }) => createTaskMutation.mutateAsync(value),
  })

  return (
    <form onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); form.handleSubmit() }} className="flex flex-col gap-5">
      <FieldGroup>
        <form.Field name="title">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={field.name}>Título<span className="text-destructive">*</span></FieldLabel><Input id={field.name} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} required />{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
        <form.Field name="description">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={field.name}>Descrição<span className="text-destructive">*</span></FieldLabel><Textarea id={field.name} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} rows={3} required />{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
        <form.Field name="priority">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={field.name}>Prioridade<span className="text-destructive">*</span></FieldLabel><select id={field.name} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value as CreateTaskValues["priority"])} aria-invalid={invalid} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><option value="LOW">Baixa</option><option value="MEDIUM">Média</option><option value="HIGH">Alta</option></select>{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
        <form.Field name="emailAssignedTo">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={field.name}>Responsável<span className="text-destructive">*</span></FieldLabel>{usersQuery.isLoading ? <Skeleton className="h-9 w-full" aria-label="Carregando membros" /> : <select id={field.name} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} disabled={!usersQuery.data?.users.length} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><option value="">Selecione um membro</option>{usersQuery.data?.users.map((user) => <option key={user.id} value={user.email}>{user.name} · {user.email}</option>)}</select>}{usersQuery.isError && <FieldError>Não foi possível carregar os membros do projeto.</FieldError>}{!usersQuery.isLoading && !usersQuery.isError && !usersQuery.data?.users.length && <FieldError>Este projeto não tem membros disponíveis para atribuição.</FieldError>}{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
      </FieldGroup>
      {createTaskMutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível criar a tarefa. Confira os dados e tente novamente.</p>}
      <div className="flex justify-end"><Button type="submit" disabled={createTaskMutation.isPending || usersQuery.isLoading || !usersQuery.data?.users.length}>{createTaskMutation.isPending ? "Criando…" : "Criar tarefa"}</Button></div>
    </form>
  )
}
