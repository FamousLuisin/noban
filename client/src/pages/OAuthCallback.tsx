import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router"
import { api, TOKEN_EXPIRY_KEY, TOKEN_KEY, NAME_KEY } from "@/services/api"

export default function OAuthCallback() {
  const [params] = useSearchParams()
  const [failed, setFailed] = useState(false)
  const exchanged = useRef(false)

  useEffect(() => {
    if (exchanged.current) return
    exchanged.current = true
    const code = params.get("code")
    if (!code) { setFailed(true); return }
    void api.post<{ token: string; expiresIn: number; name: string }>("/auth/oauth/exchange", { code })
      .then(({ data }) => {
        localStorage.setItem(TOKEN_KEY, data.token)
        localStorage.setItem(NAME_KEY, data.name)
        localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + data.expiresIn))
        window.location.replace("/")
      })
      .catch(() => setFailed(true))
  }, [params])

  return <div className="py-8 text-center" role="status">{failed ? <p className="text-destructive">Não foi possível entrar com sua conta. <a className="underline" href="/login">Voltar ao login</a></p> : "Concluindo autenticação…"}</div>
}
