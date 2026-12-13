import FlashCard from "./FlashCard"
import online from "@/assets/online.svg"
import organizing from "@/assets/organizing.svg"
import team from "@/assets/team.svg"

export default function Details(){
    let onlineMessage = `Acesse seus projetos de onde estiver e compartilhe suas ideias com facilidade. 
    Com tudo online, você e sua equipe podem manter o trabalho conectado, a qualquer momento e em qualquer lugar.`
    let organizingMessage = `Mantenha suas tarefas, projetos e prazos organizados em um só lugar. 
    Visualize cada etapa do trabalho com quadros Kanban e tenha mais clareza sobre o que precisa ser feito.`
    let teamMessage = `Reúna seu time em um único espaço de colaboração. 
    Compartilhe tarefas, acompanhe o progresso e mantenha todos alinhados para alcançar objetivos em conjunto.`
    return (
        <section className="relative flex min-h-screen w-full scroll-mt-20 flex-col items-center overflow-hidden px-5 py-20 sm:px-8" id="details">
            <div className="mb-12 max-w-2xl text-center">
                <span className="mb-4 inline-flex rounded-full border border-border bg-card/80 px-4 py-1.5 text-sm font-medium text-muted-foreground shadow-sm">Conheça o Noban</span>
                <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">Detalhes</h1>
            </div>
            <div className="grid w-full max-w-6xl grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                <FlashCard message={onlineMessage} image={online}/>
                <FlashCard message={organizingMessage} image={organizing}/>
                <FlashCard message={teamMessage} image={team}/>
            </div>
        </section>
    )
}
