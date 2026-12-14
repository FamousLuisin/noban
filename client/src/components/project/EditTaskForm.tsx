import { useForm } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { updateTaskSchema, type UpdateTaskValues } from "@/schemas/TaskSchema"
import { updateTask, type Task } from "@/services/dashboard"

type EditTaskFormProps = { projectId: string; task: Task; onUpdated: () => void }

export default function EditTaskForm({ projectId, task, onUpdated }: EditTaskFormProps) {
  const queryClient = useQueryClient()
  const updateTaskMutation = useMutation({
    mutationFn: (values: UpdateTaskValues) => updateTask(projectId, task.id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      onUpdated()
    },
  })
  const form = useForm({
    defaultValues: { title: task.title, description: task.description ?? "" },
    validators: { onSubmit: updateTaskSchema },
    onSubmit: async ({ value }) => updateTaskMutation.mutateAsync(value),
  })

  return (
    <form onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); form.handleSubmit() }} className="flex flex-col gap-5">
      <FieldGroup>
        <form.Field name="title">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={`edit-${task.id}-${field.name}`}>Título<span className="text-destructive">*</span></FieldLabel><Input id={`edit-${task.id}-${field.name}`} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} required />{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
        <form.Field name="description">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor={`edit-${task.id}-${field.name}`}>Descrição<span className="text-destructive">*</span></FieldLabel><Textarea id={`edit-${task.id}-${field.name}`} name={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} rows={4} required />{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
      </FieldGroup>
      {updateTaskMutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível atualizar a tarefa. Tente novamente.</p>}
      <div className="flex justify-end"><Button type="submit" disabled={updateTaskMutation.isPending}>{updateTaskMutation.isPending ? "Salvando…" : "Salvar alterações"}</Button></div>
    </form>
  )
}
