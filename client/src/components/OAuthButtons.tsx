import { Button } from "@/components/ui/button"
import googleLogo from "@/assets/google.png"
import githubLogo from "@/assets/githubLogo.png"

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080"

export default function OAuthButtons() {
  return <div className="flex flex-col gap-3">
    <div className="relative my-1 text-center text-xs text-muted-foreground"><span className="bg-background px-2">ou continue com</span><div className="absolute inset-x-0 top-1/2 -z-10 border-t" /></div>
    <Button type="button" variant="outline" className="h-10 w-full cursor-pointer gap-3" onClick={() => window.location.assign(`${apiUrl}/oauth2/authorization/google`)}>
      <img src={googleLogo} alt="" aria-hidden="true" className="size-5 object-contain" /> Continuar com Google
    </Button>
    <Button type="button" variant="outline" className="h-10 w-full cursor-pointer gap-3" onClick={() => window.location.assign(`${apiUrl}/oauth2/authorization/github`)}>
      <img src={githubLogo} alt="" aria-hidden="true" className="size-5 object-contain" /> Continuar com GitHub
    </Button>
  </div>
}
