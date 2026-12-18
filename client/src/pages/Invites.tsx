import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Check, Inbox, Settings, X } from "lucide-react"
import { Link } from "react-router"
import WorkspaceLayout from "@/components/workspace/WorkspaceLayout"
import type { WorkspaceNavItem } from "@/components/workspace/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/context/AuthContext"
import { acceptInvite, declineInvite, getMyInvites } from "@/services/dashboard"

const invitesNavItems: WorkspaceNavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: Inbox },
  { label: "Meus convites", to: "/invites", icon: Inbox },
  { label: "Minha conta", to: "/account", icon: Settings },
]

export default function Invites() {
  const { name } = useAuth()
  const queryClient = useQueryClient()
  const invitesQuery = useQuery({ queryKey: ["my-invites"], queryFn: getMyInvites })
  const inviteAction = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "accept" | "decline" }) => action === "accept" ? acceptInvite(id) : declineInvite(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-invites"] }),
        queryClient.invalidateQueries({ queryKey: ["my-projects"] }),
      ])
    },
  })
  const invites = invitesQuery.data?.invites ?? []

  return (
    <WorkspaceLayout userName={name} navItems={invitesNavItems} activeItem="Meus convites" workspaceLabel="Convites" contentId="invites">
      <header className="mb-8">
        <Button nativeButton={false} variant="ghost" size="sm" className="mb-4" render={<Link to="/dashboard" />}><ArrowLeft /> Voltar ao dashboard</Button>
        <p className="mb-1 text-sm text-muted-foreground">Sua caixa de entrada</p>
        <h1 className="text-3xl font-semibold tracking-tight">Convites de projetos</h1>
        <p className="mt-2 text-muted-foreground">Veja os convites recebidos e escolha se deseja participar.</p>
      </header>

      {inviteAction.isError && <p role="alert" className="mb-4 text-sm text-destructive">Não foi possível atualizar o convite. Tente novamente.</p>}
      {invitesQuery.isLoading ? <InviteCardsSkeleton /> : invitesQuery.isError ? <Card><CardContent className="py-8 text-center text-sm text-destructive">Não foi possível carregar seus convites.</CardContent></Card> : invites.length === 0 ? <Card className="border-dashed"><CardContent className="py-12 text-center text-sm text-muted-foreground">Você ainda não recebeu convites para projetos.</CardContent></Card> : (
        <div className="space-y-4">
          {invites.map((invite) => {
            const pending = invite.status === "PENDING"
            return (
              <Card key={invite.id}>
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <div className="min-w-0">
                    <CardTitle>{invite.project}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">Convite de {invite.sender} · {new Date(invite.sentAt).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${pending ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : invite.status === "ACCEPTED" ? "bg-green-500/10 text-green-700 dark:text-green-300" : "bg-muted text-muted-foreground"}`}>{invite.status}</span>
                </CardHeader>
                <CardContent>
                  {invite.message && <p className="mb-4 text-sm text-muted-foreground">{invite.message}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm">Permissão: <span className="font-medium">{invite.role === "ADMIN" ? "Administrador" : "Membro"}</span></p>
                    {pending && <div className="flex gap-2"><Button type="button" variant="outline" className="gap-2" disabled={inviteAction.isPending} onClick={() => inviteAction.mutate({ id: invite.id, action: "decline" })}><X /> Recusar</Button><Button type="button" className="gap-2" disabled={inviteAction.isPending} onClick={() => inviteAction.mutate({ id: invite.id, action: "accept" })}><Check /> Aceitar</Button></div>}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </WorkspaceLayout>
  )
}

function InviteCardsSkeleton() {
  return <div className="space-y-4" aria-label="Carregando convites" aria-busy="true">{[1, 2].map((key) => <Card key={key}><CardHeader className="flex-row items-start justify-between gap-4"><div className="w-full space-y-2"><Skeleton className="h-5 w-48" /><Skeleton className="h-4 w-64 max-w-full" /></div><Skeleton className="h-6 w-20 rounded-full" /></CardHeader><CardContent className="flex items-center justify-between gap-3"><Skeleton className="h-4 w-32" /><div className="flex gap-2"><Skeleton className="h-9 w-24" /><Skeleton className="h-9 w-24" /></div></CardContent></Card>)}</div>
}
