import { Link, useLocation } from "react-router"
import logo from "@/assets/logo.png"
import { ModeToggle } from "@/components/ModeToggle"
import type { WorkspaceNavItem } from "./types"

type WorkspaceSidebarProps = {
  userName: string | null
  items: WorkspaceNavItem[]
  activeItem?: string
  workspaceLabel?: string
}

export default function WorkspaceSidebar({
  userName,
  items,
  activeItem,
  workspaceLabel = "Workspace",
}: WorkspaceSidebarProps) {
  const location = useLocation()
  const firstName = userName?.split(" ")[0] ?? ""

  return (
    <aside className="flex w-full flex-col border-b bg-background p-5 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r md:p-6">
      <Link to="/" className="mb-8 flex items-center gap-3 text-xl font-bold">
        <img src={logo} alt="" className="h-9 w-9 dark:invert" /> Noban
      </Link>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {workspaceLabel}
      </p>
      <nav aria-label="Navegação do workspace" className="flex gap-2 overflow-x-auto md:flex-col">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = activeItem ? item.label === activeItem : location.pathname === item.to
          const className = `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
            isActive
              ? "bg-primary/10 font-medium text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`

          return item.to.startsWith("#") ? (
            <a key={item.to} href={item.to} className={className} aria-current={isActive ? "page" : undefined}>
              <Icon className="size-4" /> {item.label}
            </a>
          ) : (
            <Link key={item.to} to={item.to} className={className} aria-current={isActive ? "page" : undefined}>
              <Icon className="size-4" /> {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto border-t pt-5">
        <div className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-muted-foreground">
          <span>Tema</span>
          <ModeToggle />
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/70 p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {firstName.charAt(0).toUpperCase() || "N"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{userName || "Minha conta"}</p>
            <p className="text-xs text-muted-foreground">{workspaceLabel}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
