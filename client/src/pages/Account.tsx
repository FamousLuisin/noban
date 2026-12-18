import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Inbox, LayoutDashboard, Settings } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import UpdateEmailForm from "@/components/account/UpdateEmailForm"
import UpdateNameForm from "@/components/account/UpdateNameForm"
import UpdatePasswordForm from "@/components/account/UpdatePasswordForm"
import DeleteAccountDialog from "@/components/account/DeleteAccountDialog"
import type { WorkspaceNavItem } from "@/components/workspace/types"
import WorkspaceLayout from "@/components/workspace/WorkspaceLayout"
import { useAuth } from "@/context/AuthContext"
import { api } from "@/services/api"

type User = { id: string; name: string; email: string }

async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/api/users/me")
  // Compatibility with an API instance that still returns the old, reversed field values.
  if (data.name.includes("@") && !data.email.includes("@")) {
    return { ...data, name: data.email, email: data.name }
  }
  return data
}

const navItems: WorkspaceNavItem[] = [
  { label: "Visão geral", to: "/dashboard", icon: LayoutDashboard },
  { label: "Meus convites", to: "/invites", icon: Inbox },
  { label: "Minha conta", to: "/account", icon: Settings },
]

export default function Account() {
  const { name: signedInName, updateName } = useAuth()
  const userQuery = useQuery({ queryKey: ["current-user"], queryFn: getCurrentUser })

  return (
    <WorkspaceLayout userName={signedInName} navItems={navItems} activeItem="Minha conta" workspaceLabel="Conta" contentId="account">
      <header className="mb-8">
        <Button nativeButton={false} variant="ghost" size="sm" className="mb-4 gap-2" render={<Link to="/dashboard" />}><ArrowLeft /> Voltar ao dashboard</Button>
        <p className="mb-1 text-sm text-muted-foreground">Preferências pessoais</p>
        <h1 className="text-3xl font-semibold tracking-tight">Minha conta</h1>
        <p className="mt-2 text-muted-foreground">Atualize seus dados de acesso e as informações do seu perfil.</p>
      </header>

      {userQuery.isLoading ? <AccountSkeleton /> : userQuery.isError || !userQuery.data ? (
        <Card><CardContent className="py-5 text-sm text-destructive">Não foi possível carregar seus dados. Atualize a página e tente novamente.</CardContent></Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <UpdateNameForm currentName={userQuery.data.name} onUpdated={(newName) => { updateName(newName); void userQuery.refetch() }} />
          <UpdateEmailForm currentEmail={userQuery.data.email} onUpdated={() => { void userQuery.refetch() }} />
          <UpdatePasswordForm />
          <DeleteAccountDialog email={userQuery.data.email} />
        </div>
      )}
    </WorkspaceLayout>
  )
}

function AccountSkeleton() {
  return <div className="grid gap-5 lg:grid-cols-2" aria-label="Carregando dados da conta" aria-busy="true">
    {["nome", "email"].map((item) => <Card key={item}><CardContent className="space-y-5 p-6">
      <div className="space-y-3"><Skeleton className="size-10 rounded-xl" /><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-56" /></div>
      <div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-9 w-full" /></div>
      <Skeleton className="h-9 w-32" />
    </CardContent></Card>)}
    <Card className="lg:col-span-2"><CardContent className="grid gap-5 p-6 sm:grid-cols-2">
      <div className="space-y-3 sm:col-span-2"><Skeleton className="size-10 rounded-xl" /><Skeleton className="h-5 w-20" /><Skeleton className="h-4 w-64" /></div>
      <div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-9 w-full" /></div>
      <div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-9 w-full" /></div>
      <Skeleton className="h-9 w-36 sm:col-span-2" />
    </CardContent></Card>
  </div>
}
