import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Mail, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { inviteSchema, type InviteFormValues } from "@/schemas/InviteSchema"
import { createProjectInvite, getProjectInvites } from "@/services/dashboard"

type ProjectInvitesDialogProps = { projectId: string }

function InviteForm({ projectId }: ProjectInvitesDialogProps) {
  const queryClient = useQueryClient()
  const [sent, setSent] = useState(false)
  const sendInviteMutation = useMutation({
    mutationFn: (values: InviteFormValues) => createProjectInvite(projectId, values),
    onSuccess: async () => {
      setSent(true)
      await queryClient.invalidateQueries({ queryKey: ["project-invites", projectId] })
    },
  })
  const form = useForm({
    defaultValues: { receiver: "", role: "COMMON", message: "" } as InviteFormValues,
    validators: { onSubmit: inviteSchema },
    onSubmit: async ({ value }) => {
      setSent(false)
      await sendInviteMutation.mutateAsync(value)
    },
  })

  return (
    <form onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); form.handleSubmit() }} className="flex flex-col gap-4">
      <FieldGroup className="gap-4">
        <form.Field name="receiver">{(field) => {
          const invalid = field.state.meta.isTouched && !field.state.meta.isValid
          return <Field data-invalid={invalid}><FieldLabel htmlFor="invite-receiver">E-mail da pessoa</FieldLabel><Input id="invite-receiver" type="email" value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} aria-invalid={invalid} placeholder="nome@exemplo.com" required />{invalid && <FieldError errors={field.state.meta.errors} />}</Field>
        }}</form.Field>
        <form.Field name="role">{(field) => <Field><FieldLabel htmlFor="invite-role">Permissão</FieldLabel><select id="invite-role" value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value as InviteFormValues["role"])} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><option value="COMMON">Membro</option><option value="ADMIN">Administrador</option></select></Field>}</form.Field>
        <form.Field name="message">{(field) => <Field><FieldLabel htmlFor="invite-message">Mensagem <span className="text-muted-foreground">(opcional)</span></FieldLabel><Textarea id="invite-message" value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} rows={2} placeholder="Adicione uma mensagem ao convite" /></Field>}</form.Field>
      </FieldGroup>
      {sendInviteMutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível enviar o convite. Verifique se o e-mail pertence a uma conta e tente novamente.</p>}
      {sent && <p role="status" className="text-sm text-green-700 dark:text-green-400">Convite enviado.</p>}
      <div className="flex justify-end"><Button type="submit" disabled={sendInviteMutation.isPending}><Send />{sendInviteMutation.isPending ? "Enviando…" : "Enviar convite"}</Button></div>
    </form>
  )
}

export default function ProjectInvitesDialog({ projectId }: ProjectInvitesDialogProps) {
  const [open, setOpen] = useState(false)
  const invitesQuery = useQuery({
    queryKey: ["project-invites", projectId],
    queryFn: () => getProjectInvites(projectId),
    enabled: open,
  })

  return (
    <>
      <Button type="button" variant="outline" className="gap-2" onClick={() => setOpen(true)}><Mail /> Convites</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Convites do projeto</DialogTitle>
            <DialogDescription>Convide pessoas e acompanhe os convites enviados.</DialogDescription>
          </DialogHeader>
          {open && <InviteForm projectId={projectId} />}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold">Enviados</h3>
            {invitesQuery.isLoading ? <SentInvitesSkeleton /> : invitesQuery.isError ? <p className="text-sm text-destructive">Não foi possível carregar os convites. Você precisa ser administrador do projeto.</p> : invitesQuery.data?.invites.length ? invitesQuery.data.invites.map((invite) => (
              <Card key={invite.id} size="sm"><CardContent className="space-y-1 p-3"><div className="flex items-center justify-between gap-3"><p className="truncate text-sm font-medium">{invite.receiver}</p><span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{invite.status}</span></div><p className="text-xs text-muted-foreground">{invite.role === "ADMIN" ? "Administrador" : "Membro"} · {new Date(invite.sentAt).toLocaleDateString("pt-BR")}</p>{invite.message && <p className="text-sm text-muted-foreground">{invite.message}</p>}</CardContent></Card>
            )) : <p className="text-sm text-muted-foreground">Nenhum convite enviado para este projeto.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function SentInvitesSkeleton() {
  return <div className="space-y-3" aria-label="Carregando convites enviados" aria-busy="true">{[1, 2].map((key) => <Card key={key}><CardContent className="flex items-center justify-between gap-4 p-4"><div className="min-w-0 space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-52 max-w-full" /></div><Skeleton className="h-6 w-20 rounded-full" /></CardContent></Card>)}</div>
}
