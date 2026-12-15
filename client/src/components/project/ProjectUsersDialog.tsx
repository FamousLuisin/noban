import { useQuery } from "@tanstack/react-query"
import { Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { getProjectUsers } from "@/services/dashboard"

export default function ProjectUsersDialog({ projectId }: { projectId: string }) {
  const usersQuery = useQuery({ queryKey: ["project-users", projectId], queryFn: () => getProjectUsers(projectId) })
  const users = usersQuery.data?.users ?? []

  return <Dialog>
    <DialogTrigger render={<Button variant="outline" className="gap-2" />}><Users /> Membros</DialogTrigger>
    <DialogContent>
      <DialogHeader><DialogTitle>Membros do projeto</DialogTitle><DialogDescription>Usuários que fazem parte deste projeto.</DialogDescription></DialogHeader>
      {usersQuery.isLoading ? <div className="space-y-3" aria-label="Carregando membros" aria-busy="true">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
        : usersQuery.isError ? <Card><CardContent className="py-6 text-center text-sm text-destructive">Não foi possível carregar os membros. Tente novamente.</CardContent></Card>
          : users.length === 0 ? <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Este projeto ainda não tem membros.</CardContent></Card>
            : <ul className="max-h-[55vh] divide-y overflow-y-auto">{users.map((user) => <li key={user.id} className="flex items-center gap-3 py-3"><div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{user.name?.charAt(0).toUpperCase() || "?"}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{user.role}</span></li>)}</ul>}
    </DialogContent>
  </Dialog>
}
