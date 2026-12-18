import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/context/AuthContext"
import { api } from "@/services/api"

type Props = { email: string }

export default function DeleteAccountDialog({ email }: Props) {
  const [open, setOpen] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState("")
  const { logout } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const deleteMutation = useMutation({
    mutationFn: () => api.delete("/api/users/me"),
    onSuccess: () => {
      queryClient.clear()
      logout()
      navigate("/login", { replace: true })
    },
  })
  const emailMatches = confirmationEmail.trim().toLowerCase() === email.toLowerCase()

  const handleOpenChange = (nextOpen: boolean) => {
    if (deleteMutation.isPending) return
    setOpen(nextOpen)
    if (!nextOpen) {
      setConfirmationEmail("")
      deleteMutation.reset()
    }
  }

  return (
    <Card className="border-destructive/40 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-destructive">Excluir conta</CardTitle>
        <CardDescription>Exclua permanentemente sua conta e os dados associados.</CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger render={<Button variant="destructive" />}>Excluir minha conta</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Excluir sua conta?</DialogTitle>
              <DialogDescription>
                Esta ação é permanente. Seus projetos e convites serão excluídos. Tarefas associadas a você em projetos de outras pessoas continuarão existindo, mas sem seu usuário vinculado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <label htmlFor="delete-account-email" className="text-sm font-medium">Digite seu e-mail para confirmar: <span className="font-semibold">{email}</span></label>
              <Input
                id="delete-account-email"
                type="email"
                autoComplete="off"
                value={confirmationEmail}
                onChange={(event) => setConfirmationEmail(event.target.value)}
                disabled={deleteMutation.isPending}
              />
            </div>
            {deleteMutation.isError && (
              <p role="alert" className="text-sm text-destructive">Não foi possível excluir sua conta. Tente novamente.</p>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={deleteMutation.isPending}>
                Cancelar
              </Button>
              <Button variant="destructive" onClick={() => deleteMutation.mutate()} disabled={!emailMatches || deleteMutation.isPending}>
                {deleteMutation.isPending ? "Excluindo conta…" : "Excluir conta permanentemente"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
