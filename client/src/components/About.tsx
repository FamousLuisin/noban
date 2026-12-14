import { ArrowDown, ArrowRight, Check } from "lucide-react"
import { Link } from "react-router"
import sticky from "@/assets/Kanban.jpg"
import { Button } from "@/components/ui/button"

const highlights = ["Quadros Kanban", "Tarefas em equipe", "Progresso visível"]

export default function About() {
    return (
        <section
            className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-7xl flex-1 items-center gap-12 py-12 md:grid-cols-2 md:gap-8 lg:gap-16"
            id="about"
        >
            <div className="flex flex-col items-start gap-6">
                <span className="rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-muted-foreground">
                    Menos confusão. Mais progresso.
                </span>

                <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-primary sm:text-6xl lg:text-7xl">
                    Suas ideias em movimento,{" "}
                    <span className="text-muted-foreground">do começo ao feito.</span>
                </h1>

                <p className="max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
                    Organize tarefas em quadros Kanban, acompanhe cada etapa e mantenha seu time alinhado em um só lugar.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button render={<Link to="/register" />} size="lg" className="rounded-full px-6">
                        Comece agora <ArrowRight className="ml-1 size-4" />
                    </Button>
                    <Button render={<a href="#details" />} variant="outline" size="lg" className="rounded-full px-6">
                        Conheça os detalhes <ArrowDown className="ml-1 size-4" />
                    </Button>
                </div>

                <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
                    {highlights.map((highlight) => (
                        <li key={highlight} className="flex items-center gap-2">
                            <span className="flex size-5 items-center justify-center rounded-full bg-muted text-primary">
                                <Check className="size-3.5" aria-hidden="true" />
                            </span>
                            {highlight}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative mx-auto w-full max-w-2xl px-3 pb-3 sm:px-6 sm:pb-6">
                <div className="absolute inset-8 rounded-[2rem] bg-primary/10 blur-2xl" aria-hidden="true" />
                <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card p-2 shadow-2xl shadow-primary/10 sm:p-3">
                    <img
                        src={sticky}
                        alt="Notas coloridas organizadas em um quadro Kanban"
                        className="aspect-4/3 w-full rounded-[1.2rem] object-cover"
                    />
                    <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/30 bg-background/90 p-4 shadow-lg backdrop-blur sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Seu trabalho, em etapas</p>
                        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                            {[
                                { label: "A fazer", color: "bg-sky-400" },
                                { label: "Em andamento", color: "bg-amber-400" },
                                { label: "Concluído", color: "bg-emerald-400" },
                            ].map((column) => (
                                <div key={column.label} className="flex items-center gap-2 rounded-xl bg-muted/80 px-2 py-2.5 text-xs font-medium sm:px-3 sm:text-sm">
                                    <span className={`size-2 shrink-0 rounded-full ${column.color}`} />
                                    <span className="truncate">{column.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
