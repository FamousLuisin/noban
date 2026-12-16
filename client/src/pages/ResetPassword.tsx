import { useState } from "react"
import { Link, useSearchParams } from "react-router"
import { Button } from "@/components/ui/button"
import ResetPasswordForm from "@/components/ResetPasswordForm"

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [completed, setCompleted] = useState(false)

  return (
    <div className="flex flex-col justify-center px-5 gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl text-primary">Criar nova senha</h1>
        {completed ? (
          <div className="flex flex-col gap-4">
            <p role="status">Sua senha foi redefinida.</p>
            <Link to="/login"><Button>Ir para o login</Button></Link>
          </div>
        ) : !token ? (
          <p role="alert">Link inválido. Solicite uma nova redefinição de senha.</p>
        ) : (
          <ResetPasswordForm token={token} onSuccess={() => setCompleted(true)} />
        )}
      </div>
      {!completed && <Link to="/login" className="text-primary underline-offset-4 hover:underline">Voltar para o login</Link>}
    </div>
  )
}
