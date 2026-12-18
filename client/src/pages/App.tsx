import { useEffect, useRef } from "react";
import Header from "../components/Header";
import About from "../components/About";
import Details from "../components/Details";
import Footer from "../components/Footer";
import { ArrowRight, Eye, Layers3, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: Layers3, number: "01", title: "Tire as ideias da cabeça", description: "Crie projetos e transforme planos em tarefas claras para todo mundo." },
  { icon: Eye, number: "02", title: "Veja o trabalho avançar", description: "Mova tarefas pelo quadro e entenda rapidamente o que está acontecendo." },
  { icon: UsersRound, number: "03", title: "Chegue lá em equipe", description: "Compartilhe o espaço, alinhe prioridades e celebre cada entrega." },
]

function App() {
  const flowRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const flow = flowRef.current
    if (!flow) return

    const revealTargets = flow.querySelectorAll<HTMLElement>(".flow-reveal")
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (motionPreference.matches || !("IntersectionObserver" in window)) {
      revealTargets.forEach((target) => target.classList.add("is-visible"))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" })

    revealTargets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return (
    <main className="min-h-screen w-full">
      <div className="flex min-h-screen flex-col px-5 pt-20 sm:px-7">
        <Header />
        <About />
      </div>
      <Details />
      <section ref={flowRef} className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28" aria-labelledby="how-it-works">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-muted/20 via-primary/4 to-transparent" />
        <div className="relative mx-auto max-w-6xl">
          <div className="flow-reveal mx-auto mb-14 max-w-2xl text-center">
            <span className="mb-4 inline-flex rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground">Um fluxo simples</span>
            <h2 id="how-it-works" className="text-3xl font-bold tracking-tight text-primary sm:text-5xl">Do primeiro passo à entrega.</h2>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">Um espaço visual para organizar o trabalho e manter o time na mesma página.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title, description }, index) => (
              <article key={number} className="flow-reveal landing-step rounded-3xl border border-border/80 bg-card p-7 shadow-sm sm:p-8" style={{ transitionDelay: `${index * 170}ms` }}>
                <div className="mb-8 flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-primary/5 text-primary"><Icon className="size-5" /></span><span className="text-sm font-semibold tracking-widest text-muted-foreground/60">{number}</span></div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="landing-cta relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-primary/10 bg-linear-to-br from-primary/5 via-card to-sky-500/10 px-7 py-14 shadow-sm sm:px-14 sm:py-20">
          <div aria-hidden="true" className="landing-orb landing-orb-one absolute -right-24 -top-36 size-104 rounded-full bg-primary/10 blur-3xl" />
          <div aria-hidden="true" className="landing-orb landing-orb-two absolute -bottom-48 right-1/3 size-96 rounded-full bg-sky-400/10 blur-3xl" />
          <div className="relative max-w-2xl">
            <span className="landing-words landing-words-one inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-4 py-1.5 text-sm text-muted-foreground shadow-sm"><span className="size-2 rounded-full bg-emerald-500" />Seu próximo projeto começa aqui</span>
            <h2 className="landing-words landing-words-two mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">Mais clareza para fazer acontecer.</h2>
            <p className="landing-words landing-words-three mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">Reúna suas tarefas, ideias e pessoas em um só lugar. Comece a organizar seu fluxo de trabalho hoje.</p>
            <div className="landing-words landing-words-four"><Button nativeButton={false} render={<Link to="/register" />} size="lg" className="mt-8 rounded-full px-6">Criar minha conta <ArrowRight className="ml-1 size-4" /></Button></div>
          </div>
        </div>
      </section>
      <div className="py-2"><Footer /></div>
    </main>
  );
}

export default App
