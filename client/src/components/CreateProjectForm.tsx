import { useForm } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { projectSchema, type ProjectFormValues } from "@/schemas/ProjectSchema"
import { createProject } from "@/services/dashboard"

type CreateProjectFormProps = { onCreated: () => void }

export default function CreateProjectForm({ onCreated }: CreateProjectFormProps) {
  const queryClient = useQueryClient()
  const createProjectMutation = useMutation({
    mutationFn: createProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-projects"] })
      onCreated()
    },
  })

  const form = useForm({
    defaultValues: { name: "", description: "" } as ProjectFormValues,
    validators: { onSubmit: projectSchema },
    onSubmit: async ({ value }) => {
      await createProjectMutation.mutateAsync(value)
    },
  })

  return (
    <form
      id="create-project-form"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        form.handleSubmit()
      }}
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <form.Field name="name">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Nome do projeto<span className="text-destructive">*</span></FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Ex.: Redesign do site"
                  autoComplete="off"
                  required
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
        <form.Field name="description">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Descrição<span className="text-destructive">*</span></FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Descreva o objetivo deste projeto"
                  required
                  rows={4}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>
      {createProjectMutation.isError && (
        <p role="alert" className="text-sm text-destructive">Não foi possível criar o projeto. Tente novamente.</p>
      )}
      <div className="flex justify-end">
        <Button type="submit" form="create-project-form" disabled={createProjectMutation.isPending}>
          {createProjectMutation.isPending ? "Criando…" : "Criar projeto"}
        </Button>
      </div>
    </form>
  )
}
