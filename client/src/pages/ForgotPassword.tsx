import { useState } from "react"
import { Link } from "react-router"
import ForgotPasswordForm from "@/components/ForgotPasswordForm"

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="flex flex-col justify-center px-5 gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl text-primary">Esqueceu sua senha?</h1>
        {submitted ? (
          <p role="status">Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.</p>
        ) : (
          <>
            <p>Informe seu e-mail e enviaremos instruções para criar uma nova senha.</p>
            <ForgotPasswordForm onSuccess={() => setSubmitted(true)} />
          </>
        )}
      </div>
      <Link to="/login" className="text-primary underline-offset-4 hover:underline">Voltar para o login</Link>
    </div>
  )
}
