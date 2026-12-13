export default function FlashCard(props: {message: string, image: string}){
    return (
        <article className="group flex h-full min-h-[25rem] flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="relative flex min-h-64 flex-1 items-center justify-center overflow-hidden bg-muted/50 px-8 py-7">
                <div aria-hidden="true" className="absolute size-48 rounded-full bg-primary/5 blur-2xl transition-transform duration-500 group-hover:scale-125" />
                <img src={props.image} alt="" className="relative h-52 w-full object-contain transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="flex flex-1 items-start p-6 sm:p-7">
                <p className="text-base leading-7 text-muted-foreground sm:text-[1.05rem]">
                    {props.message}
                </p>
            </div>
        </article>
    )
}
